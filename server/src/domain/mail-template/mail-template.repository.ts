import { MailTemplate } from './mail-template.entity';

export interface MailTemplateFilter {
  name?: string;
  type?: string;
  q?: string;
}

export interface MailTemplateRepository {
  create(mailTemplate: MailTemplate): Promise<void>;
  createMany(mailTemplates: MailTemplate[]): Promise<void>;
  update(mailTemplate: MailTemplate): Promise<void>;
  findById(id: string): Promise<MailTemplate | null>;
  findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: MailTemplateFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[MailTemplate[], number]>;
  findAllByStoreId(
    storeId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: MailTemplateFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[MailTemplate[], number]>;
  findByNameAndOrganizationId(name: string, organizationId: string): Promise<MailTemplate | null>;
  findByNameAndStoreId(name: string, storeId: string): Promise<MailTemplate | null>;
  delete(id: string): Promise<void>;
}

export const MAIL_TEMPLATE_REPOSITORY = Symbol('MAIL_TEMPLATE_REPOSITORY');
