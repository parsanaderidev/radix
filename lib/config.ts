export const SITE_CONFIG = {
  name: "Radix",
  title: "Radix — Number Base Converter",
  description:
    "A simple, fast, and precise number base converter for positional bases 2 through 36.",
  githubUrl:
    process.env.NEXT_PUBLIC_GITHUB_URL ?? "https://github.com/your-org/radix",
} as const;

export interface ExampleConversion {
  label: string;
  value: string;
  fromBase: number;
  toBase: number;
}

export const EXAMPLE_CONVERSIONS: ExampleConversion[] = [
  { label: "73 (10 → 2)", value: "73", fromBase: 10, toBase: 2 },
  { label: "255 (10 → 16)", value: "255", fromBase: 10, toBase: 16 },
  { label: "101101 (2 → 10)", value: "101101", fromBase: 2, toBase: 10 },
  { label: "DEADBEEF (16 → 2)", value: "DEADBEEF", fromBase: 16, toBase: 2 },
  { label: "10.625 (10 → 2)", value: "10.625", fromBase: 10, toBase: 2 },
];
