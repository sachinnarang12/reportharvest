# Contributing to ReportHarvest

Thank you for your interest in contributing to ReportHarvest!

## Development Setup

See [GETTING_STARTED.md](./GETTING_STARTED.md) for detailed setup instructions.

## Code Style

We use ESLint and Prettier for code formatting:

```bash
# Format code
pnpm format

# Lint code
pnpm lint
```

## Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: fix bug
docs: update documentation
style: code formatting
refactor: code refactoring
test: add tests
chore: maintenance tasks
```

## Testing

All changes must include tests:

```bash
# Run all tests
pnpm test

# Run tests with coverage
pnpm test -- --coverage
```

**Security-critical packages (crypto) require 100% test coverage.**

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes with tests
3. Ensure all tests pass
4. Update documentation if needed
5. Submit a pull request

## Security

For security vulnerabilities, please email security@reportharvest.com instead of opening a public issue.

## License

By contributing, you agree that your contributions will be licensed under the project's proprietary license.
