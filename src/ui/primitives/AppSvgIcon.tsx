import type { SVGProps } from 'react';

export type IconName =
  | 'cal'
  | 'shield'
  | 'check'
  | 'users'
  | 'chart'
  | 'swap'
  | 'key'
  | 'out'
  | 'plus'
  | 'down'
  | 'bell'
  | 'clip'
  | 'star'
  | 'edit'
  | 'lock';

const PATHS: Record<IconName, JSX.Element> = {
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  cal: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="3" />
      <path d="M8 2v4M16 2v4M3 10h18" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 010 8M18 15c2.5.6 4 2.6 4 6" />
    </>
  ),
  check: (
    <>
      <path d="M9 12l2 2 4-4" />
      <circle cx="12" cy="12" r="9" />
    </>
  ),
  chart: <path d="M4 20V11M10 20V4M16 20v-6M22 20H2" />,
  swap: <path d="M7 7h13l-4-4M17 17H4l4 4" />,
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9M16 7l3 3" />
    </>
  ),
  out: <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />,
  plus: <path d="M12 5v14M5 12h14" />,
  down: <path d="M12 3v12M7 11l5 5 5-5M4 21h16" />,
  bell: <path d="M6 9a6 6 0 0112 0c0 7 3 7 3 9H3c0-2 3-2 3-9M10 21h4" />,
  clip: <path d="M20 11l-8 8a5 5 0 01-7-7l9-9a3 3 0 015 5l-9 9a1 1 0 01-2-2l8-8" />,
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  edit: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />,
  lock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 018 0v4" />
    </>
  ),
};

export interface AppSvgIconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  name: IconName;
}

/** Icon nét mảnh theo bộ icon của bản mẫu (stroke currentColor). */
export function AppSvgIcon({ name, ...rest }: AppSvgIconProps) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true" {...rest}>
      {PATHS[name]}
    </svg>
  );
}
