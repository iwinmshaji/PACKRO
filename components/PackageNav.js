"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Droplets, LayoutGrid, Shirt, Backpack, Tag } from "lucide-react";
import toast from "react-hot-toast";
import { api, pad2 } from "@/lib/client";

export const TYPE_ICON = { outfits: Shirt, skincare: Droplets, other: Backpack, custom: Tag };

// Loads a package with its categories and counts
export function usePackage(id) {
  const [pkg, setPkg] = useState(null);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    try {
      setPkg(await api(`/api/packages/${id}`));
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    }
  }, [id]);
  useEffect(() => {
    reload();
  }, [reload]);
  return { pkg, error, reload };
}

// Header + tabs shared by every page inside a package
export default function PackageNav({ pkg, active }) {
  return (
    <div className="mb-8">
      <Link href="/packages" className="inline-flex items-center gap-1 text-sm text-moon/50 hover:text-moon transition-colors mt-3 lg:mt-0">
        <ChevronLeft size={16} /> All packages
      </Link>
      <div className="tag-no mt-4">Nº {pad2(pkg.number)}</div>
      <h1 className="font-serif text-3xl sm:text-4xl leading-tight truncate mt-1">{pkg.name}</h1>
      <nav className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto scroll-thin">
        <div className="inline-flex gap-1 border-b border-line w-full min-w-max">
          <Tab href={`/packages/${pkg._id}`} on={active === "overview"} icon={LayoutGrid} label="Overview" />
          {pkg.categories.map((c) => (
            <Tab
              key={c._id}
              href={`/packages/${pkg._id}/${c._id}`}
              on={active === c._id}
              icon={TYPE_ICON[c.type]}
              label={c.name}
              count={c.itemCount}
            />
          ))}
        </div>
      </nav>
    </div>
  );
}

function Tab({ href, on, icon: Icon, label, count }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2 px-3 h-10 -mb-px border-b-2 text-sm whitespace-nowrap transition-colors ${on ? "border-lavender text-moon" : "border-transparent text-moon/60 hover:text-moon"}`}
    >
      <Icon size={16} />
      {label}
      {count !== undefined && <span className={`text-xs ${on ? "text-moon/50" : "text-moon/40"}`}>{count}</span>}
    </Link>
  );
}
