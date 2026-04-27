import { Test } from '@nestjs/testing';
import { CourseModule } from './course.module';
import { PrismaModule } from './infrastructure/persistence/prisma.module';
import { PrismaService } from './infrastructure/persistence/prisma.service';

describe('CourseModule', () => {
  it('should compile the module', async () => {
    const module = await Test.createTestingModule({
      imports: [PrismaModule, CourseModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        course: {
          findMany: jest.fn(),
        },
      })
      .compile();

    expect(module).toBeDefined();
  });
});
