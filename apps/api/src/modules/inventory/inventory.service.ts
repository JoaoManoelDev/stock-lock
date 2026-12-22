import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { SetStockQuantityDto } from './dto/set-stock-quantity.dto.js';
import type { WithdrawStockDto } from './dto/withdraw-stock.dto.js';
import { deductAvailableStock } from './stock-withdrawal.js';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  // Criar o estoque inicial de um produto
  async createInitialStock(
    transaction: Prisma.TransactionClient,
    productId: string,
    initialStock: number,
  ) {
    await transaction.inventory.create({ data: { productId, quantity: initialStock } });

    if (initialStock > 0) {
      await this.recordStockMovement(transaction, productId, 0, initialStock);
    }
  }

  // Definir um novo saldo dentro de uma transação
  async setStockQuantity(productId: string, stockUpdate: SetStockQuantityDto) {
    return this.prisma.$transaction(async (transaction) => {
      // Bloqueia o produto antes de ler o saldo, na mesma ordem da edição e do arquivamento.
      await transaction.product.update({
        where: { id: productId, deletedAt: null },
        data: { updatedAt: new Date() },
        select: { id: true },
      });

      await this.updateStockAndRecordMovement(transaction, productId, stockUpdate);
      return { productId, stock: stockUpdate.stock };
    });
  }

  // Validar e atualizar o saldo
  async updateStockAndRecordMovement(
    transaction: Prisma.TransactionClient,
    productId: string,
    { stock: newStock, expectedStock }: SetStockQuantityDto,
  ) {
    const { quantity: currentStock } = await transaction.inventory.findUniqueOrThrow({
      where: { productId },
      select: { quantity: true },
    });

    if (expectedStock !== undefined && expectedStock !== currentStock) {
      throw new ConflictException('O saldo mudou. Confira o estoque atualizado e tente novamente.');
    }
    if (newStock === currentStock) return;

    await transaction.inventory.update({ where: { productId }, data: { quantity: newStock } });
    await this.recordStockMovement(transaction, productId, currentStock, newStock);
  }

  async withdrawStock(productId: string, withdrawal: WithdrawStockDto) {
    return this.prisma.$transaction(async (transaction) => {
      // Compras podem concorrer entre si. Edições e arquivamentos aguardam a conclusão.
      const [product] = await transaction.$queryRaw<{ id: string }[]>`
        SELECT id FROM products WHERE id = ${productId}::uuid AND deleted_at IS NULL FOR SHARE
      `;
      if (!product) throw new NotFoundException('Produto não encontrado.');

      const result = await deductAvailableStock(transaction, productId, withdrawal);
      if (result.approved) {
        await this.recordStockMovement(transaction, productId, result.before, result.after);
      }
      return result;
    });
  }

  // Consultar o histórico de movimentações
  async listStockMovements(productId: string) {
    const { movements } = await this.prisma.product.findUniqueOrThrow({
      where: { id: productId },
      select: { movements: { orderBy: { id: 'desc' } } },
    });
    return movements;
  }

  // Registrar uma entrada ou saída
  private async recordStockMovement(
    transaction: Prisma.TransactionClient,
    productId: string,
    balanceBefore: number,
    balanceAfter: number,
  ) {
    const difference = balanceAfter - balanceBefore;

    await transaction.stockMovement.create({
      data: {
        productId,
        type: difference > 0 ? 'IN' : 'OUT',
        quantity: Math.abs(difference),
        balanceBefore,
        balanceAfter,
      },
    });
  }
}
