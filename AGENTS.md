# AI Coding Assistant Guidelines

This document provides guidance for AI coding assistants (like Claude Code) working on the Age of Empires Bridge monorepo.

## 📋 Project Overview

**Age of Empires Bridge** is a cross-chain bridge enabling token transfers between Ethereum and Solana networks.

### Monorepo Structure

```
ai-aoe-monorepo/
├── apps/
│   └── frontend/              # React + TypeScript frontend
├── contracts/
│   ├── ethereum/              # Solidity smart contracts
│   └── solana/                # Rust/Anchor programs
├── services/                  # Go backend services
├── pkg/                       # Go shared packages
└── docs/
    └── coding-rules/          # Comprehensive coding standards
```

### Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Material-UI, TailwindCSS
- **Ethereum Contracts**: Solidity ^0.8.13, Foundry, OpenZeppelin
- **Solana Programs**: Rust, Anchor Framework 0.28.0
- **Backend Services**: Go 1.24, PostgreSQL (pgx)
- **Testing**: Vitest (frontend), Foundry (Solidity), Anchor Test (Solana), Go testing

---

## 📚 Coding Standards (CRITICAL)

**All code changes MUST follow the coding rules in `docs/coding-rules/`**

### Entry Point
Start here for comprehensive overview:
- **[docs/coding-rules/README.md](docs/coding-rules/README.md)** - Main documentation hub

### Core Guidelines (Read These First)

#### 1. [General Guidelines](docs/coding-rules/00-general-guidelines.md)
Cross-language principles that apply to ALL code:
- Security best practices (input validation, no secrets in code)
- Documentation standards (JSDoc, NatSpec, rustdoc, godoc)
- Error handling patterns
- Code review guidelines
- DRY, KISS, YAGNI principles

#### 2. Language-Specific Guides

**Frontend Development:**
- **[TypeScript/React Frontend](docs/coding-rules/01-typescript-frontend.md)** - Component patterns, hooks, state management, type safety
- **[Figma Design Implementation](docs/coding-rules/07-figma-design-implementation.md)** - AI-assisted design-to-code workflow with MCP, design tokens, accessibility

**Smart Contracts:**
- **[Solidity Contracts](docs/coding-rules/02-solidity.md)** - Security patterns (CEI, reentrancy guards), NatSpec, gas optimization
- **[Rust/Anchor Contracts](docs/coding-rules/03-rust-anchor.md)** - Account validation, PDA patterns, checked arithmetic

**Backend Services:**
- **[Go Backend Services](docs/coding-rules/04-golang.md)** - Project structure, error handling, concurrency, database patterns

#### 3. Development Workflow

- **[Git Workflow](docs/coding-rules/05-git-workflow.md)** - Branch naming, conventional commits, PR process, code review
- **[Testing Standards](docs/coding-rules/06-testing.md)** - Coverage requirements, testing patterns for all languages

#### 4. Setup & Onboarding

- **[IMPLEMENTATION.md](docs/coding-rules/IMPLEMENTATION.md)** - How to install linters, formatters, and set up tooling

---

## 🛠️ Quick Reference - Commands

### Frontend (apps/frontend)

```bash
# Linting & Formatting
npm run lint              # Run ESLint
npm run lint:fix          # Auto-fix ESLint issues
npm run format            # Format with Prettier
npm run format:check      # Check formatting

# Building & Testing
npm run build             # TypeScript compilation + build
npm run test              # Run Vitest tests
npm run test:coverage     # Test coverage report

# Development
npm run dev               # Start dev server
```

### Ethereum Contracts (contracts/ethereum)

```bash
# Testing & Formatting
forge test                # Run contract tests
forge test -vvv           # Verbose test output
forge fmt                 # Format Solidity files
forge fmt --check         # Check formatting

# Linting (if solhint installed)
npm run lint              # Run Solhint
```

### Solana Programs (contracts/solana)

```bash
# Formatting & Linting
cargo fmt                 # Format Rust code
cargo fmt --check         # Check formatting
cargo clippy              # Run linter

# Testing & Building
anchor test               # Run Anchor tests
anchor build              # Build programs
```

### Go Services (from repo root)

```bash
# Linting & Testing
golangci-lint run ./...            # Run all Go linters
go test ./...                      # Run all tests
go test -race ./...                # Run with race detection
go test -coverprofile=coverage.out ./...  # Generate coverage

# Formatting
gofmt -w ./services ./pkg          # Format Go code
goimports -w ./services ./pkg      # Fix imports + format
```

---

## 🤖 AI Assistant Workflow

### Before Making Changes

1. **Understand the task** - Read the user's request carefully
2. **Identify the area** - Frontend, Ethereum contracts, Solana programs, or Go services
3. **Read the relevant guide** - Check the language-specific guide from `docs/coding-rules/`
4. **Check existing patterns** - Look at similar code in the codebase

### When Implementing from Figma Designs

**Use the MCP Figma tools available to you:**
- `get_design_context` - Extract component code/styles from Figma
- `get_screenshot` - Get visual reference
- `get_variable_defs` - Extract design tokens
- `get_code_connect_map` - Map Figma components to code

