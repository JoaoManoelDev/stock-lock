import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { InventoryService } from '../inventory/inventory.service.js';
import type { CreateProductDto, UpdateProductDto } from './dto/product.dto.js';

const productFields = {
  id: true,
  name: true,
  sku: true,
  image: true,
} satisfies Prisma.ProductSelect;

const productWithInventory = {
  ...productFields,
  inventory: { select: { quantity: true } },
} satisfies Prisma.ProductSelect;

type ProductWithInventory = Prisma.ProductGetPayload<{ select: typeof productWithInventory }>;

// Montar a resposta do produto com o saldo em estoque
function toProductResponse({ inventory, ...product }: ProductWithInventory) {
  if (!inventory) throw new InternalServerErrorException('Produto sem registro de estoque.');
  return { ...product, stock: inventory.quantity };
}

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService,
  ) {}

  // Criar o produto e o estoque inicial na mesma transação
  async createProduct({ name, sku, stock }: CreateProductDto, image?: string) {
    return this.prisma.$transaction(async (transaction) => {
      const product = await transaction.product.create({
        data: { name, sku, image },
        select: productFields,
      });

      await this.inventoryService.createInitialStock(transaction, product.id, stock);
      return { ...product, stock };
    });
  }

  // Listar os produtos ativos com seus saldos
  async listActiveProducts() {
    const products = await this.prisma.product.findMany({
      where: { deletedAt: null },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: productWithInventory,
    });
    return products.map(toProductResponse);
  }

  // Consultar um produto ativo pelo ID
  async getActiveProductById(productId: string) {
    const product = await this.prisma.product.findUniqueOrThrow({
      where: { id: productId, deletedAt: null },
      select: productWithInventory,
    });
    return toProductResponse(product);
  }

  // Atualizar o nome, o SKU ou o saldo do produto
  async updateProduct(productId: string, { name, sku, stock, expectedStock }: UpdateProductDto) {
    if (name === undefined && sku === undefined && stock === undefined) {
      throw new BadRequestException('Informe ao menos um campo para alterar.');
    }
    if (expectedStock !== undefined && stock === undefined) {
      throw new BadRequestException('Informe o novo saldo.');
    }

    const where = { id: productId, deletedAt: null };
    const data = { name, sku, updatedAt: new Date() };

    if (stock === undefined) {
      const product = await this.prisma.product.update({ where, data, select: productWithInventory });
      return toProductResponse(product);
    }

    return this.prisma.$transaction(async (transaction) => {
      const product = await transaction.product.update({ where, data, select: productFields });
      await this.inventoryService.updateStockAndRecordMovement(transaction, productId, { stock, expectedStock });
      return { ...product, stock };
    });
  }

  // Arquivar o produto e preservar o histórico de movimentações
  async archiveProduct(productId: string) {
    await this.prisma.product.update({
      where: { id: productId, deletedAt: null },
      data: { deletedAt: new Date() },
    });
  }
}
