import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SetStockQuantityDto } from './dto/set-stock-quantity.dto.js';
import { WithdrawStockDto } from './dto/withdraw-stock.dto.js';
import { InventoryService } from './inventory.service.js';

@ApiTags('Estoque')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Patch(':productId')
  @ApiOperation({ summary: 'Definir o novo saldo e registrar a diferença' })
  setStockQuantity(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() stockUpdate: SetStockQuantityDto,
  ) {
    return this.inventoryService.setStockQuantity(productId, stockUpdate);
  }

  @Post(':productId/withdrawals')
  @HttpCode(200)
  @ApiOperation({ summary: 'Descontar todas as unidades de um pedido se houver saldo suficiente' })
  async withdrawStock(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() withdrawal: WithdrawStockDto,
  ) {
    return this.inventoryService.withdrawStock(productId, withdrawal);
  }

  @Get(':productId/movements')
  @ApiOperation({ summary: 'Consultar movimentações, inclusive de produtos arquivados' })
  listStockMovements(@Param('productId', ParseUUIDPipe) productId: string) {
    return this.inventoryService.listStockMovements(productId);
  }
}
