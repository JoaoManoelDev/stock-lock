import type { Step } from "../types"

export const inventorySteps: Step[] = [
  {
    label: "Cadastro", title: "Um produto, um saldo e várias movimentações",
    text: "Clique em Novo produto e informe nome, SKU e saldo. O SKU é o código único do item. Para este teclado, o StockLock cria o produto, o estoque e a primeira entrada na mesma transação.",
  },
  {
    label: "Entrada", title: "Uma unidade chegou à loja",
    text: "Use + na tabela para aumentar o saldo de 1 para 2. O histórico registra a diferença, uma entrada de 1. Pelo menu Editar, mudar só o nome ou o SKU mantém o histórico intacto.",
  },
  {
    label: "Saída", title: "O saldo mostra o presente. O histórico explica a mudança.",
    text: "Uma compra aprovada de 1 teclado reduz o saldo para 1. O botão − também registra uma saída. Para ver o saldo antes e depois de cada mudança, abra o menu da linha e escolha Histórico.",
  },
  {
    label: "Arquivo", title: "Excluir arquiva o produto",
    text: "O produto sai da lista e deixa de aceitar pedidos. O banco preserva o saldo e as movimentações, e o SKU continua reservado. No painel, use a busca por nome ou SKU e os filtros para localizar produtos ativos.",
  },
]

export const practiceSteps: Step[] = [
  {
    label: "Produto", title: "Prepare o estoque",
    text: "Selecione um produto na tabela. Digite o saldo e pressione Enter. A API compara o saldo anterior com o atual. Se outra pessoa já o alterou, confira o novo valor antes de tentar de novo.",
  },
  {
    label: "Pedidos", title: "Quantas compras serão tentadas?",
    text: "Cada cliente envia o número de requisições escolhido. Cada uma vale um pedido. Aumente as unidades por pedido e veja como pode sobrar estoque mesmo com compras recusadas.",
  },
  {
    label: "Rodada", title: "Escolha o modo e a estratégia",
    text: "No painel, use Simultâneo e Atualização atômica com 1 teclado e 2 clientes. Simular desconta as compras aprovadas do saldo real. Reponha o saldo antes de comparar outra estratégia.",
  },
  {
    label: "Eventos", title: "Confira o que ficou salvo",
    text: "Filtre os eventos por resultado. A duração vai do envio até a resposta. Limpar apaga os eventos da tela. Restaurar redefine a configuração. O saldo e o histórico são preservados.",
  },
]

export function transactionSteps(failure: boolean): Step[] {
  return [
    {
      label: "BEGIN", title: "O Prisma abre uma transação",
      text: "Uma compra precisa atualizar o saldo e guardar o histórico. O método $transaction agrupa as duas operações. Aqui o estoque começa com uma unidade.",
    },
    {
      label: "Baixa", title: "A mudança ainda é provisória",
      text: "Dentro da transação, a quantidade já passou de 1 para 0. As outras compras ainda não podem contar com essa mudança. Falta registrar a saída.",
    },
    failure ? {
      label: "Histórico", title: "O registro da saída falhou",
      text: "Imagine que o banco rejeitou a movimentação. Confirmar só o desconto deixaria o saldo diferente do histórico. O erro faz a transação ser desfeita.",
    } : {
      label: "Histórico", title: "A saída é registrada",
      text: "A movimentação identifica o produto, a direção, a quantidade e os saldos antes e depois. As duas operações estão prontas para a confirmação.",
    },
    failure ? {
      label: "ROLLBACK", title: "ROLLBACK desfaz a baixa",
      text: "O saldo original continua em 1 e nenhuma saída ficou gravada. Uma falha técnica é diferente de uma recusa por falta de estoque. Se a resposta se perder, confira o histórico antes de repetir.",
    } : {
      label: "COMMIT", title: "COMMIT confirma as duas mudanças",
      text: "O saldo e o histórico são salvos juntos. A transação mantém os dois consistentes. A estratégia de concorrência impede que outro pedido compre a mesma unidade.",
    },
  ]
}
