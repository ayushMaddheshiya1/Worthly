"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import ProductForm from "@/components/admin/ProductForm"
import { cn } from "@/lib/utils/cn"

export default function EditProductPage() {
  const router = useRouter()
  const { id } = useParams() as { id: string }
  const [product, setProduct] = useState<any>(null)

  useEffect(() => {
    if (!id) return
    // Fetch all products then find the one we need
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((list) => {
        const found = list.find((p: any) => p._id === id)
        setProduct(found)
      })
  }, [id])

  if (!product) {
    return (
      <div className={cn("flex items-center justify-center h-64")}>Loading…</div>
    )
  }

  return <ProductForm product={product} />
}
