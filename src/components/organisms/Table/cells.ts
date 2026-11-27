import type { TableCell } from "./Table";

/**
 * Read a cell's display text, whichever variant it happens to be.
 *
 * List pages filter by reading the cell they care about — `cells[1].text`, say.
 * That only works while that column is emitted as a plain text cell, so the
 * moment a column is given a richer variant (a `titleCase` cell renders through
 * `TitleCase`, a `pill` through `Pill`) the page's filter silently matches
 * nothing. Going through this helper keeps a filter working across all variants.
 */
export function cellText(cell: TableCell | undefined): string {
  if (!cell) return "";
  if ("text" in cell) return cell.text;
  if ("titleCase" in cell) return cell.titleCase;
  if ("pill" in cell) return cell.pill;
  if ("node" in cell) return typeof cell.node === "string" ? cell.node : "";
  return "";
}