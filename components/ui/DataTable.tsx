import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type Column<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  /** Any CSS width, such as "38%" */
  width?: string;
  /** Lines up amounts and scores */
  numeric?: boolean;
};

type DataTableProps<Row> = {
  /** Read by screen readers, and names the scrolling box */
  caption: string;
  /** The first column names each row */
  columns: Array<Column<Row>>;
  rows: Row[];
  rowKey: (row: Row) => string;
  /** Below this width the table scrolls inside its own box */
  minWidth?: number;
};

export function DataTable<Row>({
  caption,
  columns,
  rows,
  rowKey,
  minWidth = 720,
}: DataTableProps<Row>) {
  return (
    <div role="region" aria-label={caption} tabIndex={0} className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[16px]" style={{ minWidth }}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-kola">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                style={{ width: column.width }}
                className="px-3.5 py-3 text-[15px] font-semibold text-ink-soft"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-line last:border-b-0">
              {columns.map((column, i) => {
                const className = cx(
                  "px-3.5 py-[15px] align-top",
                  column.numeric && "tabular-nums",
                );
                return i === 0 ? (
                  <th key={column.key} scope="row" className={cx(className, "font-semibold")}>
                    {column.cell(row)}
                  </th>
                ) : (
                  <td key={column.key} className={className}>
                    {column.cell(row)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
