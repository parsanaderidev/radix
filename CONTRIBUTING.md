# Contributing to Radix

Thank you for your interest in contributing to Radix!

## Guidelines

- Keep the scope focused: Radix is a minimal, fast, client-side number base converter.
- Keep conversion logic (`lib/conversion/`) completely independent from React and UI components.
- Ensure all changes pass type checking, linting, unit tests, and the production build before opening a pull request:

```bash
bun run typecheck
bun run lint
bun run test
bun run build
```

## Adding Tests

Add unit tests for any new conversion edge cases or bug fixes in `tests/conversion.test.ts` using known mathematical results.
