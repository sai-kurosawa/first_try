import { randomUUID } from 'crypto';

interface CreateEmployeeStoreProps {
  employeeId: string;
  storeId: string;
  organizationId: string;
}

interface ReconstituteEmployeeStoreProps {
  id: string;
  employeeId: string;
  storeId: string;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class EmployeeStore {
  private readonly _id: string;
  private readonly _employeeId: string;
  private readonly _storeId: string;
  private readonly _organizationId: string;
  private readonly _createdAt: Date;
  private readonly _updatedAt: Date;

  private constructor(props: ReconstituteEmployeeStoreProps) {
    this._id = props.id;
    this._employeeId = props.employeeId;
    this._storeId = props.storeId;
    this._organizationId = props.organizationId;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: CreateEmployeeStoreProps): EmployeeStore {
    const now = new Date();
    return new EmployeeStore({
      id: randomUUID(),
      employeeId: props.employeeId,
      storeId: props.storeId,
      organizationId: props.organizationId,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ReconstituteEmployeeStoreProps): EmployeeStore {
    return new EmployeeStore(props);
  }

  get id(): string {
    return this._id;
  }

  get employeeId(): string {
    return this._employeeId;
  }

  get storeId(): string {
    return this._storeId;
  }

  get organizationId(): string {
    return this._organizationId;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }
}
