"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Library, Pencil, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, pad2 } from "@/lib/client";
import PackageForm from "./PackageForm";
import ConfirmDialog from "./ConfirmDialog";
import { Empty, Loading } from "./States";

export default function Dashboard() {
  const [list, setList] = useState(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | package
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    try {
      setList(await api("/api/packages"));
    } catch (err) {
      toast.error(err.message);
      setList([]);
    }
  }, []);

  useEffect(() => {
    load();
    const open = () => setEditing("new");
    window.addEventListener("packo:new-package", open);
    // opened from another page via the dock's + button
    if (new URLSearchParams(window.location.search).get("new")) {
      setEditing("new");
      window.history.replaceState(null, "", "/packages");
    }
    return () => window.removeEventListener("packo:new-package", open);
  }, [load]);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!list || !term) return list;
    return list.filter((p) => p.name.toLowerCase().includes(term) || p.description?.toLowerCase().includes(term));
  }, [list, q]);

  const totals = useMemo(
    () => ({
      packages: list?.length || 0,
      items: list?.reduce((s, p) => s + p.totalItems, 0) || 0,
      outfits: list?.reduce((s, p) => s + p.plannedOutfits, 0) || 0,
    }),
    [list]
  );
  const nextNumber = (list?.reduce((m, p) => Math.max(m, p.number), 0) || 0) + 1;

  const remove = async () => {
    await api(`/api/packages/${deleting._id}`, { method: "DELETE" });
    toast.success("Package deleted");
    load();
  };

  return (
    <div className="max-w-[1500px]">
      <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 mt-4 lg:mt-0 mb-8">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight">Packages</h1>
          <p className="text-sm text-moon/50 mt-1 tabular-nums">
            {totals.packages} {totals.packages === 1 ? "package" : "packages"} · {totals.items} items · {totals.outfits} outfits planned
          </p>
        </div>
        <div className="flex gap-3 w-full xl:w-auto">
          <label className="field !flex items-center gap-2 !py-0 flex-1 xl:w-72">
            <Search size={16} className="text-moon/50 shrink-0" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="bg-transparent outline-none h-10 w-full text-sm placeholder:text-moon/40"
            />
          </label>
          <Link href="/library" className="btn-ghost hidden sm:inline-flex">
            <Library size={16} /> Library
          </Link>
          <button className="btn hidden sm:inline-flex" onClick={() => setEditing("new")}>
            <Plus size={16} /> New package
          </button>
        </div>
      </header>


      {list === null ? (
        <Loading label="Loading your packages…" />
      ) : list.length === 0 ? (
        <Empty
          icon={Briefcase}
          title="No packages yet"
          text="A package is one bag: your gym kit, an office week, a weekend away. Create your first one."
          action={
            <button className="btn" onClick={() => setEditing("new")}>
              <Plus size={16} /> Create package
            </button>
          }
        />
      ) : shown.length === 0 ? (
        <Empty icon={Search} title="Nothing matches" text={`No package name contains “${q}”.`} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {shown.map((p) => (
            <PackageCard key={p._id} p={p} onEdit={() => setEditing(p)} onDelete={() => setDeleting(p)} />
          ))}
        </div>
      )}

      <PackageForm
        open={!!editing}
        pkg={editing === "new" ? null : editing}
        nextNumber={nextNumber}
        onClose={() => setEditing(null)}
        onSaved={load}
      />
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title={`Delete “${deleting?.name}”?`}
        message="This removes the package with all of its items and planned outfits. This cannot be undone."
      />
    </div>
  );
}

function PackageCard({ p, onEdit, onDelete }) {
  const { outfits, skincare, other } = p.counts;
    return (
    <article className="surface rounded-2xl overflow-hidden flex flex-col">
      <Link href={`/packages/${p._id}`} className="block relative h-40">
        {p.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.coverImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-white/[.04] grid place-items-center">
            <Briefcase size={32} strokeWidth={1.5} className="text-moon/20" />
          </div>
        )}
      </Link>
      <div className="p-5 flex flex-col flex-1">
        <div className="tag-no">Nº {pad2(p.number)}</div>
        <Link href={`/packages/${p._id}`} className="mt-1">
          <h3 className="font-serif text-lg leading-snug hover:text-moon/70 transition-colors">{p.name}</h3>
        </Link>
        {p.description && <p className="text-sm text-moon/50 mt-1 line-clamp-2">{p.description}</p>}
        <p className="text-sm text-moon/70 mt-4 tabular-nums">
          {outfits} outfits · {skincare} skincare · {other} other
        </p>

        <div className="flex items-center justify-between border-t border-dashed border-line mt-4 pt-3">
          <span className="text-xs text-moon/50 tabular-nums">
            {p.plannedOutfits} planned · {new Date(p.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
          </span>
          <div className="flex gap-2">
            <button className="icon-btn !w-8 !h-8" onClick={onEdit} aria-label={`Edit ${p.name}`}>
              <Pencil size={16} />
            </button>
            <button className="icon-btn !w-8 !h-8 hover:!text-danger" onClick={onDelete} aria-label={`Delete ${p.name}`}>
              <Trash2 size={16} />
            </button>
            <Link href={`/packages/${p._id}`} className="icon-btn !w-8 !h-8" aria-label={`Open ${p.name}`}>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
