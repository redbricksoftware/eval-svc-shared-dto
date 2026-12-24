import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, Relation } from 'typeorm';
import { EvalTestCase } from './eval-test-case.entity.js';

@Entity('test_case_tools')
@Index('IDX_test_case_tools_unique_name', ['testCaseId', 'name'], { unique: true })
export class EvalTestCaseTool {
  @ApiProperty({ format: 'uuid' })
  @PrimaryColumn({ type: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  testCaseId!: string;

  @ManyToOne(() => EvalTestCase, (tc) => tc.tools, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'testCaseId' })
  testCase!: Relation<EvalTestCase>;

  @ApiProperty({ maxLength: 200, description: 'Tool name surfaced via MCP tools/list' })
  @Column({ type: 'varchar', length: 200 })
  name!: string;

  @ApiProperty({ description: 'Description shown to the LLM' })
  @Column({ type: 'text' })
  description!: string;

  @ApiProperty({ description: 'JSON Schema for the tool args', type: 'object', additionalProperties: true })
  @Column({ type: 'jsonb' })
  inputSchema!: Record<string, unknown>;

  @ApiProperty({ description: 'Stable display order' })
  @Column({ type: 'int', default: 0 })
  ordering!: number;
}
