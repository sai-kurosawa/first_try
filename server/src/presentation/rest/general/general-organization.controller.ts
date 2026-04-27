import { Controller, Get, Param, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetPublicOrganizationUseCase } from '../../../application/general/get-public-organization.usecase';
import { PublicOrganizationResponseDto } from '../../../application/general/dto/general.dto';

@ApiTags('general')
@Controller(':organizationCode/general')
export class GeneralOrganizationController {
  private readonly logger = new Logger(GeneralOrganizationController.name);

  constructor(private readonly getPublicOrganizationUseCase: GetPublicOrganizationUseCase) {}

  @Get('organization')
  @ApiOperation({ summary: 'Get public organization info' })
  @ApiResponse({ status: 200, type: PublicOrganizationResponseDto })
  async getOrganization(
    @Param('organizationCode') organizationCode: string,
  ): Promise<PublicOrganizationResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${organizationCode}/general/organization - organizationCode: ${organizationCode}`,
    );

    try {
      const result = await this.getPublicOrganizationUseCase.execute(organizationCode);
      const duration = Date.now() - startTime;
      this.logger.log(`[GET] /${organizationCode}/general/organization - Success (${duration}ms)`);
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${organizationCode}/general/organization - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}
