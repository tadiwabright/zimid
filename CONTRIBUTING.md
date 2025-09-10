# Contributing to Zimbabwe eID Portal

Thank you for considering contributing to the Zimbabwe eID Portal! This document outlines the guidelines for contributing to this project.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Git

### Setup Development Environment

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/eid-portal.git`
3. Install dependencies: `npm install`
4. Copy environment variables: `cp .env.example .env.local`
5. Setup database: `npm run db:setup`
6. Run development server: `npm run dev`

## 📋 Development Workflow

### Branch Naming Convention

- **Feature branches**: `feature/description-of-feature`
- **Bug fixes**: `bugfix/description-of-bug`
- **Hotfixes**: `hotfix/critical-issue`
- **Chores**: `chore/maintenance-task`

### Commit Message Convention

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

#### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation only changes
- **style**: Changes that don't affect meaning (white-space, formatting)
- **refactor**: Code change that neither fixes bug nor adds feature
- **perf**: Performance improvements
- **test**: Adding missing tests or correcting existing tests
- **chore**: Changes to build process or auxiliary tools

#### Examples

```bash
feat(auth): add two-factor authentication
fix(payment): resolve EcoCash integration timeout
docs(api): update authentication endpoints
test(services): add unit tests for application service
```

## 🔍 Code Quality Standards

### Code Style

- Use TypeScript for all new code
- Follow ESLint and Prettier configurations
- Maintain consistent naming conventions
- Write self-documenting code with clear variable names

### Testing Requirements

- Write unit tests for all new services
- Maintain minimum 70% test coverage
- Include integration tests for API endpoints
- Test both success and error scenarios

### Documentation

- Add JSDoc comments for public functions
- Update README.md for new features
- Include inline comments for complex logic
- Update API documentation when needed

## 🧪 Testing Guidelines

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run CI tests
npm run test:ci
```

### Writing Tests

- Place tests in `__tests__/` directory or alongside source files with `.test.ts` suffix
- Use descriptive test names that explain the scenario
- Follow AAA pattern: Arrange, Act, Assert
- Mock external dependencies appropriately

## 📝 Pull Request Process

### Before Submitting

1. Ensure all tests pass: `npm test`
2. Run linting: `npm run lint`
3. Check formatting: `npm run format:check`
4. Run type checking: `npm run type-check`
5. Update documentation if needed

### PR Requirements

- **Clear Title**: Descriptive title following conventional commits
- **Description**: Explain what changes were made and why
- **Screenshots**: Include screenshots for UI changes
- **Breaking Changes**: Document any breaking changes
- **Testing**: Describe how changes were tested

### PR Template

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## How Has This Been Tested?

Describe testing approach and scenarios covered

## Screenshots (if applicable)

Include screenshots for UI changes

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Code is commented where necessary
- [ ] Documentation updated
- [ ] Tests added/updated
- [ ] All tests pass
```

## 🐛 Bug Reports

### Before Reporting

1. Search existing issues
2. Check if it's already fixed in develop branch
3. Gather reproduction steps

### Bug Report Template

```markdown
## Bug Description

Clear description of the bug

## Steps to Reproduce

1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

## Expected Behavior

What should happen

## Actual Behavior

What actually happens

## Screenshots

If applicable, add screenshots

## Environment

- OS: [e.g. Windows 10]
- Browser: [e.g. Chrome, Safari]
- Version: [e.g. 22]

## Additional Context

Any other context about the problem
```

## ✨ Feature Requests

### Feature Request Template

```markdown
## Feature Description

Clear description of the feature

## Problem Statement

What problem does this solve?

## Proposed Solution

Detailed description of proposed solution

## Alternatives Considered

Other solutions you considered

## Additional Context

Screenshots, mockups, or examples
```

## 🛡️ Security Guidelines

### Security Best Practices

- Never commit sensitive data (API keys, passwords)
- Validate all user inputs
- Use parameterized queries for database operations
- Implement proper authentication and authorization
- Follow OWASP security guidelines

### Reporting Security Issues

Please report security issues privately to security@eid-portal.gov.zw

## 📚 Resources

### Documentation

- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Jest Testing Framework](https://jestjs.io/docs/getting-started)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)

### Internal Resources

- [API Documentation](./docs/API.md)
- [Database Schema](./docs/DATABASE.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## 🎯 Code Review Process

### What We Look For

- **Functionality**: Does the code work as intended?
- **Design**: Is the code well-designed and appropriate?
- **Complexity**: Is the code more complex than needed?
- **Tests**: Does the code have appropriate tests?
- **Naming**: Are variables, functions, and classes well-named?
- **Comments**: Are comments clear and useful?
- **Documentation**: Is relevant documentation updated?

### Review Checklist

- [ ] Code compiles without warnings
- [ ] All tests pass
- [ ] Code follows project conventions
- [ ] Security best practices followed
- [ ] Performance considerations addressed
- [ ] Accessibility requirements met
- [ ] Browser compatibility maintained

## 🤝 Community Guidelines

### Be Respectful

- Use welcoming and inclusive language
- Be respectful of differing viewpoints and experiences
- Gracefully accept constructive criticism
- Focus on what is best for the community

### Be Collaborative

- Help others learn and grow
- Share knowledge and expertise
- Provide constructive feedback
- Be patient with newcomers

## 📞 Getting Help

### Channels

- **GitHub Issues**: Technical questions and bug reports
- **Discussions**: General questions and community discussions
- **Email**: security@eid-portal.gov.zw for security issues

### Response Times

- **Bug Reports**: Within 48 hours
- **Feature Requests**: Within 1 week
- **Security Issues**: Within 24 hours

Thank you for contributing to the Zimbabwe eID Portal! Your contributions help make digital identity services better for all Zimbabweans.
