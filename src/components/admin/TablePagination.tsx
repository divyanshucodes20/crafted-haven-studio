import React from "react";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

export function buildPageList(current: number, total: number): (number | "ellipsis")[] {
  const pages: (number | "ellipsis")[] = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - 1 && i <= current + 1)) pages.push(i);
    else if (i === current - 2 || i === current + 2) pages.push("ellipsis");
  }
  return pages;
}

interface Props {
  current: number;
  total: number;
  onChange: (p: number) => void;
}

export const TablePagination: React.FC<Props> = ({ current, total, onChange }) => {
  if (total <= 1) return null;
  const pages = buildPageList(current, total);
  return (
    <Pagination className="mt-4">
      <PaginationContent className="flex-wrap">
        <PaginationItem>
          <PaginationPrevious
            onClick={() => current > 1 && onChange(current - 1)}
            className={current === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
          />
        </PaginationItem>
        {pages.map((p, i) => (
          <React.Fragment key={i}>
            {p === "ellipsis" ? (
              <PaginationItem><span className="px-3">...</span></PaginationItem>
            ) : (
              <PaginationItem>
                <PaginationLink
                  onClick={() => onChange(p)}
                  isActive={current === p}
                  className="cursor-pointer"
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            )}
          </React.Fragment>
        ))}
        <PaginationItem>
          <PaginationNext
            onClick={() => current < total && onChange(current + 1)}
            className={current === total ? "pointer-events-none opacity-50" : "cursor-pointer"}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};
