import type { Prisma } from '../../generated/prisma/client.js';
import type { WithdrawStockDto } from './dto/withdraw-stock.dto.js';

export async function deductAvailableStock(
  transaction: Prisma.TransactionClient,
  productId: string,
  { units, strategy }: WithdrawStockDto,
) {
  if (strategy === 'pessimistic') {
    await transaction.$queryRaw`
      SELECT id FROM inventory WHERE product_id = ${productId}::uuid FOR UPDATE
    `;
  }

  const readStock = async () => {
    const inventory = await transaction.inventory.findUniqueOrThrow({
      where: { productId },
      select: { quantity: true },
    });
    return inventory.quantity;
  };

  if (strategy === 'optimistic') {
    // Se outro pedido mudou o saldo, releia antes de tentar gravar novamente.
    for (let attempt = 0; attempt < 3; attempt++) {
      const before = await readStock();

      if (before < units) return { approved: false, before, after: before };

      const { count } = await transaction.inventory.updateMany({
        where: { productId, quantity: before },
        data: { quantity: { decrement: units } },
      });

      if (count === 1) return { approved: true, before, after: before - units };
    }
  }

  // A operação atômica também resolve disputas persistentes após as tentativas otimistas.
  const [updated] = await transaction.inventory.updateManyAndReturn({
    where: { productId, quantity: { gte: units } },
    data: { quantity: { decrement: units } },
    select: { quantity: true },
  });

  if (updated) return { approved: true, before: updated.quantity + units, after: updated.quantity };

  const before = await readStock();

  return { approved: false, before, after: before };
}
