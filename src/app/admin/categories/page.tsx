"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAdminAuth } from "@/components/admin/AdminGuard";
import { cn } from "@/lib/utils/cn";
import { BarChart3, CheckCircle2, Trash2 } from "lucide-react";

export default function CategoriesPage() {
  const { can } = useAdminAuth();
  const [categories, setCategories] = useState<Array<{ _id: string; name: string }>>([]);
  const [newName, setNewName] = useState("");

  const fetchCategories = async () => {
    const res = await fetch("/api/admin/categories");
    const data = await res.json();
    setCategories(data);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = async () => {
    if (!newName) return;
    await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    setNewName("");
    fetchCategories();
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/admin/categories", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    fetchCategories();
  };

  if (!can("categories.view")) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Manage Categories</h1>
      <div className="flex gap-2 items-center">
        <input
          className="rounded-input border px-3 py-1.5"
          placeholder="New category name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button
          className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-input bg-primary text-white text-sm font-medium hover:bg-primary-dark")}
          onClick={handleAdd}
        >
          Add
        </button>
      </div>
      <ul className="grid gap-2">
        {categories.map((c) => (
          <li key={c._id} className="flex items-center justify-between border p-2 rounded">
            <span>{c.name}</span>
            <button
              className="inline-flex items-center gap-1 text-red-600 hover:text-red-800"
              onClick={() => handleDelete(c._id)}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
