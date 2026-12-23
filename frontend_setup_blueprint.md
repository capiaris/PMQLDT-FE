# FRONTEND_SETUP_BLUEPRINT.md — Kiến Trúc Bộ Công Cụ Tái Sử Dụng & Tách Biệt Thư Viện

> **Mục tiêu:** Thiết lập sẵn bộ khung Frontend theo mô hình **Adapter / Wrapper Architecture** để mọi trang quản lý (`features/*`) chỉ cần import các thành phần đã đóng gói sẵn (Bảng, Phân trang, Tìm kiếm, Bộ lọc, Form, Import/Export Excel, Phân quyền) và đổ dữ liệu vào. Khi cần đổi thư viện UI (ví dụ từ Ant Design sang shadcn/ui hoặc MUI), **chỉ sửa trong thư mục bọc (`src/ui/`)**, toàn bộ code trong các trang nghiệp vụ không bị ảnh hưởng.

## 1. Nguyên tắc vàng: Cách ly thư viện (Zero Vendor Lock-in)

Để đổi thư viện mà không phải sửa hàng chục trang nghiệp vụ, toàn bộ mã nguồn Frontend tuân thủ 3 quy tắc cứng:

1. **Cấm import thư viện bên ngoài trực tiếp trong `src/features/`:** Các trang nghiệp vụ tuyệt đối không được viết `import { Table, Button } from 'antd'` hay `import axios from 'axios'`.
2. **Định nghĩa Contract (Props chuẩn của riêng dự án):** Mọi component trong `src/ui/` phải dùng bộ props độc lập, dễ hiểu (ví dụ `page`, `limit`, `total`, `onPageChange`) thay vì bê nguyên tên props đặc thù của Ant Design (`pagination.current`, `pagination.pageSize`).
3. **Ép buộc tự động bằng ESLint:** Cấu hình sẵn `no-restricted-imports` để cả lập trình viên lẫn AI đều bị báo lỗi ngay lập tức nếu lỡ import trực tiếp thư viện UI/HTTP vào các page.

### Cấu hình ESLint khóa ranh giới import (`eslint.config.js`)

```js
{
  files: ['src/features/**/*.{ts,tsx}', 'src/patterns/**/*.{ts,tsx}'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: [
          { name: 'antd', message: 'Hãy import component bọc từ @/ui thay vì trực tiếp từ antd.' },
          { name: 'axios', message: 'Hãy dùng httpClient từ @/core/http thay vì axios.' },
          { name: '@tanstack/react-query', message: 'Hãy dùng hook bọc từ @/core/query.' },
        ],
      },
    ],
  },
}
```

## 2. Cấu trúc thư mục Frontend 4 tầng rõ ràng

Thiết lập Path Aliases trong `tsconfig.json` và `vite.config.ts` (`@/core`, `@/ui`, `@/patterns`, `@/features`) để code gọn và dễ di chuyển.

