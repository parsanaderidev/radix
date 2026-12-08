import { describe, expect, it } from "vitest";
import {
  DIGITS,
  convertBase,
  getBaseDigits,
  getBaseName,
  isValidBase,
  validateNumber,
} from "@/lib/conversion";

describe("base metadata helpers", () => {
  it("validates supported base range 2–36", () => {
    expect(isValidBase(2)).toBe(true);
    expect(isValidBase(10)).toBe(true);
    expect(isValidBase(36)).toBe(true);
    expect(isValidBase(1)).toBe(false);
    expect(isValidBase(37)).toBe(false);
    expect(isValidBase(10.5)).toBe(false);
    expect(isValidBase(Number.NaN)).toBe(false);
  });

  it("returns base names and digit alphabets", () => {
    expect(getBaseName(2)).toBe("Binary");
    expect(getBaseName(3)).toBe("Ternary");
    expect(getBaseName(8)).toBe("Octal");
    expect(getBaseName(10)).toBe("Decimal");
    expect(getBaseName(16)).toBe("Hexadecimal");
    expect(getBaseName(25)).toBe("Base 25");

    expect(getBaseDigits(2)).toBe("01");
    expect(getBaseDigits(8)).toBe("01234567");
    expect(getBaseDigits(16)).toBe("0123456789ABCDEF");
    expect(getBaseDigits(36)).toBe(DIGITS);
  });

  it("throws on invalid base in metadata helpers", () => {
    expect(() => getBaseName(1)).toThrow(RangeError);
    expect(() => getBaseDigits(37)).toThrow(RangeError);
  });
});

describe("validateNumber", () => {
  it("handles empty and whitespace-only input", () => {
    expect(validateNumber("", 10)).toEqual({ isValid: false, isEmpty: true });
    expect(validateNumber("   ", 16)).toEqual({ isValid: false, isEmpty: true });
  });

  it("accepts lowercase and uppercase alphabetic digits and normalizes them", () => {
    const res = validateNumber("  deadbeef ", 16);
    expect(res.isValid).toBe(true);
    expect(res.normalized).toBe("DEADBEEF");
  });

  it("normalizes leading zeros and trailing fractional zeros", () => {
    expect(validateNumber("00073", 10)).toMatchObject({
      isValid: true,
      normalized: "73",
      integerPart: "73",
      fractionPart: "",
    });
    expect(validateNumber("00.500", 10)).toMatchObject({
      isValid: true,
      normalized: "0.5",
      integerPart: "0",
      fractionPart: "5",
    });
    expect(validateNumber(".5", 10)).toMatchObject({
      isValid: true,
      normalized: "0.5",
      integerPart: "0",
      fractionPart: "5",
    });
  });

  it("rejects invalid characters and malformed inputs", () => {
    expect(validateNumber("89", 8)).toMatchObject({
      isValid: false,
      isEmpty: false,
    });
    expect(validateNumber("102", 2).error).toContain('Invalid character "2"');
    expect(validateNumber("1.2.3", 10).error).toContain("at most one radix point");
    expect(validateNumber("5.", 10).error).toContain("after the radix point");
    expect(validateNumber("-", 10).error).toContain("after the sign");
    expect(validateNumber("12$3", 16).error).toContain('Invalid character "$"');
  });
});

