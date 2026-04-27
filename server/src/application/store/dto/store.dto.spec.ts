import { plainToInstance } from 'class-transformer';
import { StoreResponseDto, CreateStoreDto, UpdateStoreDto, StoreHoursDto } from './store.dto';

describe('Store DTOs', () => {
  describe('StoreResponseDto', () => {
    it('should create an instance', () => {
      const storeResponseDto = new StoreResponseDto({
        id: '1',
        code: 'ST001',
        name: 'Test Store',
        organizationId: 'org-1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      expect(storeResponseDto).toBeDefined();
      expect(storeResponseDto.id).toBe('1');
      expect(storeResponseDto.code).toBe('ST001');
      expect(storeResponseDto.name).toBe('Test Store');
    });

    it('should handle partial initialization', () => {
      const partialData = {
        id: '1',
        name: 'Test Store',
      };
      const dto = new StoreResponseDto(partialData);
      expect(dto.id).toBe('1');
      expect(dto.name).toBe('Test Store');
      expect(dto.code).toBeUndefined();
    });
  });

  describe('CreateStoreDto', () => {
    it('should transform nested hours dto correctly', () => {
      const plain = {
        code: 'ST001',
        name: 'Test Store',
        hours: {
          monday: '9:00-18:00',
        },
      };
      const dto = plainToInstance(CreateStoreDto, plain);
      expect(dto.hours).toBeInstanceOf(StoreHoursDto);
      expect(dto.hours?.monday).toBe('9:00-18:00');
    });
  });

  describe('UpdateStoreDto', () => {
    it('should transform nested hours dto correctly', () => {
      const plain = {
        hours: {
          monday: '10:00-19:00',
        },
      };
      const dto = plainToInstance(UpdateStoreDto, plain);
      expect(dto.hours).toBeInstanceOf(StoreHoursDto);
      expect(dto.hours?.monday).toBe('10:00-19:00');
    });
  });
});
