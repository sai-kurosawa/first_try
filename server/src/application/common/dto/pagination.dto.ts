import { ApiOkResponse, ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type as NestType, applyDecorators } from '@nestjs/common';
import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Items per page', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional({ description: 'Search query' })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ description: 'Sort field', default: 'createdAt' })
  @IsOptional()
  @IsString()
  sort?: string = 'createdAt';

  @ApiPropertyOptional({ description: 'Sort order', enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsString()
  order?: 'asc' | 'desc' = 'desc';
}

type Constructor = abstract new (...args: unknown[]) => unknown;

const paginatedResponseCache = new Map<Constructor, Constructor>();

export function GetPaginatedResponse<T>(model: NestType<T>): Constructor {
  if (paginatedResponseCache.has(model as Constructor)) {
    return paginatedResponseCache.get(model as Constructor) as Constructor;
  }

  abstract class PaginatedResponseClass {
    @ApiProperty({ type: [model] })
    items: T[];

    @ApiProperty()
    total: number;
  }

  Object.defineProperty(PaginatedResponseClass, 'name', {
    value: `Paginated${model.name}`,
  });

  paginatedResponseCache.set(model as Constructor, PaginatedResponseClass as Constructor);
  return PaginatedResponseClass as Constructor;
}

export const ApiPaginatedResponse = <TModel extends NestType<unknown>>(model: TModel) => {
  return applyDecorators(ApiOkResponse({ type: GetPaginatedResponse(model) }));
};

export class PaginatedResponseDto<T> {
  @ApiProperty()
  items: T[];

  @ApiProperty()
  total: number;
}
