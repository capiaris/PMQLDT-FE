import { Pagination } from 'antd';

export interface AppPaginationProps {
  page: number;
  limit: number;
  total: number;
  pageSizeOptions?: number[];
  onChange: (nextPage: number, nextLimit: number) => void;
}

export function AppPagination({
  page,
  limit,
  total,
  pageSizeOptions = [10, 20, 50, 100],
  onChange,
}: AppPaginationProps) {
  return (
    <Pagination
      current={page}
      pageSize={limit}
      total={total}
      pageSizeOptions={pageSizeOptions}
      showSizeChanger
      showQuickJumper
      showTotal={(count) => `Tổng ${count} bản ghi`}
      onChange={(nextPage, nextLimit) => {
        const pageChanged = nextLimit !== limit;
        onChange(pageChanged ? 1 : nextPage, nextLimit);
      }}
      style={{ marginTop: 16, textAlign: 'right' }}
    />
  );
}
