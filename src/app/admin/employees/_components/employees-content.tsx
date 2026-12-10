"use client";

import { useCallback, useMemo, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  FilterIcon,
  RefreshIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { SearchInput } from "@/components/shared/search-input"
import { DataTable } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { getErrorMessage } from "@/lib/api-error"
import type { Employee, EmployeeStatus } from "@/types/models"
import { useEmployees } from "@/features/employees/hooks/use-employees"
import { createEmployeeColumns } from "./employee-columns"
import { EmployeeFormDialog } from "./employee-form-dialog"
import { DeactivateEmployeeDialog } from "./deactivate-employee-dialog"
import { EmployeeMobileCard } from "./employee-mobile-card"

type StatusFilter = EmployeeStatus | "all"

const EMPTY_EMPLOYEES: Employee[] = []

export function EmployeesContent() {
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search)
  const [status, setStatus] = useState<StatusFilter>("all")
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [deactivatingEmployee, setDeactivatingEmployee] =
    useState<Employee | null>(null)

  const query = useEmployees({
    query: debouncedSearch || undefined,
    status,
    page,
  })

  const currentPage = query.data?.page ?? page

  const handleEdit = useCallback((employee: Employee) => {
    setEditingEmployee(employee)
    setFormOpen(true)
  }, [])

  const handleDeactivate = useCallback((employee: Employee) => {
    setDeactivatingEmployee(employee)
  }, [])

  const columns = useMemo(
    () =>
      createEmployeeColumns({
        onEdit: handleEdit,
        onDeactivate: handleDeactivate,
      }),
    [handleDeactivate, handleEdit],
  )

  const summary = query.data?.summary
  const isFiltered = Boolean(debouncedSearch) || status !== "all"

  function openCreateDialog() {
    setEditingEmployee(null)
    setFormOpen(true)
  }

  function resetFilters() {
    setSearch("")
    setStatus("all")
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Data master"
        title="Karyawan"
        description="Kelola data karyawan dan status akun. Nonaktifkan karyawan untuk memblokir login tanpa menghapus riwayat absensi."
        actions={
          <Button onClick={openCreateDialog}>
            <HugeiconsIcon
              icon={Add01Icon}
              strokeWidth={1.8}
              data-icon="inline-start"
            />
            Tambah karyawan
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {query.isPending && !summary ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard
              label="Total karyawan"
              value={summary?.total ?? "—"}
              hint="Seluruh data master"
              icon={UserMultiple02Icon}
            />
            <StatCard
              label="Aktif"
              value={summary?.active ?? "—"}
              hint="Dapat masuk dan check-in"
              icon={CheckmarkCircle02Icon}
              tone="success"
            />
            <StatCard
              label="Nonaktif"
              value={summary?.inactive ?? "—"}
              hint="Login diblokir, riwayat tetap ada"
              icon={CancelCircleIcon}
              tone="muted"
            />
          </>
        )}
      </div>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          placeholder="Cari nama, kode, atau email…"
          className="lg:max-w-sm"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value as StatusFilter)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-40 bg-card" aria-label="Filter status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua status</SelectItem>
              <SelectItem value="active">Aktif</SelectItem>
              <SelectItem value="inactive">Nonaktif</SelectItem>
            </SelectContent>
          </Select>
          {isFiltered && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <HugeiconsIcon
                icon={RefreshIcon}
                strokeWidth={1.8}
                data-icon="inline-start"
              />
              Reset
            </Button>
          )}
        </div>
      </div>

      {query.isError ? (
        <ErrorState
          title="Daftar karyawan tidak dapat dimuat"
          description={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <DataTable
          columns={columns}
          data={query.data?.items ?? EMPTY_EMPLOYEES}
          isLoading={query.isPending}
          pageIndex={currentPage - 1}
          pageSize={query.data?.pageSize ?? 10}
          pageCount={query.data?.totalPages ?? 1}
          total={query.data?.total ?? 0}
          onPageChange={(pageIndex) => setPage(pageIndex + 1)}
          mobileRow={(employee) => (
            <EmployeeMobileCard
              employee={employee}
              onEdit={handleEdit}
              onDeactivate={handleDeactivate}
            />
          )}
          emptyState={
            <EmptyState
              icon={isFiltered ? FilterIcon : UserMultiple02Icon}
              title={
                isFiltered
                  ? "Tidak ada karyawan yang cocok"
                  : "Belum ada karyawan"
              }
              description={
                isFiltered
                  ? "Ubah kata kunci atau status, lalu coba lagi."
                  : "Tambahkan karyawan pertama untuk mulai mengelola data master."
              }
              className="border-0 bg-transparent"
              action={
                isFiltered ? (
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    Hapus filter
                  </Button>
                ) : (
                  <Button size="sm" onClick={openCreateDialog}>
                    <HugeiconsIcon
                      icon={Add01Icon}
                      strokeWidth={1.8}
                      data-icon="inline-start"
                    />
                    Tambah karyawan
                  </Button>
                )
              }
            />
          }
        />
      )}

      <p className="text-xs text-muted-foreground">
        Karyawan nonaktif tidak dapat masuk, tetapi absensi yang sudah tercatat
        tetap dapat ditinjau pada menu Absensi.
      </p>

      <EmployeeFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        employee={editingEmployee}
      />
      <DeactivateEmployeeDialog
        employee={deactivatingEmployee}
        open={Boolean(deactivatingEmployee)}
        onOpenChange={(open) => {
          if (!open) setDeactivatingEmployee(null)
        }}
      />
    </div>
  )
}