```text
frontend/src/
├── main.tsx
├── App.tsx
├── core/                           # TẦNG 1: LÕI HẠ TẦNG (Bọc HTTP, Query, Auth, Notify)
│   ├── http/
│   │   ├── http-client.ts          # Bọc Axios/Fetch: gắn Bearer token, tự Refresh Token, chuẩn hóa lỗi
│   │   └── types.ts                # ApiResponse<T>, PaginatedResponse<T>, ApiError
│   ├── query/
│   │   └── use-api-query.ts        # Bọc TanStack Query (cache, retry, invalidate)
│   ├── notify/
│   │   └── notifier.ts             # Bọc Toast / Notification / Confirm Dialog
│   ├── auth/
│   │   ├── auth.store.ts           # Lưu user, accessToken, danh sách permissions
│   │   └── use-permission.ts       # Hook hasPermission('objects:export')
│   └── hooks/
│       ├── use-list-query.ts       # Bộ não điều phối Search + Filter + Sort + Pagination qua URL
│       ├── use-debounce.ts         # Trì hoãn gõ tìm kiếm (300–400ms)
│       ├── use-excel-actions.ts    # Tải template, Dry-run import, Commit import, Export theo filter
│       └── use-job-polling.ts      # Theo dõi % tiến độ background_jobs cho file Excel lớn
│
├── ui/                             # TẦNG 2: BỘ UI WRAPPER (Nơi duy nhất được import thư viện UI)
│   ├── index.ts                    # Export tập trung toàn bộ UI kit
│   ├── primitives/                 # Component nguyên tử (bọc AntD / MUI / shadcn)
│   │   ├── AppButton.tsx
│   │   ├── AppInput.tsx
│   │   ├── AppSelect.tsx
│   │   ├── AppDateRange.tsx
│   │   ├── AppTag.tsx              # Badge trạng thái (ACTIVE, INACTIVE, ERROR...)
│   │   ├── AppModal.tsx
│   │   ├── AppDrawer.tsx
│   │   └── AppUpload.tsx
│   └── data-display/               # Component hiển thị & điều khiển dữ liệu
│       ├── AppTable.tsx            # Bảng dữ liệu chuẩn (sort, chọn nhiều dòng, loading, empty state)
│       ├── AppPagination.tsx       # Thanh phân trang chuẩn (page, limit, total, jump-to-page)
│       ├── AppSearchBar.tsx        # Ô tìm kiếm có sẵn debounce, nút clear, phím Enter
│       └── AppFilterBar.tsx        # Thanh bộ lọc động sinh tự động từ mảng config
│
├── patterns/                       # TẦNG 3: KHỐI LẮP GHÉP NGHIỆP VỤ (Import vào Page là chạy)
│   ├── CrudListPage.tsx            # Khung trang danh sách hoàn chỉnh (Header + Search + Filter + Table + Paging)
│   ├── EntityFormModal.tsx         # Form tạo/sửa tự động sinh từ schema + validate Zod + hiển thị lỗi API
│   ├── BulkActionBar.tsx           # Thanh thao tác hàng loạt khi tick chọn nhiều dòng
│   ├── ExcelImportModal.tsx        # Luồng Import 2 bước: Template -> Upload -> Preview lỗi -> Commit -> Tiến độ
│   ├── ExcelExportButton.tsx       # Nút xuất Excel tự động lấy bộ lọc hiện tại của bảng
│   └── PermissionGate.tsx          # Bọc nút/khối giao diện theo mã quyền RBAC
│
├── types/
│   └── api.d.ts                    # Tự động sinh từ OpenAPI/Swagger của Backend
├── layouts/
│   └── AdminLayout.tsx             # Sidebar động theo quyền, Header, Breadcrumb
└── features/                       # TẦNG 4: CÁC TRANG NGHIỆP VỤ (Chỉ khai báo cấu hình & nối API)
    ├── auth/
    ├── roles/
    └── objects/                    # MODULE MẪU CHUẨN
        ├── objects.api.ts          # 6 hàm gọi API (list, detail, create, update, delete, bulk)
        ├── objects.columns.ts      # Khai báo cột bảng
        ├── objects.filters.ts      # Khai báo ô lọc nâng cao
        ├── objects.form.ts         # Khai báo field form & Zod schema
        └── ObjectListPage.tsx      # Trang danh sách (~40 dòng code, tái sử dụng 100%)
```

## 3. Danh mục công cụ cần setup sẵn (Bộ công cụ lõi)

