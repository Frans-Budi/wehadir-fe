"use client";

import {
  flexRender,
  useTable,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table"
import type { ReactNode } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import {
  dataTableFeatures,
  type DataTableFeatures,
} from "./data-table-features"

interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<DataTableFeatures, TData>[]
  data: TData[]
  isLoading?: boolean
  pageIndex: number
  pageSize: number
  pageCount: number
  total: number
  onPageChange: (pageIndex: number) => void
  emptyState?: ReactNode
  mobileRow?: (row: TData) => ReactNode
  className?: string
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  isLoading = false,
  pageIndex,
  pageSize,
  pageCount,
  total,
  onPageChange,
  emptyState,
  mobileRow,
  className,
}: DataTableProps<TData>) {
  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    manualPagination: true,
    rowCount: total,
    state: {
      pagination: { pageIndex, pageSize },
    },
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function"
          ? updater({ pageIndex, pageSize })
          : updater
      onPageChange(next.pageIndex)
    },
  })

  const safePageCount = Math.max(1, pageCount)
  const start = total === 0 ? 0 : pageIndex * pageSize + 1
  const end = Math.min(total, (pageIndex + 1) * pageSize)
  const hasMobileView = Boolean(mobileRow)

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-card shadow-sm",
        className,
      )}
    >
      <div className={cn(hasMobileView && "hidden md:block")}>
        <Table aria-busy={isLoading}>
        <TableHeader className="bg-muted/40">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} className="h-11 px-4">
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, rowIndex) => (
              <TableRow key={`skeleton-${rowIndex}`}>
                {columns.map((_column, columnIndex) => (
                  <TableCell
                    key={`skeleton-${rowIndex}-${columnIndex}`}
                    className="px-4 py-3.5"
                  >
                    <Skeleton
                      className={cn(
                        "h-5",
                        columnIndex === 0 ? "w-40" : "w-20",
                      )}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="h-12">
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="p-0">
                {emptyState}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      </div>

      {mobileRow && (
        <div className="divide-y md:hidden">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <div key={`mobile-skeleton-${index}`} className="flex items-center gap-3 px-4 py-3.5">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))
          ) : table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <div key={row.id} className="px-4 py-3">
                {mobileRow(row.original)}
              </div>
            ))
          ) : (
            <div className="p-3">{emptyState}</div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Menampilkan {start}–{end} dari {total} data
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pageIndex <= 0 || isLoading}
            onClick={() => onPageChange(pageIndex - 1)}
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              strokeWidth={1.8}
              data-icon="inline-start"
            />
            <span className="hidden sm:inline">Sebelumnya</span>
          </Button>
          <span className="min-w-24 text-center text-xs font-medium text-muted-foreground">
            {pageIndex + 1} / {safePageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={pageIndex + 1 >= safePageCount || isLoading}
            onClick={() => onPageChange(pageIndex + 1)}
          >
            <span className="hidden sm:inline">Berikutnya</span>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              strokeWidth={1.8}
              data-icon="inline-end"
            />
          </Button>
        </div>
      </div>
    </div>
  )
}
