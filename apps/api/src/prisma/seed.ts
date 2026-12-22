import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { ProductsService } from '../modules/products/products.service.js';
import { PrismaService } from './prisma.service.js';

const sampleProducts = [
  { name: 'Teclado Keychron K2', sku: 'TEC-001', stock: 0, image: 'keyboard.jpg' },
  { name: 'Mouse MX Master 3S', sku: 'MOU-002', stock: 24, image: 'mouse.png' },
  { name: 'Headset Cloud III', sku: 'AUD-003', stock: 8, image: 'headset.jpg' },
  { name: 'Monitor UltraWide', sku: 'MON-004', stock: 12, image: 'monitor.jpg' },
  { name: 'Webcam C920', sku: 'CAM-005', stock: 3, image: 'webcam.png' },
];

const app = await NestFactory.createApplicationContext(AppModule, { logger: false });

try {
  const prisma = app.get(PrismaService);
  const productsService = app.get(ProductsService);

  for (const { image, ...product } of sampleProducts) {
    const existingProduct = await prisma.product.findFirst({
      where: { OR: [{ sku: product.sku }, { image }] },
      select: { id: true },
    });
    if (!existingProduct) await productsService.createProduct(product, image);
  }
} finally {
  await app.close();
}
