import {
  DIGITS,
  getBaseName,
} from "@/lib/conversion/bases";
import type {
  ConversionExplanation,
  StepRow,
  StepSection,
} from "@/types/conversion";

const MAX_DISPLAY_STEPS = 48;

interface ExplainParams {
  normalizedInput: string;
  integerPart: string;
  fractionPart: string;
  isNegative: boolean;
  fromBase: number;
  toBase: number;
  output: string;
  outInt: string;
  outFrac: string;
  isTruncated: boolean;
  maxFractionDigits: number;
  intValue: bigint;
}

function formatPower(base: number, exponent: number): string {
  return `${base}^${exponent}`;
}

function buildPositionalToDecimalRows(
  integerPart: string,
  fractionPart: string,
  fromBase: number,
): { rows: StepRow[]; totalExpression: string; truncated: boolean } {
  const rows: StepRow[] = [];
  const terms: string[] = [];

  const intLen = integerPart.length;
  for (let i = 0; i < intLen; i++) {
    const ch = integerPart[i];
    const digit = DIGITS.indexOf(ch);
    const power = intLen - 1 - i;
    const placeValue = BigInt(fromBase) ** BigInt(power);
    const contribution = BigInt(digit) * placeValue;

    if (rows.length < MAX_DISPLAY_STEPS) {
      rows.push({
        label: `Digit ${ch}`,
        expression: `${digit} × ${formatPower(fromBase, power)} (${digit} × ${placeValue.toString()})`,
        result: contribution.toString(),
      });
    }
    if (digit !== 0 || intLen === 1) {
      terms.push(contribution.toString());
    }
  }

  for (let i = 0; i < fractionPart.length; i++) {
    const ch = fractionPart[i];
    const digit = DIGITS.indexOf(ch);
    const power = -(i + 1);
    const denom = BigInt(fromBase) ** BigInt(i + 1);

    if (rows.length < MAX_DISPLAY_STEPS) {
      rows.push({
        label: `Digit ${ch}`,
        expression: `${digit} × ${formatPower(fromBase, power)} (${digit} / ${denom.toString()})`,
        result: digit === 0 ? "0" : `${digit}/${denom.toString()}`,
      });
    }
  }

  const totalTerms = integerPart.length + fractionPart.length;
  const totalExpression =
    terms.length > 0 && terms.length <= 12
      ? terms.join(" + ")
      : `${integerPart} (base ${fromBase})`;

  return {
    rows,
    totalExpression,
    truncated: totalTerms > MAX_DISPLAY_STEPS,
  };
}

function buildDivisionRows(
  intValue: bigint,
  toBase: number,
): { rows: StepRow[]; remaindersReversed: string; truncated: boolean } {
  if (intValue === 0n) {
    return {
      rows: [
        {
          label: "Step 1",
          expression: `0 ÷ ${toBase} = 0`,
          result: "remainder 0",
        },
      ],
      remaindersReversed: "0",
      truncated: false,
    };
  }

  const rows: StepRow[] = [];
  const remainders: string[] = [];
  const baseBig = BigInt(toBase);
  let current = intValue;
  let step = 1;

  while (current > 0n) {
    const next = current / baseBig;
    const rem = Number(current % baseBig);
    const digit = DIGITS[rem];
    remainders.push(digit);

    if (rows.length < MAX_DISPLAY_STEPS) {
      const remLabel = rem >= 10 ? `${rem} (${digit})` : `${rem}`;
      rows.push({
        label: `Step ${step}`,
        expression: `${current.toString()} ÷ ${toBase} = ${next.toString()}`,
        result: `remainder ${remLabel}`,
      });
    }

    current = next;
    step++;
  }

  return {
    rows,
    remaindersReversed: remainders.reverse().join(""),
    truncated: step - 1 > MAX_DISPLAY_STEPS,
  };
}