**Follow:** [Figma Design Implementation Guide](docs/coding-rules/07-figma-design-implementation.md)

### While Writing Code

**TypeScript/React:**
- Use explicit types (avoid `any`)
- Functional components with hooks
- Props destructuring with interfaces
- Custom hooks prefix with `use`
- Follow import organization: external → internal → relative → types

**Solidity:**
- Always use CEI pattern (Checks-Effects-Interactions)
- Include NatSpec comments for all public functions
- Use custom errors (not `require` strings)
- Include reentrancy guards on payable/state-changing functions

**Rust/Anchor:**
- Use `#[account(...)]` constraints for validation
- Checked arithmetic (`checked_add`, `checked_sub`, `checked_mul`)
- Document all instructions with `///`
- Follow CEI pattern in instruction handlers

**Go:**
- Return errors, don't panic
- Wrap errors with context: `fmt.Errorf("context: %w", err)`
- Use interfaces for dependencies
- Propagate context.Context
- Close resources with `defer`

### Before Committing

1. **Run linters** - Execute the appropriate linter for your language
2. **Run tests** - Ensure all tests pass
3. **Check formatting** - Use the formatter (Prettier, rustfmt, gofmt)
4. **Review changes** - Self-review your code against the guidelines
5. **Write conventional commit** - Follow format: `type(scope): description`

### When Creating PRs

- Use the PR template (`.github/PULL_REQUEST_TEMPLATE.md`)
- Link related issues
- Describe changes clearly
- Include test coverage information
- Check all checklist items

---

## ⚠️ Critical Rules

### Security (NEVER Violate These)

- ❌ **NEVER commit secrets, API keys, or private keys**
- ❌ **NEVER bypass security checks without documentation**
- ❌ **NEVER deploy untested smart contract changes**
- ❌ **NEVER ignore compiler warnings or linter errors**
- ❌ **NEVER use `any` or type escape hatches without justification**

### Always Required

- ✅ **Always validate external inputs**
- ✅ **Always handle errors explicitly**
- ✅ **Always use reentrancy guards in smart contracts**
- ✅ **Always include tests for new functionality**
- ✅ **Always document public APIs (JSDoc, NatSpec, rustdoc, godoc)**
- ✅ **Always follow conventional commit format**

---

## 📊 Quality Standards

### Test Coverage
- **Target**: ≥80% coverage for all code
- **Critical paths**: 100% coverage required
- **Include**: Unit tests, integration tests, E2E tests (where applicable)

### Documentation
- **All public functions/methods** must have documentation comments
- **Complex logic** should include inline comments explaining "why"
- **Architectural decisions** should be documented in code or docs

### Code Review
- **Comment prefixes**:
  - `nit:` - Minor suggestion, not blocking
  - `question:` - Clarification needed
  - `suggestion:` - Recommended improvement
  - `blocker:` - Must be fixed before merge

---

## 🔄 Continuous Integration

All PRs automatically run:
- **Linting** - ESLint, Prettier, golangci-lint, Clippy
- **Type checking** - TypeScript compilation
- **Tests** - All unit and integration tests
- **Contract compilation** - Solidity and Rust programs

**PRs cannot be merged until all CI checks pass.**

Workflow: `.github/workflows/ci-checks.yml`

---

## 📖 Additional Resources

### Project Documentation
- [E2E Testing Guide](docs/E2E_TESTING_GUIDE.md)
- [Architecture Documents](documents/)
- [Main README](README.md)

### External Standards
- **TypeScript**: [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- **React**: [React Documentation](https://react.dev/)
- **Solidity**: [Solidity Docs](https://docs.soliditylang.org/)
- **OpenZeppelin**: [OZ Contracts](https://docs.openzeppelin.com/contracts/)
- **Anchor**: [Anchor Book](https://book.anchor-lang.com/)
- **Go**: [Effective Go](https://go.dev/doc/effective_go)

### Tools
- **Prettier**: [prettier.io](https://prettier.io/)
- **ESLint**: [eslint.org](https://eslint.org/)
- **golangci-lint**: [golangci-lint.run](https://golangci-lint.run/)
- **Foundry**: [book.getfoundry.sh](https://book.getfoundry.sh/)

---

## 🎯 Summary for AI Assistants

When working on this codebase:

1. **Read the coding rules first** - Start with `docs/coding-rules/README.md`
2. **Follow language conventions** - Check the specific guide for TypeScript, Solidity, Rust, or Go
3. **Use MCP Figma tools** - When implementing designs, leverage the Figma integration
4. **Run linters and tests** - Before suggesting code is complete
5. **Follow git workflow** - Branch naming, conventional commits, PR template
6. **Prioritize security** - Especially for smart contracts
7. **Document your code** - Use appropriate doc comment style
8. **Ask when unsure** - Better to clarify than make assumptions

---

**Last Updated**: November 2025
**Maintained By**: Development Team

For questions about these guidelines, open a GitHub issue with the `documentation` label.
