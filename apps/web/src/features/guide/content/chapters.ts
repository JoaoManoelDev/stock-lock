export const chapters = [
  {
    id: "overview",
    section: "Fundamentos",
    name: "O caminho do pedido",
    title: "Quem leva o último teclado?",
    summary: "Ana e João querem comprar o mesmo teclado. Só resta uma unidade na loja.",
  },
  {
    id: "sending",
    name: "Modos de envio",
    title: "Juntos ou um de cada vez?",
    summary: "Troque o modo de envio e observe quando o segundo pedido sai do navegador.",
    options: ["Simultâneo", "Sequencial"],
  },
  {
    id: "race",
    name: "Condição de corrida",
    title: "Uma unidade, duas vendas?",
    summary: "Imagine uma loja que consulta o saldo e só depois grava o novo valor, sem conferir se ele mudou.",
  },
  {
    id: "atomic",
    section: "Estratégias de concorrência",
    name: "Atualização atômica",
    title: "Conferir e baixar de uma vez",
    summary: "O banco desconta as unidades somente se houver saldo suficiente no instante da escrita.",
    options: ["1 teclado", "2 teclados"],
  },
  {
    id: "optimistic",
    name: "Bloqueio otimista",
    title: "O saldo ainda é o mesmo?",
    summary: "Cada pedido lê o saldo e só consegue gravar se o valor continuar igual ao que leu.",
    options: ["1 teclado", "2 teclados"],
  },
  {
    id: "pessimistic",
    name: "Bloqueio pessimista",
    title: "Uma compra por vez",
    summary: "Os pedidos chegam juntos, mas só um pode bloquear a linha de estoque por vez.",
    options: ["1 teclado", "2 teclados"],
  },
  {
    id: "transaction",
    section: "Na prática",
    name: "Transações",
    title: "E se o histórico falhar?",
    summary: "A baixa e a saída no histórico precisam ser salvas juntas. Teste os dois cenários.",
    options: ["Sucesso", "Falha no histórico"],
  },
  {
    id: "inventory",
    name: "Produtos e estoque",
    title: "De onde vem o saldo?",
    summary: "Acompanhe o teclado TEC-001 desde a primeira entrada até o arquivamento.",
  },
  {
    id: "practice",
    name: "Usar o simulador",
    title: "Monte sua primeira rodada",
    summary: "Teste as quantidades aqui. A prévia calcula o resultado sem alterar seu estoque.",
  },
  {
    id: "quiz",
    name: "Quiz rápido",
    title: "O que você faria?",
    summary: "Escolha uma resposta para cada situação. Confira o motivo antes de passar à próxima.",
  },
] as const

export function chapterNumber(index: number) {
  return String(index + 1).padStart(2, "0")
}
