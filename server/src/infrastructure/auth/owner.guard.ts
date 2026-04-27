import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { RequestWithOrganization } from './organization.guard';

/**
 * 組織オーナーのみがアクセス可能なエンドポイントを保護するガード
 *
 * 使用方法:
 * @UseGuards(JwtAuthGuard, OrganizationGuard, OwnerGuard)
 */
@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithOrganization>();
    const isOwner = request.user?.isOwner;

    if (!isOwner) {
      throw new ForbiddenException('Only organization owners can perform this action');
    }

    return true;
  }
}
