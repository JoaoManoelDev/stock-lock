import { type ArgumentsHost, Catch, ConflictException, NotFoundException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../generated/prisma/client.js';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    if (error.code === 'P2025') {
      return super.catch(new NotFoundException('Produto não encontrado.'), host);
    }
    if (error.code === 'P2002') {
      return super.catch(new ConflictException('Este SKU já está cadastrado ou reservado.'), host);
    }
    return super.catch(error, host);
  }
}
