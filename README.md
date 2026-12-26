# PMQLDT-FE — Frontend Quản lý đối tượng

Frontend dựng theo `frontend_setup_blueprint.md`: **Vite + React 18 + TypeScript strict + Ant Design**,
bọc qua kiến trúc 4 tầng để đổi thư viện UI không phải sửa trang nghiệp vụ.

---

## 1. Bắt đầu nhanh (người mới)

**Yêu cầu**

- Node.js >= 20 (khuyến nghị 22 LTS), npm >= 10
- `make` (macOS có sẵn; Linux: `sudo apt install make`)
- Backend `PMQLDT-BE` (để test đăng nhập / danh sách người dùng)

**Chạy nhanh nhất**

```bash
make setup    # tạo .env + npm install + sinh src/types/api.d.ts
make dev      # mở http://localhost:5173
```

Nếu chưa dùng `make`, chạy tay tương đương:

```bash
cp .env.example .env
npm install
npm run gen:types   # backend đang chạy sẽ lấy từ /docs-json, không thì đọc ../PMQLDT-BE/docs/openapi.json
npm run dev
```

> Gợi ý: mở 2 terminal — terminal 1 chạy backend (`cd ../PMQLDT-BE && make dev`), terminal 2 chạy frontend `make dev`.
> Vite proxy `/api` → `http://localhost:3000` nên không cần cấu hình CORS.

**Đăng nhập lần đầu**

1. Chạy backend và tạo admin nếu chưa có:
   ```bash
   cd ../PMQLDT-BE && make seed-admin EMAIL=admin@example.com PASSWORD='ChangeMe!123456'
   ```
2. Mở `http://localhost:5173/login`, nhập tên đăng nhập + mật khẩu ở trên → vào trang **Tài khoản** (admin) hoặc **Tổng quan**.

**Kiểm tra môi trường** (nếu gặp lỗi khó hiểu):

```bash
make doctor   # in Node, npm, node_modules, .env, api.d.ts, backend :3000
```

---

## 2. Lệnh Makefile

Chạy `make` hoặc `make help` để xem toàn bộ.

| Lệnh | Mô tả |
| :--- | :--- |
| `make setup` | Cài đặt nhanh từ đầu: env + install + gen types |
| `make env` | Tạo `.env` từ `.env.example` nếu chưa có |
| `make install` | `npm install` |
| `make gen-types` | Sinh `src/types/api.d.ts` từ OpenAPI backend |
| `make dev` | Chạy dev server — http://localhost:5173 |
| `make build` | Typecheck + build production vào `dist/` |
| `make preview` | Xem thử bản build production |
| `make typecheck` | Kiểm tra TypeScript |
| `make lint` | ESLint (gồm luật cấm import thư viện trong `features/` và `patterns/`) |
| `make format` / `make format-check` | Format / kiểm tra format bằng Prettier |
| `make test` | Unit tests (Vitest) |
| `make check` | Typecheck + lint + unit tests |
| `make doctor` | Kiểm tra nhanh môi trường + backend |
| `make clean` | Xóa `dist`, `coverage`, cache |

---

## 3. Cấu trúc thư mục

```text
src/
├── main.tsx            # Khởi tạo app (antd ConfigProvider vi_VN, QueryClientProvider, Router)
├── App.tsx             # Khai báo route + RequireAuth
├── core/               # TẦNG 1 — Hạ tầng
│   ├── http/           # httpClient: gắn Bearer token, tự refresh 401, parse envelope, ApiClientError
│   ├── query/          # useApiQuery / useApiMutation / invalidateQueries
│   ├── notify/         # notifier: toast + confirm dialog
│   ├── auth/           # auth.store (zustand persist), usePermission
│   └── hooks/          # useListQuery (đồng bộ URL), useDebounce, useJobPolling, useExcelActions
├── ui/                 # TẦNG 2 — Nơi DUY NHẤT được import antd. Export qua @/ui
│   ├── primitives/     # AppButton, AppInput, AppSelect, AppDate, AppModal, AppTag...
│   └── data-display/   # AppTable, AppPagination, AppSearchBar, AppFilterBar, buildBackendFilters
├── patterns/           # TẦNG 3 — Khối ghép sẵn (export qua @/patterns)
│   ├── CrudListPage    # Trang danh sách hoàn chỉnh
│   ├── EntityFormModal # Form tạo/sửa sinh từ schema + Zod, map lỗi backend
│   ├── PermissionGate  # Ẩn/hiện theo mã quyền RBAC
│   └── ExcelImportModal / ExcelExportButton / BulkActionBar
├── layouts/            # AdminLayout: menu tự ẩn mục không đủ quyền
├── features/           # TẦNG 4 — Trang nghiệp vụ
│   ├── auth/           # LoginPage
│   └── users/          # MODULE MẪU CHUẨN: api, columns, filters, form, UsersListPage
└── types/api.d.ts      # Tự sinh từ OpenAPI — KHÔNG sửa tay
```

**Quy tắc cứng:** `features/` và `patterns/` **không được** import trực tiếp `antd`, `@ant-design/icons`,
`axios`, `@tanstack/react-query` — ESLint sẽ báo lỗi ngay. Luôn import từ `@/ui`, `@/core/...`, `@/patterns`.

---

## 4. Tạo một module quản lý mới (ví dụ `objects`)

1. Tạo thư mục `src/features/objects/`:
   - `objects.api.ts` — type + hook `useObjectsList`, `useCreateObject`, `useUpdateObject`...
     (dùng `httpClient` + `useApiQuery` / `useApiMutation`)
   - `objects.columns.tsx` — mảng `AppColumn<ObjectItem>[]`
   - `objects.filters.ts` — mảng `AppFilterField[]` (key phải khớp whitelist `DynamicQueryBuilder` của backend)
   - `objects.form.ts` — Zod schema + `EntityFormField[]`
   - `ObjectListPage.tsx` — ghép `CrudListPage` + `EntityFormModal` (~40 dòng)
2. Thêm route vào `src/App.tsx` và mục menu vào `MENU_ITEMS` trong `App.tsx` kèm `permission`.

Bộ lọc từ `AppFilterBar` sẽ được `buildBackendFilters` chuyển thành JSON mà backend hiểu, ví dụ
`{ status: 'ACTIVE' }` → `filters={"status":{"eq":"ACTIVE"}}`; `useListQuery` tự đẩy `page, limit,
search, sort, filters` lên URL nên F5 không mất bộ lọc.

---

## 5. Lưu ý tích hợp Backend

- Response backend luôn là `{ success, data, meta, error }`; `httpClient` đã parse sẵn
  (`getList` trả về `{ items, meta }`, lỗi ném `ApiClientError` có `code`, `message`, `details`).
- `/auth/me` trả `UserDto` (chưa kèm `permissions`); FE suy ra permissions từ `role` theo đúng bảng `PERMISSIONS_BY_ROLE` của backend (`src/core/auth/auth.store.ts`).
- Tài khoản demo ở màn đăng nhập (tuỳ chọn): đặt `VITE_QUICK_ACCOUNTS='admin:Quản trị:ChangeMe!123456'` trong `.env`.
- Chưa có endpoint Excel / background job; `ExcelImportModal`, `ExcelExportButton`, `useJobPolling`
  đã sẵn sàng theo hợp đồng dự kiến.
- Biến môi trường: `VITE_API_BASE_URL` (để trống = dùng proxy `/api`), `VITE_PROXY_TARGET` (mặc định `http://localhost:3000`).
