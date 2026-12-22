import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto.js';
import { ProductsService } from './products.service.js';

@ApiTags('Produtos')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Cadastrar produto com saldo inicial' })
  createProduct(@Body() product: CreateProductDto) {
    return this.productsService.createProduct(product);
  }

  @Get()
  @ApiOperation({ summary: 'Listar produtos ativos com saldo' })
  listActiveProducts() {
    return this.productsService.listActiveProducts();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar produto ativo' })
  getActiveProductById(@Param('id', ParseUUIDPipe) productId: string) {
    return this.productsService.getActiveProductById(productId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Alterar cadastro ou saldo' })
  updateProduct(@Param('id', ParseUUIDPipe) productId: string, @Body() changes: UpdateProductDto) {
    return this.productsService.updateProduct(productId, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Arquivar produto mantendo SKU e histórico' })
  archiveProduct(@Param('id', ParseUUIDPipe) productId: string) {
    return this.productsService.archiveProduct(productId);
  }
}
