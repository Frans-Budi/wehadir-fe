import { rowPaginationFeature, tableFeatures } from "@tanstack/react-table"

/**
 * Explicit feature tree for the shared table. Server-side pagination only needs
 * the pagination slice; add features here when the app starts using sorting,
 * filtering, or selection.
 */
export const dataTableFeatures = tableFeatures({ rowPaginationFeature })

export type DataTableFeatures = typeof dataTableFeatures
