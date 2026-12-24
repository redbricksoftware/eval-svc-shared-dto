import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, Length } from 'class-validator';
import { EvalProviderENUM } from '../enums/index.js';

export class ModelSelectionDTO {
  @ApiProperty({ enum: EvalProviderENUM })
  @IsEnum(EvalProviderENUM)
  provider!: EvalProviderENUM;

  @ApiProperty()
  @IsString()
  @Length(1, 200)
  modelId!: string;
}
