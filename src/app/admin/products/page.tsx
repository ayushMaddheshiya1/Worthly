"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useAdminAuth } from "@/components/admin/AdminGuard"
import { cn } from "@/lib/utils/cn"
import { CheckSquare, Square, Trash2, Archive } from "lucide-react"

export default function ProductsPage() {
  const { can } = useAdminAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [products, setProducts] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(parseInt(searchParams.get("page") ?? "1"))
  const [limit] = useState(20)
  const [search, setSearch] = useState(searchParams.get("search") ?? "")
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") ?? "")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [showConfirm, setShowConfirm] = useState(false)
  const [bulkAction, setBulkAction] = useState<"delete" | "archive" | null>(null)

  const loadData = async () => {
    const qp = new URLSearchParams()
    if (search) qp.set("search", search)
    if (statusFilter) qp.set("status", statusFilter)
    qp.set("page", page.toString())
    qp.set("limit", limit.toString())
    const res = await fetch(`/api/admin/products?${qp.toString()}`)
    const data = await res.json()
    setProducts(data.products)
    setTotal(data.total)
  }

  useEffect(() => {
    if (can("products.view")) loadData()
  }, [can, page, search, statusFilter])

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleBulk = async (action: "delete" | "archive") => {
    setBulkAction(action)
    setShowConfirm(true)
  }

  const confirmAction = async () => {
    if (!bulkAction) return
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    if (bulkAction === "delete") {
      await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      })
    } else if (bulkAction === "archive") {
      await Promise.all(
        ids.map((id) =>
          fetch("/api/admin/products", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, status: "archived" }),
          })
        )
      )
    }
    setSelectedIds(new Set())
    setShowConfirm(false)
    loadData()
  }

  if (!can("products.view")) return null

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Manage Products</h1>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4">
        <input
          className="rounded-input border px-3 py-1.5"
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="rounded-input border px-3 py-1.5"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <button
          className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-input bg-primary text-white text-sm font-medium hover:bg-primary-dark", selectedIds.size === 0 && "opacity-50 cursor-not-allowed")}
          disabled={selectedIds.size === 0}
          onClick={() => handleBulk("delete")}
        >
          <Trash2 className="h-4 w-4" /> Delete selected
        </button>
        <button
          className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-input bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20", selectedIds.size === 0 && "opacity-50 cursor-not-allowed")}
          disabled={selectedIds.size === 0}
          onClick={() => handleBulk("archive")}
        >
          <Archive className="h-4 w-4" /> Archive selected
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface text-text-secondary">
            <tr>
              <th className="p-3" aria-label="Select product" />
              <th className="p-3">Product</th>
              <th className="p-3">Price</th>
              <th className="p-3">Status</th>
              <th className="p-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const id = product._id?.toString() ?? product.id
              return (
                <tr key={id} className="border-b border-border last:border-0">
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`${selectedIds.has(id) ? "Deselect" : "Select"} ${product.name}`}
                      onClick={() => toggleSelect(id)}
                    >
                      {selectedIds.has(id) ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                    </button>
                  </td>
                  <td className="p-3 font-medium">{product.name}</td>
                  <td className="p-3">{product.price}</td>
                  <td className="p-3 capitalize">{product.status ?? "active"}</td>
                  <td className="p-3">{product.createdAt ? new Date(product.createdAt).toLocaleDateString() : "—"}</td>
                </tr>
              )
            })}
            {products.length === 0 && (
              <tr><td className="p-6 text-center text-text-muted" colSpan={5}>No products found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <div>
          Showing {(page - 1) * limit + 1}‑{Math.min(page * limit, total)} of {total}
        </div>
        <div className="flex gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className={cn("px-3 py-1 rounded-input border", page <= 1 && "opacity-50 cursor-not-allowed")}
          >
            Prev
          </button>
          <button
            disabled={page * limit >= total}
            onClick={() => setPage(page + 1)}
            className={cn("px-3 py-1 rounded-input border", page * limit >= total && "opacity-50 cursor-not-allowed")}
          >
            Next
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="presentation">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
            <h2 id="confirm-title" className="text-lg font-semibold">{bulkAction === "delete" ? "Delete" : "Archive"} {selectedIds.size} product(s)?</h2>
            <p className="mt-2 text-sm text-text-muted">Are you sure you want to {bulkAction} the selected products?</p>
            <div className="mt-5 flex justify-end gap-3">
              <button className="rounded-input border px-4 py-2 text-sm" onClick={() => setShowConfirm(false)}>Cancel</button>
              <button className="rounded-input bg-primary px-4 py-2 text-sm text-white" onClick={confirmAction}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
