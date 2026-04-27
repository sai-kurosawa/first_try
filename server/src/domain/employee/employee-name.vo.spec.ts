import { EmployeeName } from './employee-name.vo';

describe('EmployeeName ValueObject', () => {
  it('should create a valid name', () => {
    const name = EmployeeName.create('John Doe');
    expect(name.value).toBe('John Doe');
  });

  it('should throw error for empty name', () => {
    expect(() => EmployeeName.create('')).toThrow('Name cannot be empty');
    expect(() => EmployeeName.create('   ')).toThrow('Name cannot be empty');
  });

  it('should throw error for name longer than 255 characters', () => {
    const longName = 'a'.repeat(256);
    expect(() => EmployeeName.create(longName)).toThrow(
      'Name cannot be longer than 255 characters',
    );
  });

  it('should check equality', () => {
    const name1 = EmployeeName.create('John');
    const name2 = EmployeeName.create('John');
    const name3 = EmployeeName.create('Jane');

    expect(name1.equals(name2)).toBe(true);
    expect(name1.equals(name3)).toBe(false);
  });
});
