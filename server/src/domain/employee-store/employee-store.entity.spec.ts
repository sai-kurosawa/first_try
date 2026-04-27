import { EmployeeStore } from './employee-store.entity';

describe('EmployeeStore', () => {
  describe('create', () => {
    it('should create a new EmployeeStore', () => {
      const props = {
        employeeId: 'employee-123',
        storeId: 'store-456',
        organizationId: 'org-123',
      };

      const employeeStore = EmployeeStore.create(props);

      expect(employeeStore.id).toBeDefined();
      expect(employeeStore.employeeId).toBe(props.employeeId);
      expect(employeeStore.storeId).toBe(props.storeId);
      expect(employeeStore.createdAt).toBeInstanceOf(Date);
      expect(employeeStore.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute an EmployeeStore from existing data', () => {
      const now = new Date();
      const props = {
        id: 'es-123',
        employeeId: 'employee-123',
        storeId: 'store-456',
        organizationId: 'org-123',
        createdAt: now,
        updatedAt: now,
      };

      const employeeStore = EmployeeStore.reconstitute(props);

      expect(employeeStore.id).toBe(props.id);
      expect(employeeStore.employeeId).toBe(props.employeeId);
      expect(employeeStore.storeId).toBe(props.storeId);
      expect(employeeStore.createdAt).toBe(props.createdAt);
      expect(employeeStore.updatedAt).toBe(props.updatedAt);
    });
  });
});
