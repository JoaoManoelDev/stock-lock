# Cadastro, saldo e movimentações

## Problema e decisão

O PostgreSQL guarda o cadastro, o saldo e as movimentações. Cada pedido aprovado na simulação reduz o saldo do produto selecionado e registra uma saída na mesma transação. O navegador mantém os eventos da última rodada, inclusive as recusas. Limpar esses eventos preserva o saldo e o histórico.

O `ProductsModule` controla nome, SKU e arquivamento. O `InventoryModule` é responsável pelo saldo e pelas movimentações. Ambos usam a mesma transação do Prisma quando uma edição altera o cadastro e a quantidade.

Em [`ProductsService`](../apps/api/src/modules/products/products.service.ts), `updateProduct` pode alterar apenas nome ou SKU sem gerar uma movimentação. Quando a edição inclui o saldo, ela usa o mesmo método que `setStockQuantity` em [`InventoryService`](../apps/api/src/modules/inventory/inventory.service.ts). Esse método, `updateStockAndRecordMovement`, confere o saldo esperado e registra a diferença se a quantidade mudou.

| Alternativa | Consequência |
| --- | --- |
| Guardar somente o saldo no produto | Leitura simples, sem registro da origem do saldo |
| Somar as movimentações a cada leitura | Dispensa o saldo armazenado e aumenta o trabalho de leitura |
| Manter saldo e histórico na mesma transação | Leitura direta do saldo, com uma gravação adicional por mudança |

Escolhemos a terceira opção. Cada produto recebe uma linha em `inventory`. Uma quantidade inicial positiva gera a primeira entrada, a partir de zero. Um saldo inicial zero e uma gravação sem mudança de quantidade não geram movimentações. O histórico retorna da movimentação mais recente para a mais antiga.

## Contrato HTTP

