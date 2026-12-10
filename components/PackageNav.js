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
    <div className="mb-7">
      <Link href="/packages" className="inline-flex items-center gap-1 text-sm text-lavender hover:text-white transition mt-3 lg:mt-0">
        <ChevronLeft size={16} /> All packages
      </Link>
      <div className="flex items-baseline gap-3 mt-3">
        <span className="outline-num text-3xl sm:text-4xl">{pad2(pkg.number)}</span>
        <h1 className="font-serif text-4xl sm:text-5xl leading-none truncate">{pkg.name}</h1>
      </div>
      <nav className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto scroll-thin">
        <div className="glass inline-flex gap-1 p-1.5 rounded-2xl">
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
      className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm whitespace-nowrap transition ${on ? "bg-lavender text-night font-semibold" : "text-moon/75 hover:bg-white/10"}`}
    >
      <Icon size={15} />
      {label}
      {count !== undefined && <span className={`text-[11px] ${on ? "text-night/60" : "text-moon/40"}`}>{count}</span>}
    </Link>
  );
}
