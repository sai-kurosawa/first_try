import { randomUUID } from 'crypto';

interface CreateOrganizationProps {
  code: string;
  name: string;
  email?: string;
  address?: string;
  phone?: string;
  logo?: string;
  siteName?: string;
  description?: string;
  imageUrl?: string;
  isActive?: boolean;
}

interface ReconstituteOrganizationProps {
  id: string;
  code: string;
  name: string;
  email?: string | null;
  address?: string | null;
  phone?: string | null;
  logo?: string | null;
  siteName?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Organization {
  constructor(
    private readonly _id: string,
    private readonly _code: string,
    private readonly _name: string,
    private readonly _email: string | null | undefined,
    private readonly _address: string | null | undefined,
    private readonly _phone: string | null | undefined,
    private readonly _isActive: boolean,
    private readonly _logo?: string | null,
    private readonly _siteName?: string | null,
    private readonly _description?: string | null,
    private readonly _imageUrl?: string | null,
    private readonly _createdAt?: Date,
    private readonly _updatedAt?: Date,
  ) {}

  static create(props: CreateOrganizationProps): Organization {
    if (!props.code || props.code.trim().length === 0) {
      throw new Error('Organization code cannot be empty');
    }
    if (!props.name || props.name.trim().length === 0) {
      throw new Error('Organization name cannot be empty');
    }

    const now = new Date();
    return new Organization(
      randomUUID(),
      props.code.trim(),
      props.name.trim(),
      props.email || null,
      props.address || null,
      props.phone || null,
      props.isActive ?? true,
      props.logo || null,
      props.siteName || null,
      props.description || null,
      props.imageUrl || null,
      now,
      now,
    );
  }

  static reconstitute(props: ReconstituteOrganizationProps): Organization {
    return new Organization(
      props.id,
      props.code,
      props.name,
      props.email,
      props.address,
      props.phone,
      props.isActive,
      props.logo,
      props.siteName,
      props.description,
      props.imageUrl,
      props.createdAt,
      props.updatedAt,
    );
  }

  update(props: {
    code?: string;
    name?: string;
    email?: string;
    address?: string;
    phone?: string;
    logo?: string;
    siteName?: string;
    description?: string;
    imageUrl?: string;
    isActive?: boolean;
  }): Organization {
    const newCode = props.code !== undefined ? props.code : this._code;
    const newName = props.name !== undefined ? props.name : this._name;

    if (!newCode || newCode.trim().length === 0) {
      throw new Error('Organization code cannot be empty');
    }
    if (!newName || newName.trim().length === 0) {
      throw new Error('Organization name cannot be empty');
    }

    return new Organization(
      this._id,
      newCode.trim(),
      newName.trim(),
      props.email !== undefined ? props.email : this._email,
      props.address !== undefined ? props.address : this._address,
      props.phone !== undefined ? props.phone : this._phone,
      props.isActive !== undefined ? props.isActive : this._isActive,
      props.logo !== undefined ? props.logo : this._logo,
      props.siteName !== undefined ? props.siteName : this._siteName,
      props.description !== undefined ? props.description : this._description,
      props.imageUrl !== undefined ? props.imageUrl : this._imageUrl,
      this._createdAt,
      new Date(),
    );
  }

  get id(): string {
    return this._id;
  }

  get code(): string {
    return this._code;
  }

  get name(): string {
    return this._name;
  }

  get email(): string | null | undefined {
    return this._email;
  }

  get address(): string | null | undefined {
    return this._address;
  }

  get phone(): string | null | undefined {
    return this._phone;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  get logo(): string | null | undefined {
    return this._logo;
  }

  get siteName(): string | null | undefined {
    return this._siteName;
  }

  get description(): string | null | undefined {
    return this._description;
  }

  get imageUrl(): string | null | undefined {
    return this._imageUrl;
  }

  get createdAt(): Date | undefined {
    return this._createdAt;
  }

  get updatedAt(): Date | undefined {
    return this._updatedAt;
  }
}
