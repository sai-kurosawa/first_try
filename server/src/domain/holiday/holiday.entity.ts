import { randomUUID } from 'crypto';

interface CreateHolidayProps {
  name: string;
  date: Date;
  organizationId: string;
  storeId: string;
}

interface ReconstituteHolidayProps {
  id: string;
  name: string;
  date: Date;
  organizationId: string;
  storeId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Holiday {
  private readonly _id: string;
  private readonly _name: string;
  private readonly _date: Date;
  private readonly _organizationId: string;
  private readonly _storeId: string;
  private readonly _createdAt: Date;
  private readonly _updatedAt: Date;

  private constructor(props: ReconstituteHolidayProps) {
    this._id = props.id;
    this._name = props.name;
    this._date = props.date;
    this._organizationId = props.organizationId;
    this._storeId = props.storeId;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: CreateHolidayProps): Holiday {
    if (!props.name || props.name.trim().length === 0) {
      throw new Error('Holiday name cannot be empty');
    }

    if (props.name.length > 255) {
      throw new Error('Holiday name must be less than 255 characters');
    }

    if (!props.date) {
      throw new Error('Holiday date is required');
    }

    const now = new Date();
    return new Holiday({
      id: randomUUID(),
      name: props.name.trim(),
      date: props.date,
      organizationId: props.organizationId,
      storeId: props.storeId,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ReconstituteHolidayProps): Holiday {
    return new Holiday(props);
  }

  update(props: { name?: string; date?: Date }): Holiday {
    const newName = props.name !== undefined ? props.name : this._name;
    const newDate = props.date !== undefined ? props.date : this._date;

    if (!newName || newName.trim().length === 0) {
      throw new Error('Holiday name cannot be empty');
    }

    if (newName.length > 255) {
      throw new Error('Holiday name must be less than 255 characters');
    }

    if (!newDate) {
      throw new Error('Holiday date is required');
    }

    return new Holiday({
      id: this._id,
      name: newName.trim(),
      date: newDate,
      organizationId: this._organizationId,
      storeId: this._storeId,
      createdAt: this._createdAt,
      updatedAt: new Date(),
    });
  }

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get date(): Date {
    return this._date;
  }

  get organizationId(): string {
    return this._organizationId;
  }

  get storeId(): string {
    return this._storeId;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }
}