| Nhóm | Công cụ / Component | Chức năng đóng gói sẵn | Khi đổi thư viện UI cần sửa ở đâu? |
| :--- | :--- | :--- | :--- |
| **Bảng dữ liệu** | `AppTable<T>` | Hiển thị cột theo config, loading skeleton, sort nhiều cột, checkbox chọn nhiều dòng, cột thao tác cố định bên phải, empty state. | Chỉ sửa `src/ui/data-display/AppTable.tsx` |
| **Phân trang** | `AppPagination` | Hiển thị tổng số bản ghi, chọn số dòng/trang (10/20/50/100), chuyển trang, đồng bộ trực tiếp với `useListQuery`. | Chỉ sửa `src/ui/data-display/AppPagination.tsx` |
| **Tìm kiếm** | `AppSearchBar` | Ô nhập từ khóa tích hợp sẵn `useDebounce(350ms)`, nút xóa nhanh, tự reset về trang 1 khi đổi từ khóa. | Chỉ sửa `src/ui/data-display/AppSearchBar.tsx` |
| **Bộ lọc động** | `AppFilterBar` | Nhận mảng config (`text`, `select`, `multi-select`, `date-range`, `number-range`), tự render form lọc, có nút Áp dụng & Đặt lại. | Chỉ sửa `src/ui/data-display/AppFilterBar.tsx` |
| **Form động** | `EntityFormModal` | Nhận `fields` + `Zod schema`, tự render form tạo/sửa trong Modal/Drawer, tự map lỗi validate từng trường từ Backend về đúng ô nhập. | Chỉ sửa các input trong `src/ui/primitives/` |
| **Excel Engine** | `ExcelImportModal` & `ExcelExportButton` | Tải file mẫu, kéo thả `.xlsx`, xem bảng preview dòng hợp lệ/dòng lỗi, tải file Excel tô lỗi, polling thanh tiến độ job nền, xuất Excel đúng theo filter hiện tại. | Chỉ sửa `AppModal`, `AppUpload`, `AppTable` trong `src/ui/` |
| **Điều phối State** | `useListQuery` | Lưu toàn bộ `page`, `limit`, `search`, `sort`, `filters` lên URL Query String (F5 không mất bộ lọc) và chuyển đổi chuẩn sang query params của Backend. | Không bị ảnh hưởng khi đổi thư viện UI |
| **Phân quyền** | `PermissionGate` | Kiểm tra mã quyền (`objects:create`, `objects:export`...) để ẩn hoặc vô hiệu hóa nút bấm đồng bộ với Backend RBAC. | Không bị ảnh hưởng khi đổi thư viện UI |

## 4. Hợp đồng Props chuẩn (Contract Interfaces)

Việc chốt rõ interface TypeScript ngay từ đầu giúp AI sinh code cho `src/ui/` và `src/features/` khớp nhau tuyệt đối, không bị lệ thuộc vào thư viện bên dưới.

### A. Contract cho Bảng (`AppTable`) và Cột (`AppColumn`)

```ts
export type SortDirection = 'asc' | 'desc';

export interface SortState {
  field: string;
  direction: SortDirection;
}

export interface AppColumn<T> {
  key: string;
  title: string;
  dataIndex?: keyof T | string;       // Hỗ trợ cả 'customFields.note'
  width?: number;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  fixed?: 'left' | 'right';
  render?: (value: unknown, record: T, index: number) => React.ReactNode;
}

export interface AppTableProps<T extends { id: string }> {
  columns: AppColumn<T>[];
  data: T[];
  loading?: boolean;
  emptyText?: string;
  sort?: SortState[];
  onSortChange?: (nextSort: SortState[]) => void;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  rowActions?: (record: T) => React.ReactNode;
}
```

### B. Contract cho Phân trang (`AppPagination`) & Tìm kiếm (`AppSearchBar`)

```ts
export interface AppPaginationProps {
  page: number;
  limit: number;
  total: number;
  pageSizeOptions?: number[];         // Mặc định: [10, 20, 50, 100]
  onChange: (nextPage: number, nextLimit: number) => void;
}

export interface AppSearchBarProps {
  value: string;
  placeholder?: string;
  debounceMs?: number;                // Mặc định: 350ms
  onChange: (keyword: string) => void;
}
```

### C. Contract cho Bộ lọc động (`AppFilterBar`)

