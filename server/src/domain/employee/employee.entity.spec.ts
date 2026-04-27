import { Employee } from './employee.entity';
import { Email } from './email.vo';
import { EmployeeName } from './employee-name.vo';
import { Password } from './password.vo';

describe('Employee Entity', () => {
  const mockOrganizationId = 'org-123';

  describe('create', () => {
    it('should create a new employee', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');

      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
      });

      expect(employee.id).toBeDefined();
      expect(employee.email.value).toBe('test@example.com');
      expect(employee.password).toBe(password);
      expect(employee.organizationId).toBe(mockOrganizationId);
      expect(employee.createdAt).toBeInstanceOf(Date);
      expect(employee.updatedAt).toBeInstanceOf(Date);
    });

    it('should generate unique IDs for different employees', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');

      const employee1 = Employee.create({
        name: EmployeeName.create('User 1'),
        email,
        password,
        organizationId: mockOrganizationId,
      });
      const employee2 = Employee.create({
        name: EmployeeName.create('User 2'),
        email,
        password,
        organizationId: mockOrganizationId,
      });

      expect(employee1.id).not.toBe(employee2.id);
    });

    it('should set createdAt and updatedAt to same value initially', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');

      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
      });

      expect(employee.createdAt.getTime()).toBe(employee.updatedAt.getTime());
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute employee from persistence', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');
      const id = 'existing-employee-id';
      const createdAt = new Date('2024-01-01');
      const updatedAt = new Date('2024-01-02');

      const employee = Employee.reconstitute({
        id,
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
        isActive: true,
        isOwner: false,
        createdAt,
        updatedAt,
      });

      expect(employee.id).toBe(id);
      expect(employee.name.value).toBe('Test User');
      expect(employee.email.value).toBe('test@example.com');
      expect(employee.password).toBe(password);
      expect(employee.organizationId).toBe(mockOrganizationId);
      expect(employee.isActive).toBe(true);
      expect(employee.isOwner).toBe(false);
      expect(employee.createdAt).toBe(createdAt);
      expect(employee.updatedAt).toBe(updatedAt);
    });
  });

  describe('updatePassword', () => {
    it('should update password', async () => {
      const email = Email.create('test@example.com');
      const oldPassword = await Password.create('oldpassword');
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password: oldPassword,
        organizationId: mockOrganizationId,
      });

      const newPassword = await Password.create('newpassword');
      const updatedEmployee = employee.updatePassword(newPassword);

      expect(updatedEmployee.password).toBe(newPassword);
      expect(updatedEmployee.password).not.toBe(oldPassword);
      expect(updatedEmployee.id).toBe(employee.id);
      expect(updatedEmployee.email).toBe(employee.email);
      expect(updatedEmployee.organizationId).toBe(employee.organizationId);
    });

    it('should update updatedAt timestamp', async () => {
      const email = Email.create('test@example.com');
      const oldPassword = await Password.create('oldpassword');
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password: oldPassword,
        organizationId: mockOrganizationId,
      });

      // Wait a bit to ensure timestamp difference
      await new Promise((resolve) => setTimeout(resolve, 10));

      const newPassword = await Password.create('newpassword');
      const updatedEmployee = employee.updatePassword(newPassword);

      expect(updatedEmployee.updatedAt.getTime()).toBeGreaterThan(employee.updatedAt.getTime());
    });

    it('should not modify createdAt', async () => {
      const email = Email.create('test@example.com');
      const oldPassword = await Password.create('oldpassword');
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password: oldPassword,
        organizationId: mockOrganizationId,
      });

      const newPassword = await Password.create('newpassword');
      const updatedEmployee = employee.updatePassword(newPassword);

      expect(updatedEmployee.createdAt).toBe(employee.createdAt);
    });
  });

  describe('update', () => {
    it('should update name', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');
      const employee = Employee.create({
        name: EmployeeName.create('Old Name'),
        email,
        password,
        organizationId: mockOrganizationId,
      });

      const updatedEmployee = employee.update({
        name: EmployeeName.create('New Name'),
      });

      expect(updatedEmployee.name.value).toBe('New Name');
      expect(updatedEmployee.email).toBe(employee.email);
      expect(updatedEmployee.password).toBe(employee.password);
      expect(updatedEmployee.id).toBe(employee.id);
      expect(updatedEmployee.updatedAt.getTime()).toBeGreaterThanOrEqual(
        employee.updatedAt.getTime(),
      );
    });

    it('should update email', async () => {
      const email = Email.create('old@example.com');
      const password = await Password.create('password123');
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
      });

      const newEmail = Email.create('new@example.com');
      const updatedEmployee = employee.update({
        email: newEmail,
      });

      expect(updatedEmployee.email.value).toBe('new@example.com');
      expect(updatedEmployee.name).toBe(employee.name);
      expect(updatedEmployee.password).toBe(employee.password);
    });

    it('should update password', async () => {
      const email = Email.create('test@example.com');
      const oldPassword = await Password.create('oldpassword');
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password: oldPassword,
        organizationId: mockOrganizationId,
      });

      const newPassword = await Password.create('newpassword');
      const updatedEmployee = employee.update({
        password: newPassword,
      });

      expect(updatedEmployee.password).toBe(newPassword);
      expect(updatedEmployee.name).toBe(employee.name);
      expect(updatedEmployee.email).toBe(employee.email);
    });

    it('should update multiple fields', async () => {
      const email = Email.create('old@example.com');
      const oldPassword = await Password.create('oldpassword');
      const employee = Employee.create({
        name: EmployeeName.create('Old Name'),
        email,
        password: oldPassword,
        organizationId: mockOrganizationId,
      });

      const newEmail = Email.create('new@example.com');
      const newPassword = await Password.create('newpassword');
      const updatedEmployee = employee.update({
        name: EmployeeName.create('New Name'),
        email: newEmail,
        password: newPassword,
      });

      expect(updatedEmployee.name.value).toBe('New Name');
      expect(updatedEmployee.email.value).toBe('new@example.com');
      expect(updatedEmployee.password).toBe(newPassword);
    });

    it('should keep existing values when props are not provided', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
      });

      const updatedEmployee = employee.update({});

      expect(updatedEmployee.name).toBe(employee.name);
      expect(updatedEmployee.email).toBe(employee.email);
      expect(updatedEmployee.password).toBe(employee.password);
      expect(updatedEmployee.isActive).toBe(employee.isActive);
      expect(updatedEmployee.updatedAt.getTime()).toBeGreaterThanOrEqual(
        employee.updatedAt.getTime(),
      );
    });

    it('should update isActive', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
        isActive: true,
      });

      const updatedEmployee = employee.update({
        isActive: false,
      });

      expect(updatedEmployee.isActive).toBe(false);
      expect(updatedEmployee.name).toBe(employee.name);
      expect(updatedEmployee.email).toBe(employee.email);
    });

    it('should update isOwner', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
        isOwner: false,
      });

      const updatedEmployee = employee.update({
        isOwner: true,
      });

      expect(updatedEmployee.isOwner).toBe(true);
      expect(updatedEmployee.name).toBe(employee.name);
      expect(updatedEmployee.email).toBe(employee.email);
    });

    it('should create employee with isOwner defaulting to false', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');

      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
      });

      expect(employee.isOwner).toBe(false);
    });

    it('should create employee with isOwner set to true', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');

      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
        isOwner: true,
      });

      expect(employee.isOwner).toBe(true);
    });
  });

  describe('verifyPassword', () => {
    it('should return true for correct password', async () => {
      const email = Email.create('test@example.com');
      const plainPassword = 'password123';
      const password = await Password.create(plainPassword);
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
      });

      const isValid = await employee.verifyPassword(plainPassword);

      expect(isValid).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const email = Email.create('test@example.com');
      const password = await Password.create('password123');
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email,
        password,
        organizationId: mockOrganizationId,
      });

      const isValid = await employee.verifyPassword('wrongpassword');

      expect(isValid).toBe(false);
    });
  });
});
