import { Controller, Get, Param, Query, Logger, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ValidateEmailUseCase } from '../../../application/general/validate-email.usecase';
import {
  ValidateEmailQueryDto,
  ValidateEmailResponseDto,
} from '../../../application/general/dto/general.dto';

@ApiTags('general')
@Controller(':organizationCode/general')
export class GeneralValidateEmailController {
  private readonly logger = new Logger(GeneralValidateEmailController.name);

  constructor(private readonly validateEmailUseCase: ValidateEmailUseCase) {}

  @Get('validateEmail')
  @ApiOperation({ summary: 'Validate if an email belongs to a banned customer' })
  @ApiResponse({ status: 200, type: ValidateEmailResponseDto })
  @UsePipes(new ValidationPipe({ transform: true }))
  async validateEmail(
    @Param('organizationCode') organizationCode: string,
    @Query() query: ValidateEmailQueryDto,
  ): Promise<ValidateEmailResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${organizationCode}/general/validateEmail - organizationCode: ${organizationCode}`,
    );

    try {
      const result = await this.validateEmailUseCase.execute(organizationCode, query.email);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${organizationCode}/general/validateEmail - Success - isBanned: ${result.isBanned} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${organizationCode}/general/validateEmail - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}