```ts
export type FilterFieldType =
  | 'text'
  | 'select'
  | 'multi-select'
  | 'date-range'
  | 'number-range';

export interface FilterOption {
  label: string;
  value: string | number;
}

export interface AppFilterField {
  key: string;                        // Khớp với whitelist của DynamicQueryBuilder ở BE
  label: string;
  type: FilterFieldType;
  operator?: 'eq' | 'in' | 'contains' | 'gte' | 'lte';
  options?: FilterOption[];           // Dùng cho select / multi-select
  placeholder?: string;
}

export interface AppFilterBarProps {
  fields: AppFilterField[];
  values: Record<string, unknown>;
  onChange: (nextValues: Record<string, unknown>) => void;
  onReset: () => void;
}
```

### D. Hook điều phối trung tâm (`useListQuery`)

Hook này là cầu nối giữa URL, bộ UI (`AppSearchBar`, `AppFilterBar`, `AppTable`, `AppPagination`) và Backend `DynamicQueryBuilder`:

```ts
export interface UseListQueryReturn {
  // State hiện tại (đọc từ URL SearchParams)
  page: number;
  limit: number;
  search: string;
  sort: SortState[];
  filters: Record<string, unknown>;

  // Handlers gắn thẳng vào các component bọc
  setPageAndLimit: (page: number, limit: number) => void;
  setSearch: (keyword: string) => void;       // Tự động reset page = 1
  setFilters: (next: Record<string, unknown>) => void; // Tự động reset page = 1
  setSort: (next: SortState[]) => void;
  resetAll: () => void;

  // Params đã chuẩn hóa để truyền thẳng vào API List & API Export Excel
  apiParams: Record<string, string | number | undefined>;
}
```

## 5. Minh họa sức mạnh tái sử dụng: Một Page quản lý hoàn chỉnh

Khi đã xây xong `core/`, `ui/` và `patterns/`, mỗi trang quản lý đối tượng mới (Khách hàng, Hợp đồng, Thiết bị...) chỉ cần ~35 dòng code khai báo, **không có bất kỳ dòng nào phụ thuộc thư viện UI**:

```tsx
// frontend/src/features/objects/ObjectListPage.tsx
import { useState } from 'react';
import { useListQuery } from '@/core/hooks/use-list-query';
import { CrudListPage } from '@/patterns/CrudListPage';
import { EntityFormModal } from '@/patterns/EntityFormModal';
import { ExcelImportModal } from '@/patterns/ExcelImportModal';
import { objectColumns } from './objects.columns';
import { objectFilters } from './objects.filters';
import { objectFormFields, objectSchema } from './objects.form';
import { useObjectsList, useObjectMutations } from './objects.api';

export function ObjectListPage() {
  const query = useListQuery({ defaultLimit: 20, defaultSort: '-createdAt' });
  const { data, isLoading, refetch } = useObjectsList(query.apiParams);
  const { create, update, bulkDelete } = useObjectMutations();

  const [editingItem, setEditingItem] = useState(null);
  const [openForm, setOpenForm] = useState(false);
  const [openImport, setOpenImport] = useState(false);

  return (
    <>
      <CrudListPage
        title="Quản lý Đối tượng"
        resource="objects"
        query={query}
        columns={objectColumns}
        filters={objectFilters}
        rows={data?.items ?? []}
        total={data?.meta.total ?? 0}
        loading={isLoading}
        onCreateClick={() => { setEditingItem(null); setOpenForm(true); }}
        onEditClick={(row) => { setEditingItem(row); setOpenForm(true); }}
        onBulkDelete={(ids) => bulkDelete.mutateAsync(ids)}
        onImportClick={() => setOpenImport(true)}
        exportEndpoint="/api/v1/objects/export"
      />

      <EntityFormModal
        open={openForm}
        title={editingItem ? 'Cập nhật đối tượng' : 'Thêm đối tượng mới'}
        fields={objectFormFields}
        schema={objectSchema}
        initialValues={editingItem}
        onClose={() => setOpenForm(false)}
        onSubmit={async (values) => {
          editingItem ? await update.mutateAsync({ id: editingItem.id, ...values }) : await create.mutateAsync(values);
          setOpenForm(false);
          refetch();
        }}
      />

      <ExcelImportModal
        open={openImport}
        resource="objects"
        templateEndpoint="/api/v1/objects/excel-template"
        importEndpoint="/api/v1/objects/import"
        onClose={() => setOpenImport(false)}
        onSuccess={refetch}
      />
    </>
  );
}
```

