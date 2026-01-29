# STORY-000: Initialize Monorepo Structure

**Priority:** Critical (Blocker)
**Type:** Technical Enabler

## 1. User Story / Description

**As a** Lead Developer,
**I want to** initialize a robust monorepo structure,
**So that** the frontend, backend services, smart contracts, and infrastructure code can co-exist with shared standards, tooling, and version control.

## 2. Implementation Blueprint

### A. Repository Hierarchy

Based on the **Go Backend Services Guidelines** and the **Software Design Document**, I propose the following directory tree. This structure strictly separates concerns while allowing for shared Go packages.

```text
ai-aoe-monorepo/
├── .github/
│   └── workflows/              # CI/CD pipelines
├── contracts/                  # Smart Contracts container
│   ├── ethereum/               # Solidity projects (Hardhat/Foundry)
│   └── solana/                 # Rust/Anchor projects
├── infra/                      # Terraform/AWS definitions
├── services/                   # Go Backend Microservices
│   ├── monitor/                # Ethereum Monitor Service
│   │   ├── cmd/monitor/
│   │   └── internal/
│   ├── signer/                 # Transaction Signer Service
│   │   ├── cmd/signer/
│   │   └── internal/
│   ├── submitter/              # Solana Submitter Service
│   │   ├── cmd/submitter/
│   │   └── internal/
│   └── history/                # History Service (API)
│       ├── cmd/history/
│       └── internal/
├── pkg/                        # Shared Go Libraries
│   ├── config/                 # Shared configuration logic
│   ├── storage/                # Database/PGX implementation
│   ├── ethereum/               # Shared ETH client logic
│   └── solana/                 # Shared SOL client logic
├── web/                        # React Frontend Application
├── go.work                     # Go Workspace file for local development
├── go.mod                      # Root go.mod (optional, but recommended for tooling)
├── Makefile                    # Global build/test commands
└── README.md

```

### B. Configuration & Tooling

1. **Go Workspace (`go.work`):**
* We will use Go Workspaces to allow comfortable development across the multiple modules in `services/` and `pkg/`.
* **Action:** Initialize `go.work` at the root including `./services/*` and `./pkg/*`.


2. **Go Module Initialization:**
* **Go Version:** Strictly set to `1.24`.
* **Root Module Path:** `github.com/yourorg/ai-aoe-monorepo`.
* Each service (e.g., `services/monitor`) and the shared `pkg` will have its own `go.mod`.


3. **Frontend Initialization:**
* **Framework:** Initialize `web/` using **Vite** with React and TypeScript, as implied by the modern stack requirements in the Architecture document.


4. **Linting & Standards:**
* Create a root `.golangci.yml` to enforce the error handling and naming conventions defined in the guidelines (e.g., ensuring `fmt.Errorf` with `%w` is used).



### C. Documentation Updates

* **`README.md`:** Create a root README containing:
* Project Overview.
* Prerequisites (Go 1.24, Node.js, Rust/Anchor, Docker).
* "Quick Start" guide using the Makefile.



### D. Interfaces & "Seams"

* **Go Interfaces:** While we aren't writing logic yet, we will establish the `pkg/` directory immediately. This is crucial because the `services/` will depend on interfaces defined in their own `internal` packages that are satisfied by struct implementations in `pkg/`.

## 3. Test Cases

Since this is a structural setup, the tests are verification checks:

1. **TC-001: Go Workspace Verification**
* *Action:* Run `go work sync` in the root.
* *Expected Result:* No errors; all sub-modules in `services/` and `pkg/` are recognized.


2. **TC-002: Frontend Build**
* *Action:* Navigate to `web/` and run `npm install && npm run build`.
* *Expected Result:* The default React app builds without errors.


3. **TC-003: Directory Structure Compliance**
* *Action:* Verify existence of `services/monitor`, `services/signer`, `services/submitter`, `services/history`.
* *Expected Result:* All critical service directories exist as per the Software Design Document.