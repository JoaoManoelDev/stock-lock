import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Max, Min, ValidateIf } from 'class-validator';

const MAX_STOCK = 99_999;

export class StockQuantityDto {
  @ApiProperty({ minimum: 0, maximum: MAX_STOCK, example: 10 })
  @IsInt()
  @Min(0)
  @Max(MAX_STOCK)
  stock!: number;
}

export class SetStockQuantityDto extends StockQuantityDto {
  @ApiPropertyOptional({ minimum: 0, maximum: MAX_STOCK, description: 'Saldo lido antes da alteração' })
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(MAX_STOCK)
  expectedStock?: number;
}
