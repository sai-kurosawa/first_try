import { Test } from '@nestjs/testing';
import { StoreModule } from './store.module';
import { PrismaModule } from './infrastructure/persistence/prisma.module';
import { PrismaService } from './infrastructure/persistence/prisma.service';

describe('StoreModule', () => {
  it('should compile the module', async () => {
    const module = await Test.createTestingModule({
      imports: [PrismaModule, StoreModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        store: {
          findMany: jest.fn(),
        },
      })
      .compile();

    expect(module).toBeDefined();
  });
});
