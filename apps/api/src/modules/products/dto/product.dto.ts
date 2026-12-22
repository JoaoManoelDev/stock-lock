import { ApiProperty, IntersectionType, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';
import { SetStockQuantityDto, StockQuantityDto } from '../../inventory/dto/set-stock-quantity.dto.js';

class ProductFieldsDto {
  @ApiProperty({ example: 'Teclado Keychron K2', minLength: 1, maxLength: 60 })
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(1, 60)
  name!: string;

  @ApiProperty({ example: 'TEC-001', minLength: 1, maxLength: 20 })
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase() : value)
  @IsString()
  @Length(1, 20)
  sku!: string;
}

export class CreateProductDto extends IntersectionType(ProductFieldsDto, StockQuantityDto) {}

export class UpdateProductDto extends PartialType(
  IntersectionType(ProductFieldsDto, SetStockQuantityDto),
  { skipNullProperties: false },
) {}
