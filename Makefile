# PMQLDT-FE — Makefile shortcuts
# Chạy `make` hoặc `make help` để xem danh sách lệnh.

SHELL := /bin/bash
NPM := npm

.DEFAULT_GOAL := help

.PHONY: help setup env install gen-types dev build preview start typecheck lint format format-check test check clean doctor

help: ## Hiển thị danh sách lệnh
	@grep -E '^[a-zA-Z0-9_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

# ---------------------------------------------------------------------------
# Cài đặt & khởi tạo
# ---------------------------------------------------------------------------

setup: env install gen-types ## Cài đặt nhanh từ đầu (env + install + gen types)
	@echo "✅ Xong! Chạy 'make dev' để khởi động frontend (nhớ bật backend trước)."

env: ## Tạo .env từ .env.example nếu chưa có
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		echo "📄 Đã tạo .env (mặc định proxy /api -> http://localhost:3000)"; \
	else \
		echo "📄 .env đã tồn tại, giữ nguyên."; \
	fi

install: ## Cài dependency (npm install)
	$(NPM) install

gen-types: ## Sinh src/types/api.d.ts từ OpenAPI của backend
	$(NPM) run gen:types

# ---------------------------------------------------------------------------
# Chạy chương trình
# ---------------------------------------------------------------------------

dev: ## Chạy dev server — http://localhost:5173 (proxy /api -> BE :3000)
	$(NPM) run dev

build: ## Typecheck + build production vào dist/
	$(NPM) run build

preview: ## Xem thử bản build production
	$(NPM) run preview

# ---------------------------------------------------------------------------
# Kiểm thử & chất lượng code
# ---------------------------------------------------------------------------

typecheck: ## Kiểm tra TypeScript
	$(NPM) run typecheck

lint: ## Chạy ESLint (gồm luật cấm import thư viện trong features/patterns)
	$(NPM) run lint

format: ## Format code bằng Prettier
	$(NPM) run format

format-check: ## Kiểm tra format (không sửa file)
	$(NPM) run format:check

test: ## Chạy unit tests (Vitest)
	$(NPM) run test

check: typecheck lint test ## Typecheck + lint + unit tests

# ---------------------------------------------------------------------------
# Tiện ích
# ---------------------------------------------------------------------------

doctor: ## Kiểm tra nhanh môi trường (Node, npm, file cấu hình, backend có sống không)
	@echo "Node: $$(node -v 2>/dev/null || echo '❌ chưa cài')"
	@echo "npm:  $$(npm -v 2>/dev/null || echo '❌ chưa cài')"
	@test -d node_modules && echo "node_modules: ✅" || echo "node_modules: ❌ (chạy 'make install')"
	@test -f .env && echo ".env: ✅" || echo ".env: ⚠️  chưa có (chạy 'make env')"
	@test -f src/types/api.d.ts && echo "api.d.ts: ✅" || echo "api.d.ts: ⚠️  chưa có (chạy 'make gen-types')"
	@curl -s -o /dev/null -w "backend :3000: %{http_code}\n" http://localhost:3000/docs 2>/dev/null || echo "backend :3000: ❌ không kết nối được (chạy backend trước)"

clean: ## Xóa dist, coverage và cache build
	rm -rf dist coverage node_modules/.tmp node_modules/.vite
