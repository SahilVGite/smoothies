const Svg = ({ children, size = 18, ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    {children}
  </svg>
)

export const Search = (p) => <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>
export const Close = (p) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>
export const Left = (p) => <Svg {...p}><path d="m15 5-7 7 7 7" /></Svg>
export const Right = (p) => <Svg {...p}><path d="m9 5 7 7-7 7" /></Svg>
export const Arrow = (p) => <Svg {...p}><path d="M4 12h16M13 5l7 7-7 7" /></Svg>
export const Plus = (p) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
export const Minus = (p) => <Svg {...p}><path d="M5 12h14" /></Svg>
export const Check = (p) => <Svg {...p}><path d="m5 12.5 4.5 4.5L19 7" /></Svg>

export const Leaf = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M11 20C4 19 2 13 3 7c6 0 10 4 8 13Z" />
    <path d="M12.5 17C12 10 15 5 22 4c0 7-3 12-9.500 13Z" opacity=".75" />
  </svg>
)