describe("convertBase — core conversions", () => {
  it("converts decimal to binary (including default example 73)", () => {
    expect(convertBase("73", 10, 2)).toMatchObject({
      ok: true,
      output: "1001001",
      isTruncated: false,
    });
    expect(convertBase("255", 10, 2).output).toBe("11111111");
    expect(convertBase("1024", 10, 2).output).toBe("10000000000");
  });

  it("converts binary to decimal", () => {
    expect(convertBase("1001001", 2, 10).output).toBe("73");
    expect(convertBase("11111111", 2, 10).output).toBe("255");
  });

  it("converts between octal and binary", () => {
    expect(convertBase("755", 8, 2).output).toBe("111101101");
    expect(convertBase("111101101", 2, 8).output).toBe("755");
  });

  it("converts between hexadecimal and binary", () => {
    expect(convertBase("deadbeef", 16, 2).output).toBe(
      "11011110101011011011111011101111",
    );
    expect(convertBase("11011110101011011011111011101111", 2, 16).output).toBe(
      "DEADBEEF",
    );
  });

  it("converts between Base 2 and Base 36", () => {
    const bin = "10101101110011101111"; // 711919
    const to36 = convertBase(bin, 2, 36);
    expect(to36.ok).toBe(true);
    expect(to36.output).toBe("F9BJ");
    expect(convertBase(to36.output, 36, 2).output).toBe(bin);

    expect(convertBase("ZZZZ", 36, 10).output).toBe("1679615");
    expect(convertBase("1679615", 10, 36).output).toBe("ZZZZ");
  });

  it("handles zero and negative zero", () => {
    expect(convertBase("0", 10, 2)).toMatchObject({
      ok: true,
      output: "0",
      isNegative: false,
    });
    expect(convertBase("-0", 10, 16)).toMatchObject({
      ok: true,
      output: "0",
      isNegative: false,
    });
    expect(convertBase("0.000", 8, 2)).toMatchObject({
      ok: true,
      output: "0",
      isNegative: false,
    });
  });

  it("handles negative integers and negative fractions", () => {
    expect(convertBase("-42", 10, 2)).toMatchObject({
      ok: true,
      output: "-101010",
      isNegative: true,
    });
    expect(convertBase("-FF.8", 16, 10)).toMatchObject({
      ok: true,
      output: "-255.5",
      isNegative: true,
    });
  });

  it("handles leading zeros", () => {
    expect(convertBase("0000101", 2, 10).output).toBe("5");
    expect(convertBase("000FF", 16, 10).output).toBe("255");
  });

  it("handles large integers beyond Number.MAX_SAFE_INTEGER without precision loss", () => {
    // 2^100 = 1267650600228229401496703205376
    const twoPow100Dec = "1267650600228229401496703205376";
    const twoPow100Bin = "1" + "0".repeat(100);
    const twoPow100Hex = "1" + "0".repeat(25);

    expect(convertBase(twoPow100Dec, 10, 2).output).toBe(twoPow100Bin);
    expect(convertBase(twoPow100Bin, 2, 10).output).toBe(twoPow100Dec);
    expect(convertBase(twoPow100Hex, 16, 10).output).toBe(twoPow100Dec);

    // 2^100 - 1
    const max100Dec = "1267650600228229401496703205375";
    expect(convertBase(max100Dec, 10, 16).output).toBe("F".repeat(25));
  });

  it("converts exact fractional numbers", () => {
    expect(convertBase("0.5", 10, 2)).toMatchObject({
      ok: true,
      output: "0.1",
      isTruncated: false,
    });
    expect(convertBase("10.625", 10, 2)).toMatchObject({
      ok: true,
      output: "1010.101",
      isTruncated: false,
    });
    expect(convertBase("1010.101", 2, 10)).toMatchObject({
      ok: true,
      output: "10.625",
      isTruncated: false,
    });
    expect(convertBase("A.8", 16, 10)).toMatchObject({
      ok: true,
      output: "10.5",
      isTruncated: false,
    });
  });

  it("handles repeating fractions and documents truncation", () => {
    // 0.1 in base 10 = 0.00011001100110011001... in base 2
    const res = convertBase("0.1", 10, 2, { maxFractionDigits: 20 });
    expect(res.ok).toBe(true);
    expect(res.isTruncated).toBe(true);
    expect(res.output).toBe("0.00011001100110011001");

    // 0.1 in base 3 = 1/3 -> 0.33333333... in base 10
    const third = convertBase("0.1", 3, 10, { maxFractionDigits: 8 });
    expect(third.ok).toBe(true);
    expect(third.isTruncated).toBe(true);
    expect(third.output).toBe("0.33333333");
  });

  it("handles same-base conversion with normalization", () => {
    expect(convertBase("00ff.800", 16, 16)).toMatchObject({
      ok: true,
      output: "FF.8",
      isTruncated: false,
    });
  });

  it("returns errors for invalid bases and invalid inputs", () => {
    expect(convertBase("10", 1, 10).ok).toBe(false);
    expect(convertBase("10", 10, 37).ok).toBe(false);
    expect(convertBase("10", 10, 2, { maxFractionDigits: -1 }).ok).toBe(false);
    expect(convertBase("XYZ", 16, 10).ok).toBe(false);
  });

  it("preserves exact value in round-trip conversions across all bases 2–36", () => {
    const sample = "9876543210123456789";
    for (let base = 2; base <= 36; base++) {
      const encoded = convertBase(sample, 10, base);
      expect(encoded.ok).toBe(true);
      const decoded = convertBase(encoded.output, base, 10);
      expect(decoded.ok).toBe(true);
      expect(decoded.output).toBe(sample);
    }
  });
});

describe("convertBase — step-by-step explanations", () => {
  it("generates repeated division steps for decimal to binary", () => {
    const res = convertBase("73", 10, 2, { includeSteps: true });
    expect(res.explanation).toBeDefined();
    expect(res.explanation?.strategy).toContain("Repeated division");
    expect(res.explanation?.sections[0].kind).toBe("division");
    expect(res.explanation?.sections[0].rows?.length).toBe(7);
  });

  it("generates positional expansion steps for binary to decimal", () => {
    const res = convertBase("1001001", 2, 10, { includeSteps: true });
    expect(res.explanation).toBeDefined();
    expect(res.explanation?.strategy).toContain("Positional expansion");
    expect(res.explanation?.sections[0].kind).toBe("positional");
  });

  it("generates bit grouping steps for binary to octal and hexadecimal", () => {
    const oct = convertBase("111101101", 2, 8, { includeSteps: true });
    expect(oct.explanation?.strategy).toContain("bit grouping");
    expect(oct.explanation?.sections[0].rows?.length).toBe(3);

    const hex = convertBase("11011110", 2, 16, { includeSteps: true });
    expect(hex.explanation?.strategy).toContain("bit grouping");
    expect(hex.explanation?.sections[0].rows?.length).toBe(2);
  });

  it("generates expansion steps for octal/hex to binary", () => {
    const res = convertBase("AF", 16, 2, { includeSteps: true });
    expect(res.explanation?.strategy).toContain("digit expansion");
    expect(res.explanation?.sections[0].rows).toEqual([
      { label: "Int A", expression: "A (decimal 10)", result: "1010" },
      { label: "Int F", expression: "F (decimal 15)", result: "1111" },
    ]);
  });

  it("generates two-step explanation for arbitrary base-to-base conversions", () => {
    const res = convertBase("2F", 16, 8, { includeSteps: true });
    expect(res.output).toBe("57");
    expect(res.explanation?.strategy).toContain("Two-step");
    expect(res.explanation?.sections.length).toBe(2);
  });

  it("supports Persian (fa) locale for validation errors and step explanations", () => {
    const errRes = convertBase("89", 8, 10, { locale: "fa" });
    expect(errRes.ok).toBe(false);
    expect(errRes.error).toContain("کاراکتر نامعتبر");

    const okRes = convertBase("۷۳", 10, 2, {
      includeSteps: true,
      locale: "fa",
    });
    expect(okRes.ok).toBe(true);
    expect(okRes.output).toBe("1001001");
    expect(okRes.explanation?.strategy).toContain("تقسیم");
  });
});