## 6. Lộ trình setup Frontend chi tiết (5 bước thực chiến)

| Giai đoạn | Hạng mục cần setup | Đầu ra đạt chuẩn |
| :--- | :--- | :--- |
| **Bước 1 — Khung dự án & Khóa kiến trúc** | Khởi tạo Vite + React + TypeScript strict; cấu hình Path Alias (`@/*`); cài ESLint `no-restricted-imports`; cấu hình script `npm run gen:types` từ Swagger của Backend. | Repo sạch, AI không thể import nhầm thư viện bên ngoài vào `features/`. |
| **Bước 2 — Tầng `core/` (Hạ tầng)** | Viết `httpClient` (tự gắn Bearer token, hàng đợi Refresh Token khi dính 401, map `ApiError`); cấu hình `notifier` (toast/confirm); tạo `authStore` & `usePermission`; viết `useListQuery` đồng bộ URL. | Mọi lời gọi API, báo lỗi và phân quyền chạy tập trung một chỗ. |
| **Bước 3 — Tầng `ui/` (Bọc thư viện UI)** | Chọn 1 thư viện nền (khuyên dùng **Ant Design** cho tốc độ) rồi viết các wrapper chuẩn props: `AppTable`, `AppPagination`, `AppSearchBar`, `AppFilterBar`, `AppModal`, `AppButton`, `AppInput`, `AppSelect`, `AppDateRange`, `AppUpload`. | Bộ UI Kit nội bộ thống nhất, có thể thay lõi AntD sang shadcn/ui sau này mà không sửa Page. |
| **Bước 4 — Tầng `patterns/` (Khối ghép sẵn)** | Ghép các component ở Bước 3 thành 4 khối chủ lực: `CrudListPage`, `EntityFormModal` (kèm React Hook Form + Zod), `ExcelImportModal` (kèm polling `useJobPolling`), `ExcelExportButton` và `PermissionGate`. | Chỉ cần 1 file config nhỏ là dựng xong trọn bộ màn hình quản lý. |
| **Bước 5 — Trang mẫu & Kiểm chứng** | Dựng `LoginPage`, `AdminLayout` (menu tự ẩn mục không có quyền) và `ObjectListPage` nối thật vào Backend; kiểm thử đầy đủ: Search, Filter, Sort, Pagination, F5 giữ bộ lọc, Import file lỗi, Export đúng dữ liệu đang lọc. | Trang mẫu chạy hoàn chỉnh để nhân bản cho mọi đối tượng tương lai. |

## 7. Lưu ý giúp AI code Frontend không bị vỡ kiến trúc

1. **Luôn yêu cầu AI dùng Barrel Export (`@/ui`, `@/patterns`):** Khi giao việc tạo màn hình mới, nhắc rõ: *"Chỉ dùng component từ `@/ui` và `@/patterns`, không tạo bảng hay form riêng"*.
2. **Tách riêng File Config khỏi File Giao diện:** Đặt `columns.ts`, `filters.ts`, `form.ts` thành các file thuần dữ liệu. Khi nghiệp vụ thêm/bớt cột trong tương lai, AI chỉ cần sửa 1 file config duy nhất mà không chạm vào logic của trang.
3. **Không bọc quá mức những thứ không cần thiết:** Chỉ bọc những component hay dùng lặp lại và có API phức tạp (`Table`, `Pagination`, `Form`, `Modal`, `Select`, `DatePicker`, `Upload`, `Button`). Với bố cục đơn giản (flex, grid, khoảng cách), dùng thẳng CSS/Tailwind chuẩn để giữ bộ wrapper gọn nhẹ.
