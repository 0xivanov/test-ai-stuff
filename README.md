# Age of Empires: Bridge to a Better World

A secure, efficient **Burn-and-Mint** token bridge connecting Ethereum and Solana networks, enabling seamless transfer of in-game resource tokens (Wood, Coal, Water, Gas) between chains.

## Project Overview

This monorepo contains the complete implementation of the Age of Empires token bridge, including:

- **Backend Services** (Go): Microservices for monitoring blockchain events, signing transactions, and managing bridge operations
- **Smart Contracts**: Solidity contracts for Ethereum and Rust/Anchor programs for Solana
- **Frontend Application** (React + TypeScript): User-facing bridge interface
- **Infrastructure**: Terraform definitions for AWS deployment

## Prerequisites

Before you begin, ensure you have the following installed:

- **Go 1.24** or later ([Download](https://go.dev/dl/))
- **Node.js** 18+ and npm ([Download](https://nodejs.org/))
- **Rust** and **Anchor Framework** 0.28.0+ (for Solana contracts)
  - [Rust Installation](https://www.rust-lang.org/tools/install)
  - [Anchor Installation](https://www.anchor-lang.com/docs/installation)
- **Docker** (optional, for local development)
- **Foundry** (for Ethereum contract development)
  - [Foundry Installation](https://book.getfoundry.sh/getting-started/installation)

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ai-aoe-monorepo
```

### 2. Initialize Go Workspace

The project uses Go workspaces for managing multiple modules:

```bash
go work sync
```

### 3. Build Go Services

Build all backend services:

```bash
make build
```

Or build individually:

```bash
cd services/monitor && go build ./cmd/monitor
cd services/signer && go build ./cmd/signer
cd services/submitter && go build ./cmd/submitter
cd services/history && go build ./cmd/history
```

### 4. Setup Frontend

Install dependencies and start the development server:

```bash
make frontend-install
make frontend-dev
```

Or manually:

```bash
cd web
npm install
npm run dev
```

### 5. Run Tests

Run all Go tests:

```bash
make test
```

### 6. Format and Lint

Format all Go code:

```bash
make fmt
```

Lint all Go code (requires `golangci-lint`):

```bash
make lint
```

## Directory Structure

```
ai-aoe-monorepo/
├── .github/
│   └── workflows/              # CI/CD pipelines
├── contracts/
│   ├── ethereum/               # Solidity projects (Hardhat/Foundry)
│   └── solana/                 # Rust/Anchor projects
├── infra/                      # Terraform/AWS definitions
├── services/                   # Go Backend Microservices
│   ├── monitor/                # Ethereum Monitor Service
│   ├── signer/                 # Transaction Signer Service
│   ├── submitter/              # Solana Submitter Service
│   └── history/                # History Service (API)
├── pkg/                        # Shared Go Libraries
│   ├── config/                 # Shared configuration logic
│   ├── storage/                # Database/PGX implementation
│   ├── ethereum/               # Shared ETH client logic
│   └── solana/                 # Shared SOL client logic
├── web/                        # React Frontend Application
├── go.work                     # Go Workspace file
├── Makefile                    # Global build/test commands
└── README.md                   # This file
```

## Available Make Commands

- `make help` - Show all available commands
- `make build` - Build all Go services
- `make test` - Run all Go tests
- `make fmt` - Format all Go code
- `make lint` - Lint all Go code
- `make clean` - Clean build artifacts
- `make frontend-install` - Install frontend dependencies
- `make frontend-build` - Build frontend application
- `make frontend-dev` - Start frontend dev server
- `make verify` - Run all verification checks
- `make go-work-sync` - Sync Go workspace

## Documentation

Comprehensive documentation is available in the `docs/` directory:

- **[Overview](docs/overview.md)** - Project overview and business case
- **[Software Design](docs/software-design.md)** - Technical architecture and design
- **[Infrastructure Architecture](docs/infra-architecture.md)** - AWS deployment architecture
- **[Go Backend Guidelines](docs/go-standard.md)** - Go coding standards and best practices
- **[User Stories](docs/user-stories.md)** - User requirements and flows
- **[Test Strategy](docs/test-strategy.md)** - Testing approach and standards

## Development Workflow

1. **Create a feature branch** from `main`
2. **Make your changes** following the coding standards in `docs/go-standard.md`
3. **Run tests and linters**: `make test && make lint`
4. **Format code**: `make fmt`
5. **Verify workspace**: `make verify`
6. **Commit changes** following conventional commit format
7. **Create a pull request**

## Contributing

Please read the coding standards and guidelines in the `docs/` directory before contributing. All code must:

- Follow Go best practices (see `docs/go-standard.md`)
- Include appropriate tests
- Pass all linters and formatters
- Include documentation for public APIs

## License

[License information to be added]

## Support

For questions or issues, please open a GitHub issue or contact the development team.
