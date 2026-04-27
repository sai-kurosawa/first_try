export enum CustomerStatus {
  NEW = 'NEW',
  ENROLLED = 'ENROLLED',
  ON_LEAVE = 'ON_LEAVE',
  WITHDRAWN = 'WITHDRAWN',
  BANNED = 'BANNED',
}

export class Customer {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string,
    public readonly organizationId: string,
    public readonly storeId: string,
    public readonly status: CustomerStatus,
    public readonly phone?: string,
    public readonly nameKana?: string,
    public readonly gender?: string,
    public readonly birthDate?: Date,
    public readonly age?: number,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date(),
  ) {}

  static create(props: {
    name: string;
    email: string;
    organizationId: string;
    storeId: string;
    phone?: string;
    nameKana?: string;
    gender?: string;
    birthDate?: Date;
    age?: number;
  }): Customer {
    return new Customer(
      crypto.randomUUID(),
      props.name,
      props.email,
      props.organizationId,
      props.storeId,
      CustomerStatus.NEW,
      props.phone,
      props.nameKana,
      props.gender,
      props.birthDate,
      props.age,
    );
  }

  static reconstitute(props: {
    id: string;
    name: string;
    email: string;
    organizationId: string;
    storeId: string;
    status: CustomerStatus;
    phone?: string;
    nameKana?: string;
    gender?: string;
    birthDate?: Date;
    age?: number;
    createdAt: Date;
    updatedAt: Date;
  }): Customer {
    return new Customer(
      props.id,
      props.name,
      props.email,
      props.organizationId,
      props.storeId,
      props.status,
      props.phone,
      props.nameKana,
      props.gender,
      props.birthDate,
      props.age,
      props.createdAt,
      props.updatedAt,
    );
  }

  updateStatus(newStatus: CustomerStatus): Customer {
    return new Customer(
      this.id,
      this.name,
      this.email,
      this.organizationId,
      this.storeId,
      newStatus,
      this.phone,
      this.nameKana,
      this.gender,
      this.birthDate,
      this.age,
      this.createdAt,
      new Date(),
    );
  }
}
