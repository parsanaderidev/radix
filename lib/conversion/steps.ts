import {
  DIGITS,
  getBaseName,
} from "@/lib/conversion/bases";
import {
  getLocalizedBaseName,
  toPersianDigits,
  type Locale,
} from "@/lib/i18n";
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
  locale?: Locale;
}

function formatPower(base: number, exponent: number): string {
  return `${base}^${exponent}`;
}

function buildPositionalToDecimalRows(
  integerPart: string,
  fractionPart: string,
  fromBase: number,
  locale: Locale = "en",
): { rows: StepRow[]; totalExpression: string; truncated: boolean } {
  const fa = locale === "fa";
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
        label: fa ? `رقم ${ch}` : `Digit ${ch}`,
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
        label: fa ? `رقم ${ch}` : `Digit ${ch}`,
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
  locale: Locale = "en",
): { rows: StepRow[]; remaindersReversed: string; truncated: boolean } {
  const fa = locale === "fa";
  if (intValue === 0n) {
    return {
      rows: [
        {
          label: fa ? "مرحله ۱" : "Step 1",
          expression: `0 ÷ ${toBase} = 0`,
          result: fa ? "باقیمانده ۰" : "remainder 0",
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
        label: fa ? `مرحله ${step}` : `Step ${step}`,
        expression: `${current.toString()} ÷ ${toBase} = ${next.toString()}`,
        result: fa ? `باقیمانده ${remLabel}` : `remainder ${remLabel}`,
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
  locale: Locale = "en",
): { rows: StepRow[]; truncated: boolean } {
  const fa = locale === "fa";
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
        label: fa ? `مرحله ${step}` : `Step ${step}`,
        expression: `(${prevNum.toString()}/${den.toString()}) × ${toBase}`,
        result: fa
          ? `رقم ${digitLabel}، باقیمانده ${nextNum.toString()}/${den.toString()}`
          : `digit ${digitLabel}, remainder ${nextNum.toString()}/${den.toString()}`,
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
  locale: Locale = "en",
): StepSection[] {
  const fa = locale === "fa";
  const groupSize = targetBase === 8 ? 3 : 4;
  const targetName = getLocalizedBaseName(
    targetBase,
    getBaseName(targetBase),
    locale,
  );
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
        label: fa ? `دسته ${i / groupSize + 1}` : `Group ${i / groupSize + 1}`,
        expression: group,
        result: fa ? `${digit} (مقدار ${value})` : `${digit} (value ${value})`,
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
        ? fa
          ? `نمایش ${MAX_DISPLAY_STEPS} دسته اول.`
          : `Showing first ${MAX_DISPLAY_STEPS} groups.`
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
          label: fa
            ? `اعشار ${i / groupSize + 1}`
            : `Frac ${i / groupSize + 1}`,
          expression: group,
          result: fa
            ? `${digit} (مقدار ${value})`
            : `${digit} (value ${value})`,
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
  locale: Locale = "en",
): StepSection[] {
  const fa = locale === "fa";
  const groupSize = sourceBase === 8 ? 3 : 4;
  const sourceName = getLocalizedBaseName(
    sourceBase,
    getBaseName(sourceBase),
    locale,
  );
  const rows: StepRow[] = [];

  for (let i = 0; i < integerPart.length; i++) {
    const ch = integerPart[i];
    const val = DIGITS.indexOf(ch);
    const bits = val.toString(2).padStart(groupSize, "0");
    if (rows.length < MAX_DISPLAY_STEPS) {
      rows.push({
        label: fa ? `صحیح ${ch}` : `Int ${ch}`,
        expression: fa ? `${ch} (ده‌دهی ${val})` : `${ch} (decimal ${val})`,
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
        label: fa ? `اعشار ${ch}` : `Frac ${ch}`,
        expression: fa ? `${ch} (ده‌دهی ${val})` : `${ch} (decimal ${val})`,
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
          ? fa
            ? `نمایش ${MAX_DISPLAY_STEPS} رقم اول.`
            : `Showing first ${MAX_DISPLAY_STEPS} digits.`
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
    locale = "en",
  } = params;

  const fa = locale === "fa";
  const d = (val: string | number) => (fa ? toPersianDigits(val) : String(val));
  const fromName = getLocalizedBaseName(fromBase, getBaseName(fromBase), locale);
  const toName = getLocalizedBaseName(toBase, getBaseName(toBase), locale);
  const sections: StepSection[] = [];

  if (fromBase === toBase) {
    return {
      strategy: fa ? "تبدیل یکسان" : "Identity",
      summary: fa
        ? `مبنای مبدأ و مقصد هر دو ${fromName} (مبنای ${d(fromBase)}) هستند، بنابراین مقدار نرمال‌شده برابر با ${d(output)} باقی می‌ماند.`
        : `Source and destination are both ${fromName} (Base ${fromBase}), so the normalized value remains ${output}.`,
      sections: [
        {
          id: "same-base",
          title: fa ? "مبنای مبدأ و مقصد یکسان" : "Same source and destination base",
          description: fa
            ? `نیازی به تغییر مبنا نیست. صفرهای ابتدای بخش صحیح و صفرهای انتهای بخش اعشاری حذف می‌شوند تا ${d(output)} به دست آید.`
            : `No radix change is needed. Leading zeros in the integer part and trailing zeros in the fractional part are normalized to give ${output}.`,
          kind: "summary",
        },
      ],
    };
  }

  if (intValue === 0n && fractionPart.length === 0) {
    return {
      strategy: fa ? "صفر" : "Zero",
      summary: fa
        ? "صفر در تمام دستگاه‌های عددی موضعی نمایش یکسانی (۰) دارد."
        : "Zero has the same representation (0) in every positional numeral system.",
      sections: [
        {
          id: "zero",
          title: fa ? "مقدار صفر" : "Zero value",
          description: fa
            ? `مقدار ۰ در ${fromName} (مبنای ${d(fromBase)}) برابر با ۰ در ${toName} (مبنای ${d(toBase)}) است.`
            : `0 in ${fromName} (Base ${fromBase}) equals 0 in ${toName} (Base ${toBase}).`,
          kind: "summary",
        },
      ],
    };
  }

  const truncationNote = isTruncated
    ? fa
      ? `بخش اعشاری خروجی در ${d(maxFractionDigits)} رقم کوتاه شده است، زیرا مقدار آن متناوب است یا در این دقت پایان نمی‌یابد.`
      : `Output fractional part was truncated at ${maxFractionDigits} digits because it repeats or does not terminate within that precision.`
    : undefined;

  // Direct Binary <-> Octal / Hexadecimal grouping
  if (fromBase === 2 && (toBase === 8 || toBase === 16)) {
    const groupSize = toBase === 8 ? 3 : 4;
    const groupSections = buildBinaryToPowerOfTwoGrouping(
      integerPart,
      fractionPart,
      toBase,
      locale,
    );
    const localizedSections = fa
      ? groupSections.map((sec) => ({
          ...sec,
          title:
            sec.id === "binary-grouping-int"
              ? `دسته‌بندی بیت‌های صحیح در گروه‌های ${d(groupSize)} بیتی`
              : `دسته‌بندی بیت‌های اعشاری در گروه‌های ${d(groupSize)} بیتی`,
          description:
            sec.id === "binary-grouping-int"
              ? `بیت‌های بخش صحیح را از راست به چپ در دسته‌های ${d(groupSize)} بیتی جدا کنید (در صورت نیاز با ۰ در سمت چپ کامل کنید) و هر دسته را به رقم متناظر در ${toName} تبدیل کنید.`
              : `بیت‌های بخش اعشاری را از چپ به راست در دسته‌های ${d(groupSize)} بیتی جدا کنید (در صورت نیاز با ۰ در سمت راست کامل کنید).`,
        }))
      : groupSections;
    return {
      strategy: fa
        ? `دسته‌بندی بیتی دودویی به ${toName}`
        : `Binary to ${toName} bit grouping`,
      summary: fa
        ? `ارقام دودویی را در دسته‌های ${d(groupSize)} بیتی قرار دهید و هر دسته را مستقیماً به ${toName} نگاشت کنید.`
        : `Group binary digits into ${groupSize}-bit blocks and map each block directly to ${toName}.`,
      sections: [
        ...localizedSections,
        ...(isNegative || truncationNote
          ? [
              {
                id: "final-sign",
                title: fa ? "ساخت مقدار نهایی" : "Assemble final value",
                description: fa
                  ? `${isNegative ? "علامت منفی (-) را اعمال کنید تا " : "ارقام تبدیل‌شده را ترکیب کنید تا "}${d(output)} به دست آید.`
                  : `${isNegative ? "Re-apply the negative sign (-) to get " : "Combine the mapped digits to get "}${output}.`,
                kind: "summary" as const,
                note: truncationNote,
              },
            ]
          : []),
      ],
    };
  }

  if ((fromBase === 8 || fromBase === 16) && toBase === 2) {
    const groupSize = fromBase === 8 ? 3 : 4;
    const expSections = buildPowerOfTwoToBinaryExpansion(
      integerPart,
      fractionPart,
      fromBase,
      locale,
    );
    const localizedSections = fa
      ? expSections.map((sec) => ({
          ...sec,
          title: `بسط هر رقم ${fromName} به ${d(groupSize)} بیت`,
          description: `چون ${d(fromBase)} = ${d(2)}^${d(groupSize)} است، هر رقم ${fromName} دقیقاً معادل ${d(groupSize)} رقم دودویی است. صفرهای اضافی ابتدای بخش صحیح در نتیجه نهایی حذف می‌شوند.`,
        }))
      : expSections;
    return {
      strategy: fa
        ? `بسط ارقام ${fromName} به دودویی`
        : `${fromName} to Binary digit expansion`,
      summary: fa
        ? `هر رقم ${fromName} را با معادل ${d(groupSize)} بیتی دودویی آن جایگزین کنید.`
        : `Replace each ${fromName} digit with its ${groupSize}-bit binary equivalent.`,
      sections: [
        ...localizedSections,
        ...(isNegative || truncationNote
          ? [
              {
                id: "final-sign",
                title: fa ? "ساخت مقدار نهایی" : "Assemble final value",
                description: fa
                  ? `${isNegative ? "علامت منفی (-) را اعمال کنید تا " : "بیت‌های دودویی را ترکیب کنید تا "}${d(output)} به دست آید.`
                  : `${isNegative ? "Re-apply the negative sign (-) to get " : "Combine the binary bits to get "}${output}.`,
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
      locale,
    );
    sections.push({
      id: "positional-to-decimal",
      title: fa
        ? `بسط موضعی در مبنای ${d(fromBase)}`
        : `Positional expansion in Base ${fromBase}`,
      description: fa
        ? `هر رقم را در ${d(fromBase)} به توان جایگاه آن ضرب کنید (از توان ۰ پیش از ممیز و -۱، -۲ و... پس از ممیز) و سپس حاصل‌جمع را محاسبه کنید.`
        : `Multiply each digit by ${fromBase} raised to its position power (starting at 0 before the radix point, and -1, -2, ... after), then sum the terms.`,
      kind: "positional",
      rows: pos.rows,
      note:
        [
          pos.truncated
            ? fa
              ? `نمایش ${d(MAX_DISPLAY_STEPS)} رقم اول.`
              : `Showing first ${MAX_DISPLAY_STEPS} digits.`
            : null,
          truncationNote,
        ]
          .filter(Boolean)
          .join(" ") || undefined,
    });

    if (isNegative) {
      sections.push({
        id: "sign-note",
        title: fa ? "اعمال علامت" : "Apply sign",
        description: fa
          ? `علامت منفی را به مقدار به‌دست‌آمده اعمال کنید تا ${d(output)} حاصل شود.`
          : `Apply the negative sign to the magnitude to obtain ${output}.`,
        kind: "summary",
      });
    }

    return {
      strategy: fa
        ? `بسط موضعی (مبنای ${d(fromBase)} ← مبنای ۱۰)`
        : `Positional expansion (Base ${fromBase} → Base 10)`,
      summary: fa
        ? `هر رقم از ${d(normalizedInput.replace(/^-/, ""))} را در توان‌های ${d(fromBase)} ضرب کرده و جمع بزنید.`
        : `Sum each digit of ${normalizedInput.replace(/^-/, "")} multiplied by powers of ${fromBase}.`,
      sections,
    };
  }

  // From Decimal (Base 10) -> Base B
  if (fromBase === 10) {
    const div = buildDivisionRows(intValue, toBase, locale);
    sections.push({
      id: "repeated-division",
      title: fa
        ? `تقسیم متوالی بر ${d(toBase)} (بخش صحیح)`
        : `Repeated division by ${toBase} (integer part)`,
      description: fa
        ? `عدد صحیح ${d(intValue.toString())} را پیوسته بر ${d(toBase)} تقسیم کنید تا خارج‌قسمت به ۰ برسد. خواندن باقیمانده‌ها به ترتیب معکوس (از پایین به بالا) ارقام را از پرارزش‌ترین به کم‌ارزش‌ترین می‌دهد: ${d(outInt)}.`
        : `Divide the integer ${intValue.toString()} repeatedly by ${toBase} until the quotient reaches 0. Reading the remainders in reverse order (bottom to top) gives the digits from most significant to least significant: ${outInt}.`,
      kind: "division",
      rows: div.rows,
      note: div.truncated
        ? fa
          ? `نمایش ${d(MAX_DISPLAY_STEPS)} مرحله اول تقسیم.`
          : `Showing first ${MAX_DISPLAY_STEPS} division steps.`
        : undefined,
    });

    if (fractionPart.length > 0) {
      const mul = buildFractionMultiplicationRows(
        fractionPart,
        10,
        toBase,
        maxFractionDigits,
        locale,
      );
      sections.push({
        id: "repeated-multiplication",
        title: fa
          ? `ضرب متوالی در ${d(toBase)} (بخش اعشاری)`
          : `Repeated multiplication by ${toBase} (fractional part)`,
        description: fa
          ? `بخش اعشاری را پیوسته در ${d(toBase)} ضرب کنید. بخش صحیح هر حاصل‌ضرب به ترتیب رقم بعدی اعشار را می‌سازد${outFrac ? `: .${d(outFrac)}` : ""}.`
          : `Multiply the fractional part repeatedly by ${toBase}. The integer part of each product forms the next fractional digit in order${outFrac ? `: .${outFrac}` : ""}.`,
        kind: "multiplication",
        rows: mul.rows,
        note:
          [
            mul.truncated
              ? fa
                ? `نمایش ${d(MAX_DISPLAY_STEPS)} مرحله اول ضرب.`
                : `Showing first ${MAX_DISPLAY_STEPS} multiplication steps.`
              : null,
            truncationNote,
          ]
            .filter(Boolean)
            .join(" ") || undefined,
      });
    }

    return {
      strategy: fa
        ? `تقسیم${fractionPart.length > 0 ? " و ضرب" : ""} متوالی (مبنای ۱۰ ← مبنای ${d(toBase)})`
        : `Repeated division${fractionPart.length > 0 ? " & multiplication" : ""} (Base 10 → Base ${toBase})`,
      summary: fa
        ? `تبدیل ${d(intValue.toString())} به ${toName} با تقسیم متوالی بر ${d(toBase)} و خواندن معکوس باقیمانده‌ها.`
        : `Convert ${intValue.toString()} to ${toName} by repeated division by ${toBase} and reading remainders in reverse order.`,
      sections,
    };
  }

  // General Base A -> Base B via Decimal (Base 10)
  const pos = buildPositionalToDecimalRows(
    integerPart,
    fractionPart,
    fromBase,
    locale,
  );
  sections.push({
    id: "step-1-to-decimal",
    title: fa
      ? `گام ۱: تبدیل مبنای ${d(fromBase)} به ده‌دهی`
      : `Step 1: Convert Base ${fromBase} to Decimal`,
    description: fa
      ? `ارزش موضعی را در مبنای ${d(fromBase)} محاسبه کنید. بخش صحیح ${d(integerPart)} در ده‌دهی برابر با ${d(intValue.toString())} است.`
      : `Evaluate the positional value in Base ${fromBase}. The integer part ${integerPart} equals ${intValue.toString()} in Decimal.`,
    kind: "positional",
    rows: pos.rows,
    note: pos.truncated
      ? fa
        ? `نمایش ${d(MAX_DISPLAY_STEPS)} رقم اول.`
        : `Showing first ${MAX_DISPLAY_STEPS} digits.`
      : undefined,
  });

  const div = buildDivisionRows(intValue, toBase, locale);
  sections.push({
    id: "step-2-from-decimal-int",
    title: fa
      ? `گام ۲: تبدیل عدد ده‌دهی به مبنای ${d(toBase)}`
      : `Step 2: Convert Decimal integer to Base ${toBase}`,
    description: fa
      ? `عدد ${d(intValue.toString())} را پیوسته بر ${d(toBase)} تقسیم کنید و باقیمانده‌ها را به ترتیب معکوس بخوانید تا ${d(outInt)} به دست آید.`
      : `Repeatedly divide ${intValue.toString()} by ${toBase} and read the remainders in reverse order to get ${outInt}.`,
    kind: "division",
    rows: div.rows,
    note: div.truncated
      ? fa
        ? `نمایش ${d(MAX_DISPLAY_STEPS)} مرحله اول تقسیم.`
        : `Showing first ${MAX_DISPLAY_STEPS} division steps.`
      : undefined,
  });

  if (fractionPart.length > 0) {
    const mul = buildFractionMultiplicationRows(
      fractionPart,
      fromBase,
      toBase,
      maxFractionDigits,
      locale,
    );
    sections.push({
      id: "step-3-fraction",
      title: fa
        ? `گام ۳: تبدیل بخش اعشاری به مبنای ${d(toBase)}`
        : `Step 3: Convert fractional part to Base ${toBase}`,
      description: fa
        ? `مقدار کسری دقیق (${d(fractionPart)} در مبنای ${d(fromBase)}) را پیوسته در ${d(toBase)} ضرب کنید تا ارقام اعشاری به دست آیند${outFrac ? `: .${d(outFrac)}` : ""}.`
        : `Multiply the exact fractional value (${fractionPart} in Base ${fromBase}) repeatedly by ${toBase} to obtain the fractional digits${outFrac ? `: .${outFrac}` : ""}.`,
      kind: "multiplication",
      rows: mul.rows,
      note:
        [
          mul.truncated
            ? fa
              ? `نمایش ${d(MAX_DISPLAY_STEPS)} مرحله اول ضرب.`
              : `Showing first ${MAX_DISPLAY_STEPS} multiplication steps.`
            : null,
          truncationNote,
        ]
          .filter(Boolean)
          .join(" ") || undefined,
    });
  }

  return {
    strategy: fa
      ? `تبدیل دومرحله‌ای (مبنای ${d(fromBase)} ← مبنای ۱۰ ← مبنای ${d(toBase)})`
      : `Two-step conversion (Base ${fromBase} → Base 10 → Base ${toBase})`,
    summary: fa
      ? `ابتدا از ${fromName} به ده‌دهی و سپس از ده‌دهی به ${toName} تبدیل کنید.`
      : `Convert from ${fromName} to Decimal, then from Decimal to ${toName}.`,
    sections,
  };
}
