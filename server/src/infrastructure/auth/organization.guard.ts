import {
  Injectable,
  CanActivate,
  ExecutionContext,
  NotFoundException,
  ForbiddenException,
  Inject,
  Logger,
} from '@nestjs/common';
import { Request } from 'express';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '@domain/organization/organization.repository';
import { Organization } from '@domain/organization/organization.entity';

export interface RequestWithOrganization extends Request {
  user: {
    employeeId: string;
    email: string;
    organizationId: string;
    storeIds: string[];
    isOwner: boolean;
  };
  organization: Organization;
}

/**
 * 組織コードの検証と組織情報の取得を行う共通ガード
 *
 * 使用方法:
 * @UseGuards(JwtAuthGuard, OrganizationGuard)
 *
 * コントローラー内でのアクセス:
 * @Req() req: RequestWithOrganization
 * req.organization.id // 組織ID
 */
@Injectable()
export class OrganizationGuard implements CanActivate {
  private readonly logger = new Logger(OrganizationGuard.name);

  constructor(
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithOrganization>();
    const organizationCode = request.params.organizationCode;
    const userOrganizationId = request.user?.organizationId;
    const path = request.url;

    this.logger.debug(
      `OrganizationGuard - checking organizationCode: ${organizationCode}, path: ${path}`,
    );

    if (!organizationCode) {
      this.logger.warn(`OrganizationGuard - Organization code is required, path: ${path}`);
      throw new NotFoundException('Organization code is required');
    }

    const organization = await this.organizationRepository.findByCode(organizationCode);

    if (!organization) {
      this.logger.warn(
        `OrganizationGuard - Organization not found: ${organizationCode}, path: ${path}`,
      );
      throw new NotFoundException('Organization not found');
    }

    if (!organization.isActive) {
      this.logger.warn(
        `OrganizationGuard - Organization inactive: ${organizationCode}, organizationId: ${organization.id}, path: ${path}`,
      );
      throw new ForbiddenException('Organization is inactive');
    }

    // JWTから取得したorganizationIdがある場合は検証
    if (userOrganizationId && organization.id !== userOrganizationId) {
      this.logger.warn(
        `OrganizationGuard - Access denied - userOrganizationId: ${userOrganizationId}, organizationId: ${organization.id}, path: ${path}`,
      );
      throw new ForbiddenException('You do not have access to this organization');
    }

    this.logger.debug(
      `OrganizationGuard - Access granted - organizationCode: ${organizationCode}, organizationId: ${organization.id}`,
    );

    // リクエストに組織情報を追加
    request.organization = organization;

    return true;
  }
}
