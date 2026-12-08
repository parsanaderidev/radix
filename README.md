# Radix

A minimal, fast, and precise open-source number base converter for students and developers.

---

## Concept

Radix is designed as a focused developer utility rather than a generic calculator. Every interaction—typing, validating, swapping bases, copying output, and inspecting step-by-step math—runs locally in the browser with zero backend dependencies.

The interface follows a neutral-first visual language: high-contrast typography, subtle hairline borders, light and dark themes, and bilingual support for English (LTR) and Persian (RTL).

## Features

- **Positional bases 2 through 36**: Convert between Binary (2), Octal (8), Decimal (10), Hexadecimal (16), and every integer base from 2 to 36 using the standard `0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ` alphabet.
- **Arbitrary-precision integers**: Integer conversions use native `BigInt`, avoiding IEEE-754 floating-point precision loss for large values.
- **Exact fractional arithmetic**: Fractional parts are converted using `BigInt` rational arithmetic with configurable precision (default: 20 fractional digits), trailing-zero normalization, and explicit truncation indicators for repeating fractions.
- **Instant validation**: Rejects invalid characters, malformed signs, and multiple radix points with clear, base-specific error messages. Accepts both ASCII (`0-9`) and Persian/Arabic-Indic (`۰-۹`, `٠-٩`) digits.
- **Step-by-step explanations**: Optional collapsible breakdown showing repeated division, repeated multiplication, positional expansion, or binary bit-grouping steps.
- **Value-preserving swap**: Swapping source and destination bases converts the active value in place without losing state.
- **Bilingual & accessible**: Full English (LTR) and Persian (RTL) localization, system-aware light/dark themes, keyboard-navigable base selector, and screen-reader-friendly live regions.

## Supported Bases

Radix supports standard positional integer bases **2–36**:

```text
0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ
```

Input is case-insensitive (`deadbeef` and `DEADBEEF` are equivalent); canonical output uses uppercase alphabetic digits.

## Architecture

```text
app/                  Next.js App Router pages, layout, metadata, and global styles
components/
  converter/          Interactive converter UI, custom base selector, copy button, step breakdown
  Header.tsx          Compact navigation bar with GitHub link, theme toggle, and language toggle
  Footer.tsx          Minimal footer attribution
lib/
  conversion/         Independent BigInt conversion engine, validation, and step generator
  i18n.ts             English and Persian dictionaries, base names, and numeral formatting
  config.ts           Site metadata, repository URL, and example conversions
types/                Shared TypeScript definitions
tests/                Vitest unit and integration tests for the conversion engine
```

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, Tailwind CSS 4, Lucide React
- **Language**: TypeScript (strict mode)
- **Runtime & Package Manager**: Bun
- **Testing**: Vitest
- **Linting**: ESLint

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (`>= 1.0`)

### Installation

```bash
git clone https://github.com/parsanaderidev/radix.git
cd radix
bun install
```

### Development

```bash
bun run dev
```

Open `http://localhost:3000` in your browser.

### Verification

```bash
bun run typecheck
bun run lint
bun run test
bun run build
```

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## License

MIT License. See [LICENSE](./LICENSE) for details.
