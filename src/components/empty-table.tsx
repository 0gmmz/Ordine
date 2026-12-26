type EmptyTableProps = {
  columns: string[];
  emptyMessage: string;
  rows?: React.ReactNode;
  hasRows: boolean;
};

export function EmptyTable({ columns, emptyMessage, rows, hasRows }: EmptyTableProps) {
  return (
    <div
      className="overflow-x-auto rounded-2xl border"
      style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
    >
      <table className="min-w-full text-left text-sm">
        <thead style={{ background: "var(--bg-muted)" }}>
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-4 py-3 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hasRows ? (
            rows
          ) : (
            <tr>
              <td className="px-4 py-6" colSpan={columns.length} style={{ color: "var(--ink-muted)" }}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
