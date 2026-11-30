"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/components/admin/AdminGuard";
import { cn } from "@/lib/utils/cn";
import { BarChart3, CheckCircle2, Trash2, Edit, X } from "lucide-react";

interface ProductFormProps {
  product?: any; // undefined for create, filled for edit
}

export default function ProductForm({ product }: ProductFormProps) {
  const { can } = useAdminAuth();
  const router = useRouter();
  const [name, setName] = useState(product?.name || "");
  const [description, setDescription] = useState(product?.description || "");
  const [price, setPrice] = useState(product?.price?.toString() || "");
  const [categoryId, setCategoryId] = useState(product?.categoryId?.toString() || "");
  const [featured, setFeatured] = useState(!!product?.featured);
  const [images, setImages] = useState<string[]>(product?.images || []);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [categories, setCategories] = useState<Array<any>>([]);

  // Load categories for select dropdown
  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then(setCategories);
  }, []);

  if (!can("products.view")) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setNewFiles((prev) => [...prev, ...filesArray]);
    }
  };

  const uploadNewFiles = async (): Promise<string[]> => {
    if (newFiles.length === 0) return [];
    const form = new FormData();
    newFiles.forEach((file) => form.append("files", file));
    const res = await fetch("/api/admin/upload-product-images", {
      method: "POST",
      body: form,
    });
    const data = await res.json();
    // Expected: { urls: ["/assets/products/xxx.jpg", ...] }
    return data.urls || [];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const uploadedUrls = await uploadNewFiles();
    const allImages = [...images, ...uploadedUrls];
    const payload = {
      name,
      description,
      price: parseFloat(price),
      categoryId: categoryId || null,
      featured,
      images: allImages,
    };
    const method = product ? "PUT" : "POST";
    const body = JSON.stringify({ ...(product ? { id: product._id } : {}), ...payload });
    await fetch("/api/admin/products", {
      method,
      headers: { "Content-Type": "application/json" },
      body,
    });
    router.push("/admin/products");
  };

  const removeImage = (url: string) => {
    setImages((prev) => prev.filter((u) => u !== url));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium mb-1">Name</label>
        <input
          className="w-full rounded-input border px-3 py-1.5"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          className="w-full rounded-input border px-3 py-1.5"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Price</label>
          <input
            type="number"
            step="0.01"
            className="w-full rounded-input border px-3 py-1.5"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            className="w-full rounded-input border px-3 py-1.5"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">-- None --</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="featured"
          checked={featured}
          onChange={(e) => setFeatured(e.target.checked)}
        />
        <label htmlFor="featured" className="text-sm">Featured product</label>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Images</label>
        <div className="grid grid-cols-3 gap-2 mb-2">
          {images.map((url) => (
            <div key={url} className="relative">
              <img src={url} alt="" className="w-full h-24 object-cover rounded" />
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="absolute top-0 right-0 bg-black/50 text-white rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
        <input type="file" multiple onChange={handleFileChange} />
      </div>
      <button
        type="submit"
        className={cn(
          "inline-flex items-center gap-1.5 px-4 py-2 rounded-input bg-primary text-white font-medium hover:bg-primary-dark"
        )}
      >
        {product ? "Update" : "Create"} Product
      </button>
    </form>
  );
}
