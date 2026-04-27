export class EmployeeName {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(value: string): EmployeeName {
    if (!value || value.trim().length === 0) {
      throw new Error('Name cannot be empty');
    }
    if (value.length > 255) {
      throw new Error('Name cannot be longer than 255 characters');
    }
    return new EmployeeName(value);
  }

  get value(): string {
    return this._value;
  }

  equals(other: EmployeeName): boolean {
    return this._value === other.value;
  }
}
