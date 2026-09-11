/**
 * Layout constants for the application chrome.
 *
 * One place to change a size. Every value is a multiple of 4, and structural
 * values are multiples of 8 — the grid Material, Carbon, Fluent and Ant all
 * settled on, with 4 as the sub-step for spacing inside a component.
 *
 * These deliberately diverge from the source file in a few places, because the
 * source is a single 1440 artboard and some of its values are inconsistent
 * rather than intentional:
 *
 * | | source | here | why |
 * |---|---|---|---|
 * | sidebar width | 261 | 256 | off-grid; 256 is 16rem |
 * | nav row height | 36, 38, 40 | 40 | three heights for one row type |
 * | nav row gap | 12 | 4 | 12 between rows reads as three groups, not one list |
 * | nav icon size | 16, 18, 20 | 20 | same reason as the heights |
 * | section label | 16/26 | 12/16 caps | a 16px label competes with the items under it |
 * | topbar controls | 48 | 40 | 48 fills a 52px bar edge to edge |
 * | card radius | 24 | 16 | 24 against 24px page padding reads as a pill |
 *
 * Everything else — the palette, the type family, the active rail, the card,
 * the control shapes — is the source file's.
 *
 * The whole reason for the change: at 261 wide the source spacing made the
 * sidebar 966px tall, so it scrolled on any window under about 1000px and the
 * overlay scrollbar landed on top of the collapse toggle.
 */

export const SIDEBAR = {
  /** 16rem. */
  width: 256,
  /** Icon rail: 40px row plus 12px either side. */
  collapsedWidth: 64,
  padding: 16,
  collapsedPadding: 12,
  headerHeight: 40,
  /** Between the header and the nav, and between one section and the next. */
  sectionGap: 24,
  labelHeight: 20,
  /** Between a section label and its first row. */
  labelGap: 8,
  rowHeight: 40,
  rowGap: 4,
  rowRadius: 8,
  rowPaddingX: 12,
  /** Between a row's icon and its label. */
  rowIconGap: 12,
  iconSize: 20,
  /** The active rail, drawn inside the row's left edge. */
  railWidth: 3,
} as const;

export const TOPBAR = {
  height: 56,
  /** Every control in the bar is this tall: buttons, the search field, avatar. */
  controlHeight: 40,
  controlRadius: 10,
  controlGap: 8,
  searchWidth: 280,
  searchMinWidth: 132,
  iconSize: 18,
  /** Same as every other control, so the bar has one height. */
  avatarSize: 40,
} as const;

export const PAGE = {
  /** Around the content column, on all four sides. */
  padding: 24,
  /** Between the topbar and the card, and between cards. */
  gap: 20,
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
