export const questions = [
  {
    prompt: "Ana e João leem saldo 1. Os dois gravam 0 e recebem aprovação. O que falhou?",
    options: ["O saldo ficou negativo.", "A segunda compra usou uma leitura antiga.", "O registro de eventos foi limpo."],
    answer: 1,
    reason: "Mesmo com saldo final zero, a loja vendeu a mesma unidade duas vezes. É uma condição de corrida.",
  },
  {
    prompt: "Você quer conferir o saldo e descontar no mesmo UPDATE. Qual estratégia escolher?",
    options: ["Atualização atômica", "Bloqueio otimista", "Bloqueio pessimista"],
    answer: 0,
    reason: "A atualização atômica inclui a condição de saldo suficiente na própria escrita.",
  },
  {
    prompt: "João leu 2, mas Ana baixou o saldo para 1. No bloqueio otimista, o que acontece com a tentativa de João?",
    options: ["Ele grava usando o saldo antigo.", "Ele perde o pedido automaticamente.", "A API detecta o conflito e relê o saldo."],
    answer: 2,
    reason: "O valor mudou. João ainda pode comprar se a nova leitura mostrar saldo suficiente e a escrita der certo.",
  },
  {
    prompt: "Ana bloqueou a linha do teclado com FOR UPDATE. Qual operação precisa esperar?",
    options: ["Consultar o nome de um mouse.", "Baixar o saldo desse mesmo teclado.", "Ler a lista de produtos."],
    answer: 1,
    reason: "O bloqueio pessimista impede outra escrita nessa linha até o fim da transação de Ana.",
  },
  {
    prompt: "A baixa foi feita, mas o banco rejeitou o registro da saída. Como fica o estoque?",
    options: ["O desconto fica salvo.", "Apenas o histórico é desfeito.", "O saldo original é preservado."],
    answer: 2,
    reason: "O rollback desfaz as mudanças da transação. Tanto a baixa quanto a movimentação são descartadas.",
  },
  {
    prompt: "Com 5 unidades, Ana e João pedem 3 cada, simultaneamente. Qual resultado o StockLock deve mostrar?",
    options: ["Uma aprovação, uma recusa e saldo 2.", "Duas aprovações e saldo 0.", "Duas recusas e saldo 5."],
    answer: 0,
    reason: "Cada compra exige todas as unidades solicitadas. As duas restantes não atendem ao segundo pedido.",
  },
]
