"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Menu,
  X,
  Scale,
  Heart,
  User as UserIcon,
  ChevronDown,
  LogOut,
  Shield,
  Star,
  Bookmark,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils/cn";
import CategoryExplore from "@/components/product/CategoryExplore";
import { useAuth } from "@/context/AuthContext";

const navLinks = [
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Compare", href: "/compare" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };

  }, []);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <>
    <header className="sticky top-0 z-50 w-full border-b border-border bg-white/90 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shadow-md shadow-primary/20">
              <span className="text-white font-extrabold text-sm">W</span>
            </div>
            <span className="font-bold text-lg text-text-primary hidden sm:block tracking-tight">
              Worthly
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-2 rounded-input text-sm font-medium transition-colors",
                  pathname === link.href || pathname.startsWith(link.href + "/")
                    ? "text-primary bg-primary/10"
                    : "text-text-secondary hover:text-text-primary hover:bg-surface-raised"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search bar (desktop) */}
          <Link
            href="/search"
            className="hidden md:flex flex-1 max-w-sm items-center gap-2 h-9 px-3 rounded-input border border-border bg-surface-raised text-text-muted text-sm hover:border-border-light transition-colors"
          >
            <Search className="h-4 w-4 flex-shrink-0" />
            <span>Search products...</span>
            <kbd className="ml-auto text-2xs bg-surface px-1.5 py-0.5 rounded border border-border">
              /
            </kbd>
          </Link>

            {/* Explore Categories button */}
            <button
              onClick={() => setShowCategories(!showCategories)}
              className="rounded-md bg-indigo-600 px-3 py-1 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Explore Product Categories
            </button>
          <div className="flex items-center gap-2">
            <Link
              href="/compare"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-input text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors"
              title="Compare Products"
            >
              <Scale className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/wishlist"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-input text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors"
              title="Saved Products"
            >
              <Heart className="h-4 w-4" />
            </Link>

            {/* Auth State */}
            {loading ? (
              <div className="h-8 w-20 rounded-pill bg-surface-raised animate-pulse" />
            ) : user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-pill bg-surface-raised border border-border hover:border-primary/50 transition-all focus:outline-none"
                  aria-label="User menu"
                >
                  <div className="h-7 w-7 rounded-full bg-primary/20 text-primary border border-primary/40 flex items-center justify-center text-xs font-bold">
                    {getInitials(user.name)}
                  </div>
                  <span className="text-xs font-medium text-text-primary max-w-[100px] truncate hidden sm:block">
                    {user.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-text-muted" />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-card bg-surface border border-border shadow-xl py-2 z-50 animate-scale-in">
                    <div className="px-4 py-2 border-b border-border">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold text-text-primary truncate">
                          {user.name}
                        </p>
                        <span
                          className={cn(
                            "text-3xs uppercase font-extrabold px-1.5 py-0.5 rounded-pill",
                            user.role === "admin"
                              ? "bg-primary text-white"
                              : "bg-surface-raised text-text-muted border border-border"
                          )}
                        >
                          {user.role}
                        </span>
                      </div>
                      <p className="text-2xs text-text-muted truncate">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      {(user.role === "admin" || user.isEnvAdmin) && (
                        <Link
                          href="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs text-primary font-semibold hover:bg-primary/10 transition-colors"
                        >
                          <Shield className="h-3.5 w-3.5" />
                          <span>Admin Panel</span>
                        </Link>
                      )}
                      <Link
                        href="/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors"
                      >
                        <UserIcon className="h-3.5 w-3.5" />
                        <span>My Profile</span>
                      </Link>
                      <Link
                        href="/dashboard/reviews"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors"
                      >
                        <Star className="h-3.5 w-3.5" />
                        <span>My Reviews</span>
                      </Link>
                      <Link
                        href="/dashboard/wishlist"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        <span>Saved Products</span>
                      </Link>
                    </div>

                    <div className="border-t border-border pt-1">
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-danger hover:bg-danger/10 transition-colors text-left"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="hidden sm:flex">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm" className="hidden sm:flex">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden h-9 w-9 flex items-center justify-center rounded-input text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface animate-fade-in">
          <div className="max-w-7xl mx-auto px-4 py-3 space-y-1">
            {/* Mobile search */}
            <Link
              href="/search"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 h-10 px-3 rounded-input border border-border bg-surface-raised text-text-muted text-sm mb-2"
            >
              <Search className="h-4 w-4" />
              Search products...
            </Link>

            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center h-10 px-3 rounded-input text-sm font-medium transition-colors",
                  pathname === link.href
                    ? "text-primary bg-primary/10"
                    : "text-text-secondary hover:text-text-primary hover:bg-surface-raised"
                )}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-2 border-t border-border mt-2 space-y-2">
              {user ? (
                <>
                  <div className="px-3 py-2 rounded-input bg-surface-raised border border-border flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-text-primary">{user.name}</p>
                      <p className="text-2xs text-text-muted">{user.email}</p>
                    </div>
                    <span className="text-3xs font-extrabold uppercase px-2 py-0.5 rounded-pill bg-primary/20 text-primary border border-primary/30">
                      {user.role}
                    </span>
                  </div>
                  {(user.role === "admin" || user.isEnvAdmin) && (
                    <Link href="/admin" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" size="sm" fullWidth className="text-primary">
                        Admin Panel
                      </Button>
                    </Link>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    fullWidth
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                    }}
                    className="text-danger"
                  >
                    Sign Out
                  </Button>

              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="secondary" size="md" fullWidth>
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    <Button variant="primary" size="md" fullWidth>
                      Sign Up
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {showCategories && <CategoryExplore />}
</>
  );
}
