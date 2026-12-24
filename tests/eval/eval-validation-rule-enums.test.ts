/**
 * L20 — EvalJudgeInvokeWhenENUM + EvalToolNameMatcherENUM replacing @IsIn literals
 * in EvalPayloadJudgeConfigDTO.invokeWhen and EvalValidationRulesDTO.toolNameMatcher.
 */
import 'reflect-metadata';
import { validateSync } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { EvalPayloadJudgeConfigDTO, EvalValidationRulesDTO } from '../../src/eval/eval-validation-rule.dto.js';
import { EvalJudgeInvokeWhenENUM } from '../../src/enums/eval-judge-invoke-when.enum.js';
import { EvalToolNameMatcherENUM } from '../../src/enums/eval-tool-name-matcher.enum.js';

// ---------------------------------------------------------------------------
// EvalPayloadJudgeConfigDTO.invokeWhen — @IsEnum(EvalJudgeInvokeWhenENUM)
// ---------------------------------------------------------------------------

describe('EvalPayloadJudgeConfigDTO.invokeWhen', () => {
  it('accepts ALWAYS', () => {
    const dto = plainToInstance(EvalPayloadJudgeConfigDTO, {
      enabled: true,
      invokeWhen: EvalJudgeInvokeWhenENUM.ALWAYS,
    });
    const errors = validateSync(dto).filter((e) => e.property === 'invokeWhen');
    expect(errors).toHaveLength(0);
  });

  it('accepts ANY_FIELD_FAIL', () => {
    const dto = plainToInstance(EvalPayloadJudgeConfigDTO, {
      enabled: true,
      invokeWhen: EvalJudgeInvokeWhenENUM.ANY_FIELD_FAIL,
    });
    const errors = validateSync(dto).filter((e) => e.property === 'invokeWhen');
    expect(errors).toHaveLength(0);
  });

  it('rejects an unknown invokeWhen value', () => {
    const dto = plainToInstance(EvalPayloadJudgeConfigDTO, {
      enabled: true,
      invokeWhen: 'NEVER',
    });
    const errors = validateSync(dto).filter((e) => e.property === 'invokeWhen');
    expect(errors.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// EvalValidationRulesDTO.toolNameMatcher — @IsEnum(EvalToolNameMatcherENUM)
// ---------------------------------------------------------------------------

const baseRulesPayload = {
  fields: [],
};

describe('EvalValidationRulesDTO.toolNameMatcher', () => {
  it('accepts EQUALS', () => {
    const dto = plainToInstance(EvalValidationRulesDTO, {
      ...baseRulesPayload,
      toolNameMatcher: EvalToolNameMatcherENUM.EQUALS,
    });
    const errors = validateSync(dto).filter((e) => e.property === 'toolNameMatcher');
    expect(errors).toHaveLength(0);
  });

  it('accepts ONE_OF', () => {
    const dto = plainToInstance(EvalValidationRulesDTO, {
      ...baseRulesPayload,
      toolNameMatcher: EvalToolNameMatcherENUM.ONE_OF,
    });
    const errors = validateSync(dto).filter((e) => e.property === 'toolNameMatcher');
    expect(errors).toHaveLength(0);
  });

  it('rejects an unknown toolNameMatcher value', () => {
    const dto = plainToInstance(EvalValidationRulesDTO, {
      ...baseRulesPayload,
      toolNameMatcher: 'STARTS_WITH',
    });
    const errors = validateSync(dto).filter((e) => e.property === 'toolNameMatcher');
    expect(errors.length).toBeGreaterThan(0);
  });

  it('accepts toolNameMatcher absent (optional)', () => {
    const dto = plainToInstance(EvalValidationRulesDTO, { ...baseRulesPayload });
    const errors = validateSync(dto).filter((e) => e.property === 'toolNameMatcher');
    expect(errors).toHaveLength(0);
  });
});
