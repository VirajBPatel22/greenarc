/**
 * Layout constants for the application chrome.
 *
 * One place to change a size. Everything is a multiple of 4, structural values
 * are multiples of 8 — the grid Material, Carbon, Fluent and Ant all settled
 * on, with 4 as the sub-step inside a component.
 *
 * The numbers are shadcn/ui's, read out of its `sidebar.tsx` and `button.tsx`
 * rather than chosen. It is the most-used React dashboard kit and its scale is
 * what a dense application chrome actually measures:
 *
 * | | shadcn | here |
 * |---|---|---|
 * | `SIDEBAR_WIDTH` | `16rem` | 256 |
 * | `SIDEBAR_WIDTH_ICON` | `3rem` | 48 |
 * | `SidebarMenuButton` | `h-8 text-sm p-2 gap-2` | 32, 14, 8, 8 |
 * | `[&>svg]:size-4` | 16 | 16 |
 * | `SidebarMenu` | `gap-1` | 4 |
 * | `SidebarGroupLabel` | `h-8 text-xs px-2` | 32, 12, 8 |
 * | `SidebarGroup` / `Header` / `Footer` | `p-2` | 8 |
 * | `SidebarContent` | `gap-2` | 8 |
 * | `Button` default | `h-9` | 36 |
 *
 * The source Figma file is the reference for palette, type family, the active
 * rail, the card and the control shapes — not for size. It is a single 1440
 * artboard and its chrome is drawn loose: one kind of nav row at three heights
 * (36, 38, 40) with three icon sizes (16, 18, 20), 12px between rows, a 16px
 * section label competing with the 14px items under it, and 48px controls
 * inside a 52px bar. Reproduced faithfully that made the sidebar 966px tall,
 * scrolling on any window under about 1000px.
 */

export const SIDEBAR = {
  /** shadcn `SIDEBAR_WIDTH`, 16rem. */
  width: 256,
  /** shadcn `SIDEBAR_WIDTH_ICON`, 3rem. */
  collapsedWidth: 48,
  /** shadcn `p-2` on group, header and footer. */
  padding: 8,
  /** Room for the logo and the toggle, which is a 32px button. */
  headerHeight: 40,
  /** shadcn `SidebarContent` `gap-2`. */
  sectionGap: 8,
  /** shadcn `SidebarGroupLabel` `h-8`. */
  labelHeight: 32,
  /** shadcn `SidebarMenuButton` `h-8`. */
  rowHeight: 32,
  /** shadcn `SidebarMenu` `gap-1`. */
  rowGap: 4,
  /** shadcn `rounded-md`. */
  rowRadius: 6,
  /** shadcn `p-2`. */
  rowPaddingX: 8,
  /** shadcn `gap-2`. */
  rowIconGap: 8,
  /** shadcn `[&>svg]:size-4`. */
  iconSize: 16,
  /** The active rail, drawn inside the row's left edge. From the source file. */
  railWidth: 2,
  /**
   * The upgrade card. Fixed, because its content is 130 and a 1px border on an
   * auto-height box lands the outer edge 2px off the grid.
   */
  cardHeight: 132,
} as const;

export const TOPBAR = {
  /**
   * 36, which is both the title block (20 + 16) and a control. Two children of
   * unequal height centred in a bar each land at `(H - h) / 2`, so the only way
   * every edge stays on the grid is for the bar and everything in it to be one
   * height.
   */
  height: 36,
  /** shadcn `Button` default, `h-9`. Buttons, the field and the avatar. */
  controlHeight: 36,
  controlRadius: 8,
  controlGap: 8,
  searchWidth: 240,
  searchMinWidth: 128,
  iconSize: 16,
  avatarSize: 36,
} as const;

/**
 * Metric card, Figma node `20165:34889` → `metrics / card`.
 *
 * The source is 260x120 on a radius of 12 with a 1px `#DFE1E7` border, 16
 * padding, a 40x40 `#F6F8FA` icon tile at radius 8 holding a 24px glyph, 12
 * between the tile and the label, and 8 between a value and its unit.
 * Everything there is kept.
 *
 * Two numbers are reformatted onto the grid. The source's line heights are 25
 * and 19, which are odd; 24 and 16 replace them. That shortens the head from
 * 44 to 40, so the gap between the head and the value row goes 20 to 24 and the
 * card is still exactly 120.
 *
 *   16 + 40 + 24 + 24 + 16 = 120
 */
export const METRIC = {
  /** The source's card width, and the column width a 1440 window produces. */
  width: 260,
  /**
   * Below this the row drops a column rather than scrolling. Chosen so four
   * columns survive down to 1008 of content and three to 756.
   */
  minWidth: 232,
  height: 120,
  radius: 12,
  padding: 16,
  /** Between the head and the value row. Source 20, at a 44 head. */
  gap: 24,
  headHeight: 40,
  tileSize: 40,
  tileRadius: 8,
  tileIconSize: 24,
  /** Between the tile and the label block. */
  headGap: 12,
  /** Between a value and its unit. */
  valueGap: 8,
  valueHeight: 24,
  /** The status pill on the fourth card: 228x28, radius 8, full width. */
  pillHeight: 28,
  pillRadius: 8,
  /** Between cards in the row. */
  rowGap: 20,
} as const;

export const PAGE = {
  /** Around the content column, on all four sides. */
  padding: 20,
  /** Between the header and the card, and between cards. */
  gap: 16,
  cardRadius: 16,
  cardPadding: 20,
  /** Below this the sidebar collapses itself. */
  collapseBelow: 1180,
} as const;

/** Palette, straight from the source file. */
export const COLOR = {
  page: "#F6F8FA",
  surface: "#FFFFFF",
  border: "#DFE1E7",
  borderSubtle: "#ECEFF3",
  text: "#0D0D12",
  textMuted: "#6F6F6F",
  textSubtle: "#666D80",
  brand: "#2B6BE2",
  brandTint: "#F1F5FD",
  danger: "#DF1C41",
  fieldTint: "#F8FAFB",
} as const;
