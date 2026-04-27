import { randomBytes, randomUUID } from 'crypto';

interface CreatePasswordResetTokenProps {
  employeeId: string;
  organizationId: string;
  expirationMinutes?: number;
}

interface ReconstitutePasswordResetTokenProps {
  id: string;
  token: string;
  employeeId: string;
  organizationId: string;
  expiresAt: Date;
  createdAt: Date;
}

export class PasswordResetToken {
  private readonly _id: string;
  private readonly _token: string;
  private readonly _employeeId: string;
  private readonly _organizationId: string;
  private readonly _expiresAt: Date;
  private readonly _createdAt: Date;

  private constructor(props: ReconstitutePasswordResetTokenProps) {
    this._id = props.id;
    this._token = props.token;
    this._employeeId = props.employeeId;
    this._organizationId = props.organizationId;
    this._expiresAt = props.expiresAt;
    this._createdAt = props.createdAt;
  }

  static create(props: CreatePasswordResetTokenProps): PasswordResetToken {
    const expirationMinutes = props.expirationMinutes ?? 15;
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + expirationMinutes);

    return new PasswordResetToken({
      id: randomUUID(),
      token: randomBytes(32).toString('hex'),
      employeeId: props.employeeId,
      organizationId: props.organizationId,
      expiresAt,
      createdAt: new Date(),
    });
  }

  static reconstitute(props: ReconstitutePasswordResetTokenProps): PasswordResetToken {
    return new PasswordResetToken(props);
  }

  isExpired(): boolean {
    return new Date() > this._expiresAt;
  }

  isValid(): boolean {
    return !this.isExpired();
  }

  get id(): string {
    return this._id;
  }

  get token(): string {
    return this._token;
  }

  get employeeId(): string {
    return this._employeeId;
  }

  get organizationId(): string {
    return this._organizationId;
  }

  get expiresAt(): Date {
    return this._expiresAt;
  }

  get createdAt(): Date {
    return this._createdAt;
  }
}
