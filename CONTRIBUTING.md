# Contributing to typeorm-flexi-query

Thank you for your interest in contributing to typeorm-flexi-query! This document provides guidelines and instructions for contributing.

## Development Setup

1. **Fork and clone the repository**

   ```bash
   git clone https://github.com/your-username/typeorm-flexi-query.git
   cd typeorm-flexi-query
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Build the project**

   ```bash
   npm run build
   ```

4. **Run tests**

   ```bash
   npm test
   ```

## Development Workflow

### Making Changes

1. Create a new branch for your feature or fix:

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes in the `src/` directory

3. Add or update tests in `src/**/__tests__/` directories

4. Ensure all tests pass:

   ```bash
   npm test
   ```

5. Build to verify TypeScript compiles without errors:

   ```bash
   npm run build
   ```

### Code Style

- Use TypeScript for all new code
- Follow the existing code style and patterns
- Add JSDoc comments for public APIs
- Use meaningful variable and function names

### Testing

- Write tests for all new features
- Update existing tests when modifying behavior
- Aim for high test coverage
- Run the full test suite before submitting

```bash
npm run test:coverage
```

## Submitting Changes

### Pull Request Process

1. Ensure your code builds and all tests pass
2. Update documentation if needed
3. Create a Pull Request with a clear description of:
   - What changes were made
   - Why the changes were made
   - Any breaking changes
4. Link any related issues

### Commit Messages

Use clear, descriptive commit messages:

- `feat: add new filter rule for date ranges`
- `fix: handle null values in sorting`
- `docs: update README with new examples`
- `test: add tests for JSON filtering`
- `refactor: improve type definitions`

## Reporting Issues

When reporting issues, please include:

1. A clear description of the problem
2. Steps to reproduce
3. Expected behavior
4. Actual behavior
5. Version of the package
6. Node.js and TypeORM versions

## Questions?

Feel free to open an issue for any questions about contributing.

Thank you for contributing!
