export interface BaseInfo {
  base: number;
  name: string;
  shortLabel: string;
  isPopular: boolean;
}

export interface ConversionOptions {
  /**
   * Maximum number of fractional digits to generate when converting fractions.
   * Defaults to 20.
   */
  maxFractionDigits?: number;
  /**
   * Whether to generate step-by-step explanation data.
   * Defaults to false so live typing stays minimal unless steps are expanded.
   */
  includeSteps?: boolean;
  /**
   * Language for validation messages and step-by-step explanations.
   * Defaults to "en".
   */
  locale?: "en" | "fa";
}

export interface ValidationResult {
  isValid: boolean;
  isEmpty: boolean;
  error?: string;
  normalized?: string;
  isNegative?: boolean;
  integerPart?: string;
  fractionPart?: string;
}

export type StepSectionKind =
  | "summary"
  | "positional"
  | "division"
  | "multiplication"
  | "grouping"
  | "expansion";

export interface StepRow {
  label: string;
  expression: string;
  result: string;
}

export interface StepSection {
  id: string;
  title: string;
  description: string;
  kind: StepSectionKind;
  rows?: StepRow[];
  note?: string;
}

export interface ConversionExplanation {
  strategy: string;
  summary: string;
  sections: StepSection[];
}

export interface ConversionResult {
  ok: boolean;
  input: string;
  normalizedInput: string;
  output: string;
  fromBase: number;
  toBase: number;
  isNegative: boolean;
  isTruncated: boolean;
  maxFractionDigits: number;
  error?: string;
  explanation?: ConversionExplanation;
}
