# StockLock

O painel React usa a API NestJS para cadastrar produtos, ajustar saldos e consultar movimentações no PostgreSQL. **Cada pedido aprovado na simulação reduz o estoque real e registra uma saída.** Se faltar saldo, a API recusa o pedido inteiro. Limpar os eventos ou restaurar a configuração mantém o saldo atual.

## Executar localmente

Use Node.js 24 LTS ou 26, npm e Docker com Compose. Na raiz do monorepo, execute

```sh
npm ci
npm run db:up
npm run db:migrate
npm run db:seed
```

O último comando é opcional. Ele cria cinco exemplos e pode ser repetido sem restaurar produtos arquivados ou sobrescrever saldos. O PostgreSQL 17 fica em `127.0.0.1:5433`. Para personalizar os valores locais, copie [`.env.example`](.env.example) para `.env` antes de criar o volume. Se definida, `DATABASE_URL` tem prioridade para o Prisma e a API.

Inicie a API e o painel em terminais separados.

| Aplicação | Comando | Endereço padrão |
| --- | --- | --- |
| API NestJS e Swagger | `npm run dev:api` | [Documentação da API](http://127.0.0.1:3001/docs) |
| React com Vite | `npm run dev` | [Painel](http://localhost:5173) |

O Vite encaminha `/api` para `http://127.0.0.1:3001`. Se mudar `PORT` da API, defina `API_URL` ao iniciar o Vite. O indicador do cabeçalho usa a última consulta de produtos. O painel atualiza a listagem após cada operação e a cada 30 segundos enquanto está em primeiro plano.

Use `npm run db:studio` para abrir o Prisma Studio e `npm run db:down` para parar o banco preservando o volume. O gerenciamento de credenciais e o acesso sem autenticação são destinados ao desenvolvimento local.

## Verificar a implementação

Com o PostgreSQL em execução, instale o Chromium uma vez com `npx playwright install chromium` e execute `npm test`. O comando compila as aplicações, cria um banco local temporário com nome aleatório, aplica as migrations, executa Vitest e Playwright e remove a base de teste. O usuário do PostgreSQL precisa conseguir criar bancos. A configuração padrão do Compose já atende a esse requisito.

Para compilar sem executar os testes, use `npm run build`. Consulte as [decisões do CRUD de estoque](docs/estoque.md) para entender as transações, reproduzir conflitos de saldo e conferir o SQL.

## Organização do front-end

Em `apps/web/src`, o `app.tsx` renderiza o [painel](apps/web/src/features/dashboard/screens/dashboard-screen.tsx). O cabeçalho, o botão de tema e os avisos de carregamento e erro ficam em `features/dashboard/components`.

| Funcionalidade | Responsabilidade |
| --- | --- |
| [`dashboard`](apps/web/src/features/dashboard) | Consultar os produtos, sincronizar a seleção entre estoque e simulação e enviar o resultado ao registro de eventos |
| [`guide`](apps/web/src/features/guide) | Apresentar o guia interativo com diagramas, exemplos e quiz. O conteúdo é carregado ao abrir o guia e os exemplos não alteram o estoque |
| [`configure-simulation`](apps/web/src/features/configure-simulation) | Configurar a rodada e enviar os pedidos à API. Os clientes fictícios e os valores iniciais ficam em `mocks.ts` |
| [`inventory`](apps/web/src/features/inventory) | Cadastrar produtos, ajustar o saldo e consultar o histórico de movimentações pela API |
| [`logs`](apps/web/src/features/logs) | Resumir, filtrar e exibir os eventos da última simulação |

Cada funcionalidade mantém os próprios tipos em `types.ts` e usa as pastas abaixo conforme necessário.

| Pasta | Responsabilidade |
| --- | --- |
| `screens` | Montar a tela e conectar os componentes aos hooks |
| `components` | Exibir os campos, as tabelas e os diálogos da funcionalidade |
| `content` | Guardar os capítulos, as etapas das lições e as perguntas do guia |
| `hooks` | Gerenciar o estado, as ações da tela e os filtros |
| `services` | Enviar as consultas e alterações à API com Axios |
| `utils` | Calcular a situação do estoque, simular pedidos ou resumir eventos |
| `validations` | Validar o cadastro de produtos e as condições para iniciar uma simulação |

Os componentes usados por várias funcionalidades ficam em `src/components` e os tipos compartilhados em `src/types`. Os componentes do shadcn/ui e o tema ficam em `packages/ui/src`.

O layout usa classes do Tailwind CSS v4 diretamente nos componentes. O arquivo [`app.css`](apps/web/src/app.css) importa o tema compartilhado, define os pontos de quebra e a largura da página e configura a animação da troca de tema.

## Imagens da demonstração

As miniaturas locais vêm das páginas dos fabricantes [Keychron](https://www.keychron.com/products/keychron-k2-wireless-mechanical-keyboard), [Logitech MX Master](https://www.logitech.com/en-us/products/mice/mx-master-3s.html), [HyperX](https://hyperx.com/products/hyperx-cloud-iii-wired-gaming-headset), [LG](https://www.lg.com/us/monitors/lg-34wp65c-b-ultrawide-monitor) e [Logitech C920](https://www.logitech.com/en-us/products/webcams/c920-pro-hd-webcam.html). O ícone do GitHub vem do [Simple Icons](https://simpleicons.org/).
