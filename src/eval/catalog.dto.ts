import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EvalProviderENUM } from '../enums/index.js';

export class CatalogModelDTO {
  @ApiProperty()
  modelId!: string;

  @ApiProperty()
  label!: string;

  @ApiPropertyOptional()
  family?: string;
}

export class CatalogProviderDTO {
  @ApiProperty({ enum: EvalProviderENUM })
  provider!: EvalProviderENUM;

  @ApiProperty()
  configured!: boolean;

  @ApiProperty({ type: [CatalogModelDTO] })
  models!: CatalogModelDTO[];
}

export class CatalogResponseDTO {
  @ApiProperty({ type: [CatalogProviderDTO] })
  providers!: CatalogProviderDTO[];
}
