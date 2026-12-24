import { Input } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { useDebounce } from '@/core/hooks';

export interface AppSearchBarProps {
  value: string;
  placeholder?: string;
  debounceMs?: number;
  onChange: (keyword: string) => void;
}

/**
 * Ô tìm kiếm có debounce + nút clear.
 * Khi `value` bên ngoài đổi (vd resetAll) sẽ đồng bộ lại ô nhập.
 */
export function AppSearchBar({
  value,
  placeholder = 'Tìm kiếm...',
  debounceMs = 350,
  onChange,
}: AppSearchBarProps) {
  const [input, setInput] = useState(value);
  const lastExternal = useRef(value);
  const debounced = useDebounce(input, debounceMs);

  useEffect(() => {
    if (value !== lastExternal.current) {
      lastExternal.current = value;
      setInput(value);
    }
  }, [value]);

  useEffect(() => {
    if (debounced === value) return;
    lastExternal.current = debounced;
    onChange(debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <Input
      value={input}
      onChange={(event) => setInput(event.target.value)}
      onPressEnter={() => {
        lastExternal.current = input;
        onChange(input);
      }}
      placeholder={placeholder}
      allowClear
      style={{ maxWidth: 360 }}
    />
  );
}
