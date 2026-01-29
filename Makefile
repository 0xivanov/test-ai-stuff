.PHONY: help build test fmt lint clean frontend-build frontend-install frontend-dev go-build go-test go-fmt go-lint verify

# Default target
help:
	@echo "Age of Empires Bridge - Monorepo Build Commands"
	@echo ""
	@echo "Available targets:"
	@echo "  make build          - Build all Go services"
	@echo "  make test           - Run all Go tests"
	@echo "  make fmt            - Format all Go code"
	@echo "  make lint           - Lint all Go code"
	@echo "  make clean          - Clean build artifacts"
	@echo "  make frontend-build - Build frontend application"
	@echo "  make frontend-install - Install frontend dependencies"
	@echo "  make frontend-dev   - Start frontend dev server"
	@echo "  make verify         - Run all verification checks"
	@echo "  make go-work-sync   - Sync Go workspace"

# Go workspace sync
go-work-sync:
	@echo "Syncing Go workspace..."
	@go work sync
	@echo "Go workspace synced successfully"

# Build all Go services
build: go-build
go-build:
	@echo "Building Go services..."
	@cd services/monitor && go build -o bin/monitor ./cmd/monitor
	@cd services/signer && go build -o bin/signer ./cmd/signer
	@cd services/submitter && go build -o bin/submitter ./cmd/submitter
	@cd services/history && go build -o bin/history ./cmd/history
	@echo "All services built successfully"

# Run all Go tests
test: go-test
go-test:
	@echo "Running Go tests..."
	@go test ./services/... ./pkg/... -v

# Format all Go code
fmt: go-fmt
go-fmt:
	@echo "Formatting Go code..."
	@go fmt ./services/... ./pkg/...
	@goimports -w ./services ./pkg

# Lint all Go code
lint: go-lint
go-lint:
	@echo "Linting Go code..."
	@golangci-lint run ./services/... ./pkg/...

# Clean build artifacts
clean:
	@echo "Cleaning build artifacts..."
	@rm -rf services/*/bin
	@rm -rf web/dist
	@rm -rf web/node_modules
	@echo "Clean complete"

# Frontend commands
frontend-install:
	@echo "Installing frontend dependencies..."
	@cd web && npm install

frontend-build:
	@echo "Building frontend..."
	@cd web && npm run build

frontend-dev:
	@echo "Starting frontend dev server..."
	@cd web && npm run dev

# Verification checks
verify: go-work-sync frontend-build verify-structure
	@echo "All verification checks passed!"

verify-structure:
	@echo "Verifying directory structure..."
	@test -d services/monitor || (echo "ERROR: services/monitor not found" && exit 1)
	@test -d services/signer || (echo "ERROR: services/signer not found" && exit 1)
	@test -d services/submitter || (echo "ERROR: services/submitter not found" && exit 1)
	@test -d services/history || (echo "ERROR: services/history not found" && exit 1)
	@echo "Directory structure verified"