As rotas abaixo usam a base `http://127.0.0.1:3001`. O [Swagger](http://127.0.0.1:3001/docs) permite exercitar os DTOs.

| Método e rota | Comportamento |
| --- | --- |
| `POST /products` | Recebe `name`, `sku` e `stock`. Retorna o produto criado com HTTP 201 |
| `GET /products` | Retorna os produtos ativos com `id`, `name`, `sku`, `image` e `stock` |
| `GET /products/:id` | Consulta um produto ativo pelo UUID |
| `PATCH /products/:id` | Atualiza um ou mais campos de cadastro e, opcionalmente, o saldo |
| `DELETE /products/:id` | Preenche `deleted_at` e retorna HTTP 204. O SKU continua reservado |
| `PATCH /inventory/:productId` | Recebe o saldo final em `stock` e retorna `productId` e `stock` |
| `POST /inventory/:productId/withdrawals` | Recebe `units` e `strategy`. Retorna `approved`, `before` e `after` com HTTP 200 |
| `GET /inventory/:productId/movements` | Consulta o histórico pelo UUID, inclusive após arquivar |

O nome aceita de 1 a 60 caracteres. O SKU aceita de 1 a 20, é convertido para maiúsculas e tem índice único. O saldo aceita inteiros de 0 a 99.999. O servidor rejeita dados inválidos com HTTP 400, produto inexistente ou inativo com 404 e SKU duplicado ou saldo desatualizado com 409.

Os dois endpoints de edição aceitam `expectedStock` junto com o novo saldo. O painel sempre envia o valor que o usuário viu ao iniciar o ajuste. Se um cliente omitir esse campo, a operação define o saldo absoluto informado, mesmo que outro ajuste já tenha sido confirmado.

## Simulação de compras

Cada requisição tenta comprar de 1 a 99.999 unidades. Por exemplo, com saldo 5 e dois pedidos de 3 unidades, um pedido é aprovado e o saldo passa para 2. O outro recebe `approved: false`, com saldo 2 antes e depois. Só a compra aprovada gera uma movimentação.

No modo sequencial, o painel aguarda cada resposta antes de enviar o próximo pedido. No simultâneo, envia lotes de até seis pedidos em paralelo. As durações medem o tempo entre o envio e a resposta no navegador. Se uma resposta se perder, o painel exibe os resultados confirmados, interrompe novos envios e consulta o saldo. Confira o histórico antes de repetir a rodada, pois a operação pode ter sido concluída no banco.

O serviço usa `FOR SHARE` no produto ativo para permitir compras simultâneas e impedir edições ou arquivamento durante a baixa. A [estratégia escolhida](../apps/api/src/modules/inventory/stock-withdrawal.ts) controla a atualização da linha em `inventory`.

| Estratégia | Como a API evita vender mais unidades do que há em estoque |
| --- | --- |
| Atualização atômica (`atomic`) | Decrementa a quantidade em um único comando que exige saldo suficiente |
| Bloqueio otimista (`optimistic`) | Grava apenas se o saldo ainda for o valor lido. Após três conflitos, usa a atualização atômica |
| Bloqueio pessimista (`pessimistic`) | Bloqueia a linha com `FOR UPDATE` antes de conferir e descontar a quantidade |

## Exemplo de ajuste

Abra o mesmo produto com 10 unidades em duas abas. Antes da atualização automática da segunda aba, salve 8 na primeira e tente salvar 12 na segunda. O teste automatizado também envia os dois ajustes simultaneamente. Se a primeira gravação for a de 8, o fluxo é o seguinte.

| Etapa | Transação A | Transação B |
| --- | --- | --- |
| 1 | Atualiza a linha do produto ativo e mantém o bloqueio de escrita | Tenta atualizar a mesma linha e aguarda |
| 2 | Lê 10, confere o valor esperado e grava 8 | Aguarda |
| 3 | Registra saída de 2 e confirma, liberando os bloqueios | Obtém o bloqueio do produto |
| 4 | Saldo confirmado em 8 | Lê 8, esperava 10. Desfaz a transação e responde 409 |

A ordem inversa também é válida. Nesse caso permanece 12, com uma única entrada de 2 além da entrada inicial. A comparação de saldo não detecta uma mudança seguida de outra que restaure exatamente o valor original.

Abaixo está o SQL equivalente simplificado para a transação A. O Prisma executa as operações com parâmetros. A comparação de `expectedStock` acontece no serviço após a leitura do saldo.

```sql
BEGIN;
UPDATE products SET updated_at = now()
WHERE id = $1 AND deleted_at IS NULL
RETURNING id;

SELECT quantity FROM inventory WHERE product_id = $1;

UPDATE inventory SET quantity = 8, updated_at = now() WHERE product_id = $1;
INSERT INTO stock_movements (product_id, type, quantity, balance_before, balance_after)
VALUES ($1, 'OUT', 2, 10, 8);
COMMIT;
```

Todos os ajustes da API começam pela linha do produto, inclusive quando a única alteração nessa linha é a data de atualização. O arquivamento também escreve primeiro nessa linha. Essa escolha serializa as edições do mesmo produto e custa uma escrita a mais por ajuste de saldo. Alterar diretamente as tabelas pode quebrar a relação entre saldo e histórico.

A [migration](../apps/api/prisma/migrations/20261219000000_inventory/migration.sql) adiciona restrições de intervalo e de consistência entre a direção, a quantidade e os saldos de cada movimentação. Uma falha antes do commit causa rollback de toda a operação.

## Verificação

Execute `npm run db:up` e `npm test` na raiz. A [suíte](../tests/stocklock.test.ts) cria uma base descartável no PostgreSQL local. Um dos testes adiciona nela uma restrição temporária que impede registrar uma movimentação com saldo final 42. A edição conjunta de nome e saldo falha e os dois valores anteriores permanecem intactos.

A suíte também verifica compras concorrentes com as três estratégias, o rollback de uma baixa, a edição de nome e SKU, a concorrência entre dois ajustes e a repetição do seed. No navegador, testa o carregamento dos controles de saldo, a persistência das compras e do histórico, a interrupção de uma rodada, o arquivamento e a recuperação de conexão.
