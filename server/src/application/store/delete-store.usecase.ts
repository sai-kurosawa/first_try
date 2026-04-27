import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';

@Injectable()
export class DeleteStoreUseCase {
  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(id: string, organizationId: string): Promise<void> {
    const store = await this.storeRepository.findById(id);

    if (!store || store.organizationId !== organizationId) {
      throw new NotFoundException('Store not found');
    }

    await this.storeRepository.delete(id);
  }
}
