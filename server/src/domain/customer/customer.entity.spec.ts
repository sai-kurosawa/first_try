import { Customer, CustomerStatus } from './customer.entity';

describe('Customer', () => {
  describe('create', () => {
    it('should create a customer with NEW status by default', () => {
      const customer = Customer.create({
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: '090-1234-5678',
        organizationId: 'org-123',
        storeId: 'store-123',
      });

      expect(customer.id).toBeDefined();
      expect(customer.name).toBe('山田太郎');
      expect(customer.email).toBe('yamada@example.com');
      expect(customer.phone).toBe('090-1234-5678');
      expect(customer.status).toBe(CustomerStatus.NEW);
      expect(customer.organizationId).toBe('org-123');
      expect(customer.storeId).toBe('store-123');
      expect(customer.nameKana).toBeUndefined();
      expect(customer.gender).toBeUndefined();
      expect(customer.birthDate).toBeUndefined();
    });

    it('should create a customer with nameKana, gender, and birthDate', () => {
      const birthDate = new Date('1990-01-15');
      const customer = Customer.create({
        name: '山田太郎',
        email: 'yamada@example.com',
        organizationId: 'org-123',
        storeId: 'store-123',
        nameKana: 'ヤマダタロウ',
        gender: '男性',
        birthDate,
      });

      expect(customer.status).toBe(CustomerStatus.NEW);
      expect(customer.nameKana).toBe('ヤマダタロウ');
      expect(customer.gender).toBe('男性');
      expect(customer.birthDate).toBe(birthDate);
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute a customer with all fields', () => {
      const createdAt = new Date('2024-01-01');
      const updatedAt = new Date('2024-06-01');
      const birthDate = new Date('1990-01-15');

      const customer = Customer.reconstitute({
        id: 'cust-123',
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: '090-1234-5678',
        nameKana: 'ヤマダタロウ',
        gender: '男性',
        birthDate,
        status: CustomerStatus.ENROLLED,
        organizationId: 'org-123',
        storeId: 'store-123',
        createdAt,
        updatedAt,
      });

      expect(customer.id).toBe('cust-123');
      expect(customer.name).toBe('山田太郎');
      expect(customer.email).toBe('yamada@example.com');
      expect(customer.phone).toBe('090-1234-5678');
      expect(customer.nameKana).toBe('ヤマダタロウ');
      expect(customer.gender).toBe('男性');
      expect(customer.birthDate).toBe(birthDate);
      expect(customer.status).toBe(CustomerStatus.ENROLLED);
      expect(customer.createdAt).toBe(createdAt);
      expect(customer.updatedAt).toBe(updatedAt);
    });
  });

  describe('updateStatus', () => {
    it('should return a new instance with the updated status', () => {
      const original = Customer.create({
        name: '山田太郎',
        email: 'yamada@example.com',
        organizationId: 'org-123',
        storeId: 'store-123',
      });

      const updated = original.updateStatus(CustomerStatus.ENROLLED);

      expect(updated).not.toBe(original);
      expect(updated.id).toBe(original.id);
      expect(updated.name).toBe(original.name);
      expect(updated.email).toBe(original.email);
      expect(updated.status).toBe(CustomerStatus.ENROLLED);
      expect(original.status).toBe(CustomerStatus.NEW);
    });

    it('should preserve all fields when updating status', () => {
      const birthDate = new Date('1990-01-15');
      const original = Customer.reconstitute({
        id: 'cust-123',
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: '090-1234-5678',
        nameKana: 'ヤマダタロウ',
        gender: '男性',
        birthDate,
        status: CustomerStatus.NEW,
        organizationId: 'org-123',
        storeId: 'store-123',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      });

      const updated = original.updateStatus(CustomerStatus.WITHDRAWN);

      expect(updated.id).toBe('cust-123');
      expect(updated.name).toBe('山田太郎');
      expect(updated.email).toBe('yamada@example.com');
      expect(updated.phone).toBe('090-1234-5678');
      expect(updated.nameKana).toBe('ヤマダタロウ');
      expect(updated.gender).toBe('男性');
      expect(updated.birthDate).toBe(birthDate);
      expect(updated.status).toBe(CustomerStatus.WITHDRAWN);
      expect(updated.createdAt).toEqual(new Date('2024-01-01'));
      expect(updated.updatedAt.getTime()).toBeGreaterThan(original.updatedAt.getTime());
    });
  });
});
