export const SITE_CONFIG = {
  name: "Radix",
  persianName: "رادیکس",
  title: "Radix — Number Base Converter",
  description:
    "A simple, fast, and precise number base converter for positional bases 2 through 36.",
  githubUrl:
    process.env.NEXT_PUBLIC_GITHUB_URL ?? "https://github.com/parsanaderidev/radix",
  author: {
    name: "Parsa Naderi",
    persianName: "پارسا نادری",
    url: "https://parsanaderi-dev.vercel.app",
    avatar: "/images/parsa-naderi.jpg",
  },
} as const;

export interface ExampleConversion {
  value: string;
  fromBase: number;
  toBase: number;
}

export const EXAMPLE_CONVERSIONS: ExampleConversion[] = [
  { value: "73", fromBase: 10, toBase: 2 },
  { value: "255", fromBase: 10, toBase: 16 },
  { value: "101101", fromBase: 2, toBase: 10 },
  { value: "DEADBEEF", fromBase: 16, toBase: 2 },
  { value: "10.625", fromBase: 10, toBase: 2 },
];