function buildFractionMultiplicationRows(
  fractionPart: string,
  fromBase: number,
  toBase: number,
  maxFractionDigits: number,
): { rows: StepRow[]; truncated: boolean } {
  let num = 0n;
  const fromBig = BigInt(fromBase);
  for (let i = 0; i < fractionPart.length; i++) {
    num = num * fromBig + BigInt(DIGITS.indexOf(fractionPart[i]));
  }
  const den = fromBig ** BigInt(fractionPart.length);
  const toBig = BigInt(toBase);

  const rows: StepRow[] = [];
  let step = 1;

  while (num > 0n && step <= maxFractionDigits) {
    const prevNum = num;
    const product = prevNum * toBig;
    const digitVal = Number(product / den);
    const nextNum = product % den;
    const digitChar = DIGITS[digitVal];

    if (rows.length < MAX_DISPLAY_STEPS) {
      const digitLabel =
        digitVal >= 10 ? `${digitVal} (${digitChar})` : `${digitVal}`;
      rows.push({
        label: `Step ${step}`,
        expression: `(${prevNum.toString()}/${den.toString()}) × ${toBase}`,
        result: `digit ${digitLabel}, remainder ${nextNum.toString()}/${den.toString()}`,
      });
    }

    num = nextNum;
    step++;
  }

  return {
    rows,
    truncated: step - 1 > MAX_DISPLAY_STEPS,
  };
}

function buildBinaryToPowerOfTwoGrouping(
  integerPart: string,
  fractionPart: string,
  targetBase: 8 | 16,
): StepSection[] {
  const groupSize = targetBase === 8 ? 3 : 4;
  const targetName = getBaseName(targetBase);
  const sections: StepSection[] = [];

  const intPad = (groupSize - (integerPart.length % groupSize)) % groupSize;
  const paddedInt = "0".repeat(intPad) + integerPart;
  const intRows: StepRow[] = [];

  for (let i = 0; i < paddedInt.length; i += groupSize) {
    const group = paddedInt.slice(i, i + groupSize);
    const value = Number.parseInt(group, 2);
    const digit = DIGITS[value];
    if (intRows.length < MAX_DISPLAY_STEPS) {
      intRows.push({
        label: `Group ${i / groupSize + 1}`,
        expression: group,
        result: `${digit} (value ${value})`,
      });
    }
  }

  sections.push({
    id: "binary-grouping-int",
    title: `Group integer bits into ${groupSize}-bit blocks`,
    description: `Split the binary integer from right to left into ${groupSize}-bit groups (padding the leftmost group with 0s if needed) and map each group to its ${targetName} digit.`,
    kind: "grouping",
    rows: intRows,
    note:
      paddedInt.length / groupSize > MAX_DISPLAY_STEPS
        ? `Showing first ${MAX_DISPLAY_STEPS} groups.`
        : undefined,
  });

  if (fractionPart.length > 0) {
    const fracPad =
      (groupSize - (fractionPart.length % groupSize)) % groupSize;
    const paddedFrac = fractionPart + "0".repeat(fracPad);
    const fracRows: StepRow[] = [];

    for (let i = 0; i < paddedFrac.length; i += groupSize) {
      const group = paddedFrac.slice(i, i + groupSize);
      const value = Number.parseInt(group, 2);
      const digit = DIGITS[value];
      if (fracRows.length < MAX_DISPLAY_STEPS) {
        fracRows.push({
          label: `Frac ${i / groupSize + 1}`,
          expression: group,
          result: `${digit} (value ${value})`,
        });
      }
    }

    sections.push({
      id: "binary-grouping-frac",
      title: `Group fractional bits into ${groupSize}-bit blocks`,
      description: `Split the fractional bits from left to right into ${groupSize}-bit groups (padding the rightmost group with 0s if needed).`,
      kind: "grouping",
      rows: fracRows,
    });
  }

  return sections;
}

function buildPowerOfTwoToBinaryExpansion(
  integerPart: string,
  fractionPart: string,
  sourceBase: 8 | 16,
): StepSection[] {
  const groupSize = sourceBase === 8 ? 3 : 4;
  const sourceName = getBaseName(sourceBase);
  const rows: StepRow[] = [];

  for (let i = 0; i < integerPart.length; i++) {
    const ch = integerPart[i];
    const val = DIGITS.indexOf(ch);
    const bits = val.toString(2).padStart(groupSize, "0");
    if (rows.length < MAX_DISPLAY_STEPS) {
      rows.push({
        label: `Int ${ch}`,
        expression: `${ch} (decimal ${val})`,
        result: bits,
      });
    }
  }

  for (let i = 0; i < fractionPart.length; i++) {
    const ch = fractionPart[i];
    const val = DIGITS.indexOf(ch);
    const bits = val.toString(2).padStart(groupSize, "0");
    if (rows.length < MAX_DISPLAY_STEPS) {
      rows.push({
        label: `Frac ${ch}`,
        expression: `${ch} (decimal ${val})`,
        result: bits,
      });
    }
  }

  return [
    {
      id: "power-of-two-expansion",
      title: `Expand each ${sourceName} digit to ${groupSize} bits`,
      description: `Because ${sourceBase} = 2^${groupSize}, each ${sourceName} digit maps directly to ${groupSize} binary digits. Leading zeros in the final integer result are trimmed.`,
      kind: "expansion",
      rows,
      note:
        integerPart.length + fractionPart.length > MAX_DISPLAY_STEPS
          ? `Showing first ${MAX_DISPLAY_STEPS} digits.`
          : undefined,
    },
  ];
}

