interface IconProps {
  color?: string
}

export function IconPractice({ color = 'currentColor' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="3.5" width="14" height="17" rx="2" fill="none" stroke={color} strokeWidth="1.8" />
      <path d="M8 8h8M8 12h8M8 16h5" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconBasic({ color = 'currentColor' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.5h8.5A2.5 2.5 0 0 1 18 7v12.5H9.2A2.2 2.2 0 0 0 7 21.5V4.5Z" fill="none" stroke={color} strokeWidth="1.8" />
      <path d="M7 4.5h-.2A2.3 2.3 0 0 0 4.5 6.8V18" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10 9h5M10 12.5h5" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconSearch({ color = 'currentColor' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.2" fill="none" stroke={color} strokeWidth="1.8" />
      <path d="M16 16.2 20 20" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconWrong({ color = 'currentColor' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke={color} strokeWidth="1.8" />
      <path d="M8 3.8v3M16 3.8v3M4 9.5h16" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <path d="m9 14 2 2 4-4" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconVideo({ color = 'currentColor' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="6" width="12" height="12" rx="2" fill="none" stroke={color} strokeWidth="1.8" />
      <path d="M15.5 10.2 20.5 7.8v8.4l-5-2.4v-3.6Z" fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

export function IconTricky({ color = 'currentColor' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="3.5" width="16" height="17" rx="2" fill="none" stroke={color} strokeWidth="1.8" />
      <path d="M8 8h8M8 12h8M8 16h4" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <path d="m15 14.5 1.4 1.4 2.6-3" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconStar({ color = 'currentColor', filled = false }: IconProps & { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="m12 3.6 2.3 4.8 5.3.7-3.8 3.6.9 5.2L12 15.6 7.3 17.9l.9-5.2L4.4 9.1l5.3-.7L12 3.6Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IconBook({ color = 'currentColor' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4.5h11.2A1.8 1.8 0 0 1 19 6.3V19H8.2A2.2 2.2 0 0 0 6 21.2V4.5Z" fill="none" stroke={color} strokeWidth="1.8" />
      <path d="M6 4.5c0 1.2-1 .8-1.8 1.4C3.5 6.4 3.2 7 3.2 7.6V18" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconSmile({ color = 'currentColor' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke={color} strokeWidth="1.8" />
      <path d="M8.6 10.2h.1M15.3 10.2h.1" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M8.4 13.6c.9 1.4 2.1 2 3.6 2s2.7-.6 3.6-2" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconBack() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14.5 6 8.5 12l6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
