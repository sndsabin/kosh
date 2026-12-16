import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}
const Pagination = ({ page, pageSize, total, onChange }: Props) => {
  if (total === 0) {
    return;
  }

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <nav className="mt-auto flex items-center gap-2 pt-2">
      <span className="text-muted mr-auto text-[12.5px]">
        Showing <span className="text-ink">{from}</span> - <span className="text-ink">{to}</span> of{" "}
        <span className="text-ink">{total}</span>
      </span>

      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="control flex h-8 items-center gap-1 px-2.5 text-[13px] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft size={14} />
        Previous
      </button>

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="control flex h-8 items-center gap-1 px-2.5 text-[13px] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
        <ChevronRight size={14} />
      </button>
    </nav>
  );
};

export default Pagination;
