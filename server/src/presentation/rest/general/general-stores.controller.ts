import { Controller, Get, Param, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetPublicStoresUseCase } from '../../../application/general/get-public-stores.usecase';
import { PublicStoreResponseDto } from '../../../application/general/dto/general.dto';

@ApiTags('general')
@Controller(':organizationCode/general')
export class GeneralStoresController {
  private readonly logger = new Logger(GeneralStoresController.name);

  constructor(private readonly getPublicStoresUseCase: GetPublicStoresUseCase) {}

  @Get('stores')
  @ApiOperation({ summary: 'Get all public stores' })
  @ApiResponse({ status: 200, type: [PublicStoreResponseDto] })
  async getStores(
    @Param('organizationCode') organizationCode: string,
  ): Promise<PublicStoreResponseDto[]> {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${organizationCode}/general/stores - organizationCode: ${organizationCode}`,
    );

    try {
      const result = await this.getPublicStoresUseCase.execute(organizationCode);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${organizationCode}/general/stores - Success - count: ${result.length} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${organizationCode}/general/stores - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}
