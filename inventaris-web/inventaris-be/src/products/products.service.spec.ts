import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import type { Mock } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductsService } from './products.service.js';

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError('mock error', {
    code,
    clientVersion: 'test',
  });
}

const dto = {
  name: 'Teh Botol',
  sku: 'TB-001',
  price: 5000,
  stock: 3,
  categoryId: '11111111-1111-4111-8111-111111111111',
};

describe('ProductsService', () => {
  let service: ProductsService;
  let prisma: {
    product: {
      findMany: Mock;
      findUnique: Mock;
      create: Mock;
      update: Mock;
      delete: Mock;
      fields: { minStock: unknown };
    };
  };

  // Penanda palsu untuk kolom minStock (pada Prisma asli: FieldRef)
  const minStockRef = { fieldRef: 'minStock' };

  beforeEach(async () => {
    prisma = {
      product: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
        fields: { minStock: minStockRef },
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  describe('findAll', () => {
    it('tanpa filter: pagination default (skip 0, take 20), terbaru dulu, menyertakan kategori', async () => {
      prisma.product.findMany.mockResolvedValue([]);

      await service.findAll({});

      expect(prisma.product.findMany).toHaveBeenCalledWith({
        where: { categoryId: undefined, name: undefined, stock: undefined },
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 20,
      });
    });

    it('memakai categoryId, pencarian nama (tidak peka huruf besar) & pagination kustom', async () => {
      prisma.product.findMany.mockResolvedValue([]);

      await service.findAll({
        categoryId: 'cat-1',
        search: 'teh',
        skip: 10,
        take: 5,
      });

      expect(prisma.product.findMany).toHaveBeenCalledWith({
        where: {
          categoryId: 'cat-1',
          name: { contains: 'teh', mode: 'insensitive' },
          stock: undefined,
        },
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        skip: 10,
        take: 5,
      });
    });

    it('lowStock=true menyaring di basis data: stock <= kolom minStock', async () => {
      prisma.product.findMany.mockResolvedValue([]);

      await service.findAll({ lowStock: true });

      expect(prisma.product.findMany).toHaveBeenCalledWith({
        where: {
          categoryId: undefined,
          name: undefined,
          stock: { lte: minStockRef },
        },
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 20,
      });
    });

    it('meneruskan hasil dari basis data apa adanya (tanpa penyaringan di JavaScript)', async () => {
      const rows = [
        { id: '1', stock: 2, minStock: 5 },
        { id: '3', stock: 50, minStock: 5 },
      ];
      prisma.product.findMany.mockResolvedValue(rows);

      await expect(service.findAll({ lowStock: true })).resolves.toEqual(rows);
    });
  });

  // <-- Tempelkan bagian describe('findOne'), describe('create'), describe('update'), dan describe('remove') di sini
});