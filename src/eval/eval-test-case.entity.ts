import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryColumn,
  Relation,
  UpdateDateColumn,
} from 'typeorm';
import { EvalInputTypeENUM } from '../enums/eval-input-type.enum.js';
import { EvalTestCaseTool } from './eval-test-case-tool.entity.js';
import { EvalValidationRulesDTO, EvalPayloadJudgeConfigDTO } from './eval-validation-rule.dto.js';

@Entity('test_cases')
@Index('IDX_test_cases_name', ['name'], { unique: true })
// M4: `tags` is text[]. The prior `(enabled, tags)` btree could not serve
// `tags @> ARRAY[...]` containment — GIN is the right method for array search.
// BUT as of this review eval-svc does NOT filter test_cases by tags anywhere
// (no @>/&& query), so NO tags index is warranted yet; adding one would be
// speculative. When tag filtering ships, add `USING gin (tags)` in eval-svc.
// NOTE: this shared-dto class is a CONTRACT type — not materialized in any DB.
@Index('IDX_test_cases_enabled', ['enabled'])
export class EvalTestCase {
  // PK strategy (M24): eval-svc generates ids application-side via `uuidv7()`
  // (see eval-svc test-cases.service.ts `const id = uuidv7()`) and registers its
  // OWN local TestCaseEntity for schema/migrations — this shared-dto class is a
  // CONTRACT type, not a live TypeORM entity in any DB. We deliberately keep a
  // bare `@PrimaryColumn` here (no DB-side `DEFAULT uuidv7()`): adding one would
  // demand the `pg_uuidv7` extension in the eval DB for a default that never
  // fires, so `@PrimaryUuidV7Column` is intentionally NOT used. See N7.
  @ApiProperty({ format: 'uuid' })
  @PrimaryColumn({ type: 'uuid' })
  id!: string;

  @ApiProperty({ maxLength: 200 })
  @Column({ type: 'varchar', length: 200 })
  name!: string;

  @ApiPropertyOptional()
  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @ApiProperty({ enum: EvalInputTypeENUM, enumName: 'EvalInputTypeENUM' })
  @Column({ type: 'enum', enum: EvalInputTypeENUM, enumName: 'eval_input_type_enum' })
  inputType!: EvalInputTypeENUM;

  @ApiProperty({ description: 'JSON object for inputType=JSON, or { text: string } for TEXT', type: 'object', additionalProperties: true })
  @Column({ type: 'jsonb' })
  inputs!: Record<string, unknown>;

  @ApiProperty({ maxLength: 200 })
  @Column({ type: 'varchar', length: 200 })
  expectedToolName!: string;

  @ApiProperty({ description: 'Expected MCP tool args object', type: 'object', additionalProperties: true })
  @Column({ type: 'jsonb' })
  expectedArgs!: Record<string, unknown>;

  // M15: the JSONB columns carry the validation-rules / payload-judge envelopes;
  // typing them as the concrete DTOs (instead of Record<string, unknown>) removes
  // the two `as unknown as` casts in EvalTestCaseDTO.fromEntity.
  @ApiProperty({ description: 'Per-field validation rules envelope (see spec §6)', type: EvalValidationRulesDTO })
  @Column({ type: 'jsonb' })
  validationRules!: EvalValidationRulesDTO;

  @ApiPropertyOptional({ description: 'Optional payload-level judge fallback config', type: EvalPayloadJudgeConfigDTO, nullable: true })
  @Column({ type: 'jsonb', nullable: true })
  payloadJudge!: EvalPayloadJudgeConfigDTO | null;

  @ApiProperty({ type: [String] })
  @Column({ type: 'text', array: true, default: () => "'{}'::text[]" })
  tags!: string[];

  @ApiProperty()
  @Column({ type: 'boolean', default: true })
  enabled!: boolean;

  @ApiPropertyOptional({ description: 'User ID who created this test case' })
  @Column({ type: 'varchar', length: 64, nullable: true })
  createdBy!: string | null;

  @ApiPropertyOptional({ description: 'User ID who last updated this test case' })
  @Column({ type: 'varchar', length: 64, nullable: true })
  updatedBy!: string | null;

  @ApiProperty()
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @ApiProperty()
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => EvalTestCaseTool, (tool) => tool.testCase, { cascade: ['insert', 'update'] })
  tools!: Relation<EvalTestCaseTool[]>;
}
