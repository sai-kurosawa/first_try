import { randomUUID } from 'crypto';

interface CreateMailTemplateProps {
  name: string;
  titleTemplate: string;
  bodyTemplate: string;
  organizationId: string;
  storeId: string;
  isActive?: boolean;
}

interface ReconstituteMailTemplateProps {
  id: string;
  name: string;
  titleTemplate: string;
  bodyTemplate: string;
  organizationId: string;
  storeId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class MailTemplate {
  private readonly _id: string;
  private readonly _name: string;
  private readonly _titleTemplate: string;
  private readonly _bodyTemplate: string;
  private readonly _organizationId: string;
  private readonly _storeId: string;
  private readonly _isActive: boolean;
  private readonly _createdAt: Date;
  private readonly _updatedAt: Date;

  private constructor(props: ReconstituteMailTemplateProps) {
    this._id = props.id;
    this._name = props.name;
    this._titleTemplate = props.titleTemplate;
    this._bodyTemplate = props.bodyTemplate;
    this._organizationId = props.organizationId;
    this._storeId = props.storeId;
    this._isActive = props.isActive;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: CreateMailTemplateProps): MailTemplate {
    if (!props.name || props.name.trim().length === 0) {
      throw new Error('Mail template name cannot be empty');
    }
    if (!props.titleTemplate || props.titleTemplate.trim().length === 0) {
      throw new Error('Mail template title cannot be empty');
    }
    if (!props.bodyTemplate || props.bodyTemplate.trim().length === 0) {
      throw new Error('Mail template body cannot be empty');
    }

    const now = new Date();
    return new MailTemplate({
      id: randomUUID(),
      name: props.name.trim(),
      titleTemplate: props.titleTemplate.trim(),
      bodyTemplate: props.bodyTemplate.trim(),
      organizationId: props.organizationId,
      storeId: props.storeId,
      isActive: props.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ReconstituteMailTemplateProps): MailTemplate {
    return new MailTemplate(props);
  }

  update(props: {
    name?: string;
    titleTemplate?: string;
    bodyTemplate?: string;
    isActive?: boolean;
  }): MailTemplate {
    const newName = props.name !== undefined ? props.name : this._name;
    const newTitleTemplate =
      props.titleTemplate !== undefined ? props.titleTemplate : this._titleTemplate;
    const newBodyTemplate =
      props.bodyTemplate !== undefined ? props.bodyTemplate : this._bodyTemplate;

    if (!newName || newName.trim().length === 0) {
      throw new Error('Mail template name cannot be empty');
    }
    if (!newTitleTemplate || newTitleTemplate.trim().length === 0) {
      throw new Error('Mail template title cannot be empty');
    }
    if (!newBodyTemplate || newBodyTemplate.trim().length === 0) {
      throw new Error('Mail template body cannot be empty');
    }

    return new MailTemplate({
      id: this._id,
      name: newName.trim(),
      titleTemplate: newTitleTemplate.trim(),
      bodyTemplate: newBodyTemplate.trim(),
      organizationId: this._organizationId,
      storeId: this._storeId,
      isActive: props.isActive !== undefined ? props.isActive : this._isActive,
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
  get titleTemplate(): string {
    return this._titleTemplate;
  }
  get bodyTemplate(): string {
    return this._bodyTemplate;
  }
  get organizationId(): string {
    return this._organizationId;
  }
  get storeId(): string {
    return this._storeId;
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

  render(variables: Record<string, string>): { title: string; body: string } {
    let title = this._titleTemplate;
    let body = this._bodyTemplate;

    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      title = title.replace(regex, value);
      body = body.replace(regex, value);
    }

    return { title, body };
  }
}
