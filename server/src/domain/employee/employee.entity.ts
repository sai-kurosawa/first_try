import { randomUUID } from 'crypto';
import { Email } from './email.vo';
import { Password } from './password.vo';
import { EmployeeName } from './employee-name.vo';

interface CreateEmployeeProps {
  name: EmployeeName;
  email: Email;
  password: Password;
  organizationId: string;
  isActive?: boolean;
  isOwner?: boolean;
}

interface ReconstituteEmployeeProps {
  id: string;
  name: EmployeeName;
  email: Email;
  password: Password;
  organizationId: string;
  isActive: boolean;
  isOwner: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Employee {
  private readonly _id: string;
  private readonly _name: EmployeeName;
  private readonly _email: Email;
  private readonly _password: Password;
  private readonly _organizationId: string;
  private readonly _isActive: boolean;
  private readonly _isOwner: boolean;
  private readonly _createdAt: Date;
  private readonly _updatedAt: Date;

  private constructor(props: ReconstituteEmployeeProps) {
    this._id = props.id;
    this._name = props.name;
    this._email = props.email;
    this._password = props.password;
    this._organizationId = props.organizationId;
    this._isActive = props.isActive;
    this._isOwner = props.isOwner;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: CreateEmployeeProps): Employee {
    const now = new Date();
    return new Employee({
      id: randomUUID(),
      name: props.name,
      email: props.email,
      password: props.password,
      organizationId: props.organizationId,
      isActive: props.isActive ?? true,
      isOwner: props.isOwner ?? false,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ReconstituteEmployeeProps): Employee {
    return new Employee(props);
  }

  updatePassword(newPassword: Password): Employee {
    return new Employee({
      id: this._id,
      name: this._name,
      email: this._email,
      password: newPassword,
      organizationId: this._organizationId,
      isActive: this._isActive,
      isOwner: this._isOwner,
      createdAt: this._createdAt,
      updatedAt: new Date(),
    });
  }

  update(props: {
    name?: EmployeeName;
    email?: Email;
    password?: Password;
    isActive?: boolean;
    isOwner?: boolean;
  }): Employee {
    return new Employee({
      id: this._id,
      name: props.name || this._name,
      email: props.email || this._email,
      password: props.password || this._password,
      organizationId: this._organizationId,
      isActive: props.isActive !== undefined ? props.isActive : this._isActive,
      isOwner: props.isOwner !== undefined ? props.isOwner : this._isOwner,
      createdAt: this._createdAt,
      updatedAt: new Date(),
    });
  }

  async verifyPassword(plainPassword: string): Promise<boolean> {
    return this._password.compare(plainPassword);
  }

  get id(): string {
    return this._id;
  }

  get name(): EmployeeName {
    return this._name;
  }

  get email(): Email {
    return this._email;
  }

  get password(): Password {
    return this._password;
  }

  get organizationId(): string {
    return this._organizationId;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  get isOwner(): boolean {
    return this._isOwner;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }
}
