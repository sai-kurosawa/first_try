import * as bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 8;

export class Password {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static async create(plainPassword: string): Promise<Password> {
    if (!plainPassword || plainPassword.trim() === '') {
      throw new Error('Password cannot be empty');
    }

    if (plainPassword.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }

    const hashedPassword = await bcrypt.hash(plainPassword, SALT_ROUNDS);
    return new Password(hashedPassword);
  }

  static createFromHash(hashedPassword: string): Password {
    if (!hashedPassword || hashedPassword.trim() === '') {
      throw new Error('Password hash cannot be empty');
    }

    return new Password(hashedPassword);
  }

  get value(): string {
    return this._value;
  }

  async compare(plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, this._value);
  }
}
