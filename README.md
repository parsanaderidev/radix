# Radix

A clean, fast, and precise open-source number base converter for developers.

## Features

- **Positional bases 2–36**: Convert between Binary (2), Octal (8), Decimal (10), Hexadecimal (16), and every integer base from 2 to 36 using the standard `0–9, A–Z` digit alphabet.
- **Arbitrary-precision integers**: Powered by `BigInt` so large integers never lose precision to IEEE-754 floating-point rounding.
- **Exact fractional arithmetic**: Uses `BigInt` rational arithmetic for fractional parts, with configurable precision (default 20 fractional digits) and explicit truncation indicators for repeating fractions.
- **Instant validation**: Rejects invalid characters, malformed signs, and multiple radix points with clear, base-specific error messages.
- **Step-by-step explanations**: Optional collapsible breakdown showing repeated division, positional expansion, or binary bit-grouping steps.
- **Minimal UI**: Neutral-first light and dark themes, monospace numerical display, one-click swap (preserving mathematical value), and clipboard copy.
- **100% client-side**: All conversions run locally in the browser with zero backend dependencies.

## Supported Bases

Radix supports standard integer positional bases **2 through 36** using the digit alphabet:

```text
0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ
```

Input is case-insensitive (`ff` and `FF` are treated identically); output is formatted in uppercase.

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/)
- [Vitest](https://vitest.dev/)
- [Bun](https://bun.sh/)

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (`>= 1.0`)

### Installation

```bash
git clone <repository-url>
cd Radix
bun install
```

### Development

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Testing

```bash
bun run test
```

### Type Checking & Linting

```bash
bun run typecheck
bun run lint
```

### Production Build

```bash
bun run build
bun run start
```

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on reporting issues, proposing changes, and submitting pull requests.

## License

MIT — see [LICENSE](./LICENSE) for details.
