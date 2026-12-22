import type { OrderStep, OrderTopic } from "../types"

export function orderSteps(topic: OrderTopic, alternative: boolean): OrderStep[] {
  const stock = alternative ? 2 : 1
  const secondOrder = alternative ? "Aprovada" : "Recusada"

  switch (topic) {
    case "overview":
      return [
        {
          label: "Pedidos", title: "Duas pessoas, dois pedidos",
          text: "Cada clique em comprar envia uma requisição à API, o serviço que recebe os pedidos. As duas requisições podem estar em andamento ao mesmo tempo. Isso é concorrência.",
          customers: ["1 teclado", "1 teclado"], action: "Recebe pedidos", stock: 1,
        },
        {
          label: "API", title: "A API consulta o banco",
          text: "O NestJS recebe o produto, a quantidade e a estratégia. Com o Prisma, abre uma transação no PostgreSQL para cada pedido. O saldo que vale é o do banco.",
          customers: ["Enviou", "Enviou"], action: "Abre transações", stock: 1,
        },
        {
          label: "Estoque", title: "Ana consegue a última unidade",
          text: "Neste exemplo, a atualização atômica de Ana acontece primeiro. O banco baixa o saldo de 1 para 0 e registra a saída. Em outra rodada, João pode chegar primeiro.",
          customers: ["Aprovada", "Em análise"], action: "Registra saída", stock: 0,
        },
        {
          label: "Resposta", title: "O saldo decide o resultado",
          text: "Faltou estoque para João, então o pedido inteiro foi recusado. O painel mostra os dois resultados no registro de eventos. Só a aprovação gerou uma saída no histórico.",
          customers: ["Aprovada", "Recusada"], action: "Devolve resultados", stock: 0,
        },
      ]
    case "sending":
      return [
        {
          label: "Envio", title: alternative ? "Ana envia primeiro" : "Os pedidos saem juntos",
          text: alternative
            ? "No modo sequencial, o navegador só envia o próximo pedido depois de receber a resposta do anterior."
            : "No modo simultâneo, o navegador dispara até seis requisições por lote. Elas podem chegar à API em outra ordem.",
          customers: ["Enviou", alternative ? "Na fila" : "Enviou"], action: alternative ? "1 requisição" : "2 requisições", stock: 1,
        },
        {
          label: "Compra", title: "Ana recebe a confirmação",
          text: alternative
            ? "A baixa de Ana foi confirmada. Até agora, a compra de João nem chegou à API."
            : "Os dois pedidos disputam o mesmo saldo. A estratégia de concorrência faz a diferença aqui. Nesta rodada, Ana consegue comprar.",
          customers: ["Aprovada", alternative ? "Na fila" : "Em análise"], action: "Confirma Ana", stock: 0,
        },
        {
          label: "João", title: alternative ? "Agora João envia" : "João já estava na disputa",
          text: "O modo de envio controla quando o navegador faz os pedidos. A estratégia controla como o banco trata a disputa, inclusive quando há outras abas abertas.",
          customers: ["Aprovada", "Em análise"], action: "Verifica João", stock: 0,
        },
        {
          label: "Fim", title: "O mesmo resultado por caminhos diferentes",
          text: alternative
            ? "Aqui o tempo de cada resposta se soma ao da anterior. Use o modo sequencial para observar a ordem e ter uma base de comparação."
            : "O navegador espera todas as respostas do lote antes de iniciar o próximo. Duas pessoas com quatro requisições cada geram um lote de seis e outro de duas.",
          customers: ["Aprovada", "Recusada"], action: "Conclui a rodada", stock: 0,
        },
      ]
    case "race":
      return [
        {
          label: "Leitura", title: "Os dois leem o mesmo valor",
          text: "Neste exemplo de código inseguro, os pedidos consultam o estoque antes de qualquer gravação. Os dois encontram uma unidade disponível.",
          customers: ["Leu 1", "Leu 1"], action: "Consulta o saldo", stock: 1,
        },
        {
          label: "Cálculo", title: "Cada um calcula o novo saldo",
          text: "Ana calcula 1 menos 1. João faz a mesma conta com o saldo que guardou. Os dois decidem gravar zero.",
          customers: ["Calculou 0", "Calculou 0"], action: "Calcula fora do banco", stock: 1,
        },
        {
          label: "Escrita", title: "João ficou com um dado antigo",
          text: "Ana grava zero. O saldo lido por João já está desatualizado. Se a aplicação confiar nessa leitura, ela ainda vai aprovar a compra dele.",
          customers: ["Aprovada", "Ainda vê 1"], action: "Grava o zero de Ana", stock: 0,
        },
        {
          label: "Erro", title: "Duas aprovações para um teclado",
          text: "João grava zero de novo. Essa perda de atualização é uma condição de corrida. O saldo nunca ficou negativo, então nem a restrição CHECK detectaria a venda duplicada. As três estratégias do StockLock evitam esse erro.",
          customers: ["Aprovada", "Aprovada"], action: "Venda duplicada", stock: 0,
        },
      ]
    case "atomic":
      return [
        {
          label: "Regra", title: "A condição faz parte da escrita",
          text: "Cada pedido precisa de um teclado. O próprio UPDATE verifica se há pelo menos um e, se houver, desconta uma unidade.",
          code: "UPDATE inventory SET quantity = quantity - 1 WHERE product_id = $1 AND quantity >= 1",
          customers: ["1 teclado", "1 teclado"], action: "Atualização atômica", stock,
        },
        {
          label: "Baixa", title: "A primeira escrita muda o saldo",
          text: "Ana atualiza a linha primeiro. Se João tentar gravar enquanto a transação dela estiver aberta, o PostgreSQL espera a conclusão.",
          customers: ["Aprovada", "Aguarda"], action: "Desconta 1", stock: stock - 1,
        },
        {
          label: "Condição", title: "O banco reavalia a condição",
          text: alternative
            ? "Depois da compra de Ana ainda há uma unidade. A condição continua verdadeira e João também consegue comprar."
            : "Depois da compra de Ana o saldo é zero. A condição falha, nenhuma linha é atualizada e o pedido de João é recusado.",
          code: alternative ? "1 >= 1   →   desconta 1" : "0 >= 1   →   nenhuma baixa",
          customers: ["Aprovada", secondOrder], action: "Confere o novo saldo", stock: 0,
        },
        {
          label: "Uso", title: "Uma boa escolha para uma baixa simples",
          text: "Quando a regra cabe no UPDATE, a API dispensa uma consulta prévia do saldo. É a estratégia padrão do StockLock. Troque a quantidade inicial e compare os resultados.",
          customers: ["Aprovada", secondOrder], action: "Verifica e desconta", stock: 0,
        },
      ]
    case "optimistic":
      return [
        {
          label: "Leitura", title: "Cada pedido guarda o saldo que leu",
          text: "A estratégia otimista aposta que o saldo continuará igual até a gravação. Os dois podem ler a quantidade sem reservar a linha de estoque.",
          customers: [`Leu ${stock}`, `Leu ${stock}`], action: "Guarda o valor", stock,
        },
        {
          label: "Escrita", title: "Ana grava com uma condição",
          text: "A API só desconta se a quantidade ainda for igual ao valor lido. Ana chega primeiro e a condição dela é satisfeita.",
          code: `WHERE product_id = $1 AND quantity = ${stock}`,
          customers: ["Aprovada", `Leu ${stock}`], action: "Compara e grava", stock: stock - 1,
        },
        {
          label: "Conflito", title: "João detecta uma mudança",
          text: "O saldo atual já difere do valor lido por João. A atualização dele afeta zero linhas. Isso indica um conflito e a API precisa consultar o saldo de novo.",
          code: `Saldo lido = ${stock}   •   Saldo atual = ${stock - 1}`,
          customers: ["Aprovada", "Conflito"], action: "Repete a leitura", stock: stock - 1,
        },
        {
          label: "Releitura", title: alternative ? "A nova tentativa dá certo" : "A releitura evita a venda duplicada",
          text: (alternative ? "Ainda restava um teclado para João. " : "Não sobrou um teclado para João. ") +
            "Essa estratégia funciona bem com poucos conflitos. Aqui a API compara o saldo e, após três tentativas com conflito, usa a atualização atômica.",
          customers: ["Aprovada", secondOrder], action: "Usa o saldo atual", stock: 0,
        },
      ]
    case "pessimistic":
      return [
        {
          label: "Disputa", title: "Os dois pedem acesso à mesma linha",
          text: "O bloqueio pessimista antecipa a disputa. Antes da baixa, a API pede ao PostgreSQL que bloqueie a linha de estoque daquele produto para atualização.",
          code: "SELECT id FROM inventory WHERE product_id = $1 FOR UPDATE",
          customers: ["Enviou", "Enviou"], action: "Pede bloqueio", stock,
        },
        {
          label: "Bloqueio", title: "Ana obtém o bloqueio",
          text: "João espera para obter o mesmo bloqueio. Consultas simples de saldo continuam disponíveis e compras de outros produtos podem seguir.",
          customers: ["Com a vez", "Aguarda"], action: "Linha bloqueada", stock,
        },
        {
          label: "Liberação", title: "Ana termina e libera a linha",
          text: "A transação de Ana confirma a baixa e a saída no histórico. Só agora João consegue bloquear a linha e conferir o saldo atualizado.",
          customers: ["Aprovada", "Com a vez"], action: "Vez de João", stock: stock - 1,
        },
        {
          label: "Resultado", title: "O custo é a espera",
          text: (alternative ? "João encontra a segunda unidade e compra. " : "João encontra o estoque vazio. ") +
            "O bloqueio ajuda quando várias etapas dependem do mesmo saldo. Mantenha a transação curta para reduzir a fila.",
          customers: ["Aprovada", secondOrder], action: "Linha liberada", stock: 0,
        },
      ]
  }
}
