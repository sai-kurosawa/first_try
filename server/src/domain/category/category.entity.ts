import { randomUUID } from 'crypto';

interface CreateCategoryProps {
  name: string;
  organizationId: string;
  storeId: string;
  rank?: number;
  validStartAt?: Date | null;
  validEndAt?: Date | null;
  isActive?: boolean;
}

interface ReconstituteCategoryProps {
  id: string;
  name: string;
  organizationId: string;
  storeId: string;
  rank: number;
  validStartAt?: Date | null;
  validEndAt?: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Category {
  private readonly _id: string;
  private readonly _name: string;
  private readonly _organizationId: string;
  private readonly _storeId: string;
  private readonly _rank: number;
  private readonly _validStartAt?: Date | null;
  private readonly _validEndAt?: Date | null;
  private readonly _isActive: boolean;
  private readonly _createdAt: Date;
  private readonly _updatedAt: Date;

  private constructor(props: ReconstituteCategoryProps) {
    this._id = props.id;
    this._name = props.name;
    this._organizationId = props.organizationId;
    this._storeId = props.storeId;
    this._rank = props.rank;
    this._validStartAt = props.validStartAt;
    this._validEndAt = props.validEndAt;
    this._isActive = props.isActive;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: CreateCategoryProps): Category {
    if (!props.name || props.name.trim().length === 0) {
      throw new Error('Category name cannot be empty');
    }

    if (props.name.length > 255) {
      throw new Error('Category name must be less than 255 characters');
    }

    if (props.validStartAt && props.validEndAt && props.validStartAt > props.validEndAt) {
      throw new Error('Valid start date must be before valid end date');
    }

    const now = new Date();
    return new Category({
      id: randomUUID(),
      name: props.name.trim(),
      organizationId: props.organizationId,
      storeId: props.storeId,
      rank: props.rank ?? 0,
      validStartAt: props.validStartAt || null,
      validEndAt: props.validEndAt || null,
      isActive: props.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ReconstituteCategoryProps): Category {
    return new Category(props);
  }

  update(props: {
    name?: string;
    rank?: number;
    validStartAt?: Date | null;
    validEndAt?: Date | null;
    isActive?: boolean;
  }): Category {
    const newName = props.name !== undefined ? props.name : this._name;

    if (!newName || newName.trim().length === 0) {
      throw new Error('Category name cannot be empty');
    }

    if (newName.length > 255) {
      throw new Error('Category name must be less than 255 characters');
    }

    const validStartAt = props.validStartAt !== undefined ? props.validStartAt : this._validStartAt;
    const validEndAt = props.validEndAt !== undefined ? props.validEndAt : this._validEndAt;

    if (validStartAt && validEndAt && validStartAt > validEndAt) {
      throw new Error('Valid start date must be before valid end date');
    }

    return new Category({
      id: this._id,
      name: newName.trim(),
      organizationId: this._organizationId,
      storeId: this._storeId,
      rank: props.rank !== undefined ? props.rank : this._rank,
      validStartAt: validStartAt || null,
      validEndAt: validEndAt || null,
      isActive: props.isActive !== undefined ? props.isActive : this._isActive,
      createdAt: this._createdAt,
      updatedAt: new Date(),
    });
  }

  updateName(newName: string): Category {
    return this.update({ name: newName });
  }

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get organizationId(): string {
    return this._organizationId;
  }

  get storeId(): string {
    return this._storeId;
  }

  get rank(): number {
    return this._rank;
  }

  get validStartAt(): Date | null | undefined {
    return this._validStartAt;
  }

  get validEndAt(): Date | null | undefined {
    return this._validEndAt;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }
}