export function buildConversionExplanation(
  params: ExplainParams,
): ConversionExplanation {
  const {
    normalizedInput,
    integerPart,
    fractionPart,
    isNegative,
    fromBase,
    toBase,
    output,
    outInt,
    outFrac,
    isTruncated,
    maxFractionDigits,
    intValue,
  } = params;

  const fromName = getBaseName(fromBase);
  const toName = getBaseName(toBase);
  const sections: StepSection[] = [];

  if (fromBase === toBase) {
    return {
      strategy: "Identity",
      summary: `Source and destination are both ${fromName} (Base ${fromBase}), so the normalized value remains ${output}.`,
      sections: [
        {
          id: "same-base",
          title: "Same source and destination base",
          description: `No radix change is needed. Leading zeros in the integer part and trailing zeros in the fractional part are normalized to give ${output}.`,
          kind: "summary",
        },
      ],
    };
  }

  if (intValue === 0n && fractionPart.length === 0) {
    return {
      strategy: "Zero",
      summary: `Zero has the same representation (0) in every positional numeral system.`,
      sections: [
        {
          id: "zero",
          title: "Zero value",
          description: `0 in ${fromName} (Base ${fromBase}) equals 0 in ${toName} (Base ${toBase}).`,
          kind: "summary",
        },
      ],
    };
  }

  const truncationNote = isTruncated
    ? `Output fractional part was truncated at ${maxFractionDigits} digits because it repeats or does not terminate within that precision.`
    : undefined;

  // Direct Binary <-> Octal / Hexadecimal grouping
  if (fromBase === 2 && (toBase === 8 || toBase === 16)) {
    const groupSections = buildBinaryToPowerOfTwoGrouping(
      integerPart,
      fractionPart,
      toBase,
    );
    return {
      strategy: `Binary to ${toName} bit grouping`,
      summary: `Group binary digits into ${toBase === 8 ? 3 : 4}-bit blocks and map each block directly to ${toName}.`,
      sections: [
        ...groupSections,
        ...(isNegative || truncationNote
          ? [
              {
                id: "final-sign",
                title: "Assemble final value",
                description: `${isNegative ? "Re-apply the negative sign (-) to get " : "Combine the mapped digits to get "}${output}.`,
                kind: "summary" as const,
                note: truncationNote,
              },
            ]
          : []),
      ],
    };
  }

  if ((fromBase === 8 || fromBase === 16) && toBase === 2) {
    const expSections = buildPowerOfTwoToBinaryExpansion(
      integerPart,
      fractionPart,
      fromBase,
    );
    return {
      strategy: `${fromName} to Binary digit expansion`,
      summary: `Replace each ${fromName} digit with its ${fromBase === 8 ? 3 : 4}-bit binary equivalent.`,
      sections: [
        ...expSections,
        ...(isNegative || truncationNote
          ? [
              {
                id: "final-sign",
                title: "Assemble final value",
                description: `${isNegative ? "Re-apply the negative sign (-) to get " : "Combine the binary bits to get "}${output}.`,
                kind: "summary" as const,
                note: truncationNote,
              },
            ]
          : []),
      ],
    };
  }

  // From Base B -> Decimal (Base 10)
  if (toBase === 10) {
    const pos = buildPositionalToDecimalRows(
      integerPart,
      fractionPart,
      fromBase,
    );
    sections.push({
      id: "positional-to-decimal",
      title: `Positional expansion in Base ${fromBase}`,
      description: `Multiply each digit by ${fromBase} raised to its position power (starting at 0 before the radix point, and -1, -2, ... after), then sum the terms.`,
      kind: "positional",
      rows: pos.rows,
      note: [
        pos.truncated ? `Showing first ${MAX_DISPLAY_STEPS} digits.` : null,
        truncationNote,
      ]
        .filter(Boolean)
        .join(" ") || undefined,
    });

    if (isNegative) {
      sections.push({
        id: "sign-note",
        title: "Apply sign",
        description: `Apply the negative sign to the magnitude to obtain ${output}.`,
        kind: "summary",
      });
    }

    return {
      strategy: `Positional expansion (Base ${fromBase} → Base 10)`,
      summary: `Sum each digit of ${normalizedInput.replace(/^-/, "")} multiplied by powers of ${fromBase}.`,
      sections,
    };
  }

  // From Decimal (Base 10) -> Base B
  if (fromBase === 10) {
    const div = buildDivisionRows(intValue, toBase);
    sections.push({
      id: "repeated-division",
      title: `Repeated division by ${toBase} (integer part)`,
      description: `Divide the integer ${intValue.toString()} repeatedly by ${toBase} until the quotient reaches 0. Reading the remainders in reverse order (bottom to top) gives the digits from most significant to least significant: ${outInt}.`,
      kind: "division",
      rows: div.rows,
      note: div.truncated
        ? `Showing first ${MAX_DISPLAY_STEPS} division steps.`
        : undefined,
    });

    if (fractionPart.length > 0) {
      const mul = buildFractionMultiplicationRows(
        fractionPart,
        10,
        toBase,
        maxFractionDigits,
      );
      sections.push({
        id: "repeated-multiplication",
        title: `Repeated multiplication by ${toBase} (fractional part)`,
        description: `Multiply the fractional part repeatedly by ${toBase}. The integer part of each product forms the next fractional digit in order${outFrac ? `: .${outFrac}` : ""}.`,
        kind: "multiplication",
        rows: mul.rows,
        note: [
          mul.truncated
            ? `Showing first ${MAX_DISPLAY_STEPS} multiplication steps.`
            : null,
          truncationNote,
        ]
          .filter(Boolean)
          .join(" ") || undefined,
      });
    }

    return {
      strategy: `Repeated division${fractionPart.length > 0 ? " & multiplication" : ""} (Base 10 → Base ${toBase})`,
      summary: `Convert ${intValue.toString()} to ${toName} by repeated division by ${toBase} and reading remainders in reverse order.`,
      sections,
    };
  }

  // General Base A -> Base B via Decimal (Base 10)
  const pos = buildPositionalToDecimalRows(
    integerPart,
    fractionPart,
    fromBase,
  );
  sections.push({
    id: "step-1-to-decimal",
    title: `Step 1: Convert Base ${fromBase} to Decimal`,
    description: `Evaluate the positional value in Base ${fromBase}. The integer part ${integerPart} equals ${intValue.toString()} in Decimal.`,
    kind: "positional",
    rows: pos.rows,
    note: pos.truncated
      ? `Showing first ${MAX_DISPLAY_STEPS} digits.`
      : undefined,
  });

  const div = buildDivisionRows(intValue, toBase);
  sections.push({
    id: "step-2-from-decimal-int",
    title: `Step 2: Convert Decimal integer to Base ${toBase}`,
    description: `Repeatedly divide ${intValue.toString()} by ${toBase} and read the remainders in reverse order to get ${outInt}.`,
    kind: "division",
    rows: div.rows,
    note: div.truncated
      ? `Showing first ${MAX_DISPLAY_STEPS} division steps.`
      : undefined,
  });

  if (fractionPart.length > 0) {
    const mul = buildFractionMultiplicationRows(
      fractionPart,
      fromBase,
      toBase,
      maxFractionDigits,
    );
    sections.push({
      id: "step-3-fraction",
      title: `Step 3: Convert fractional part to Base ${toBase}`,
      description: `Multiply the exact fractional value (${fractionPart} in Base ${fromBase}) repeatedly by ${toBase} to obtain the fractional digits${outFrac ? `: .${outFrac}` : ""}.`,
      kind: "multiplication",
      rows: mul.rows,
      note: [
        mul.truncated
          ? `Showing first ${MAX_DISPLAY_STEPS} multiplication steps.`
          : null,
        truncationNote,
      ]
        .filter(Boolean)
        .join(" ") || undefined,
    });
  }

  return {
    strategy: `Two-step conversion (Base ${fromBase} → Base 10 → Base ${toBase})`,
    summary: `Convert from ${fromName} to Decimal, then from Decimal to ${toName}.`,
    sections,
  };
}
