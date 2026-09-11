import type { ReactNode } from "react";

/**
 * The page heading, inside the page rather than in the topbar.
 *
 * A heading describes the content under it, not the application, so it belongs
 * with the content and scrolls with it. The bar above stays a fixed-height
 * utility strip. This is the arrangement in `todays-work-new`, and it is why
 * that header stays 64px tall however long a page title gets.
 */
export function PageHeader({
  title, sub, actions,
}: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="truncate text-ui-page font-semibold text-ui-ink">
          {title}
        </h1>
        {sub && (
          <p className="mt-1 text-ui-sub text-ui-muted">{sub}</p>
        )}
      </div>
      {actions}
    </div>
  );
}
