/**
 * The site mark: a JS monogram cut into a voxel block, drawn in the campus palette.
 * Same geometry as public/icon.svg.
 */
export function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true" focusable="false">
      <polygon points="2,9 9,2 30,2 23,9" fill="#c9c3e6" />
      <polygon points="2,9 23,9 23,30 2,30" fill="#9a92c9" />
      <polygon points="23,9 30,2 30,23 23,30" fill="#5a6a96" />
      {/* Letters are cut out of the front face; a hairline stroke closes the seams between cells */}
      <g fill="#12121c" stroke="#12121c" strokeWidth="0.3" strokeLinejoin="round">
        <polygon points="4.333,12 11.333,12 11.333,15 4.333,15" />
        <polygon points="9,15 11.333,15 11.333,18 9,18" />
        <polygon points="9,18 11.333,18 11.333,21 9,21" />
        <polygon points="4.333,21 6.667,21 6.667,24 4.333,24" />
        <polygon points="9,21 11.333,21 11.333,24 9,24" />
        <polygon points="6.667,24 9,24 9,27 6.667,27" />
        <polygon points="16,12 20.667,12 20.667,15 16,15" />
        <polygon points="13.667,15 16,15 16,18 13.667,18" />
        <polygon points="16,18 18.333,18 18.333,21 16,21" />
        <polygon points="18.333,21 20.667,21 20.667,24 18.333,24" />
        <polygon points="13.667,24 18.333,24 18.333,27 13.667,27" />
      </g>
    </svg>
  );
}
