"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Library, Pencil, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, pad2 } from "@/lib/client";
import PackageForm from "./PackageForm";
import ConfirmDialog from "./ConfirmDialog";
import { Empty, Loading } from "./States";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export default function Dashboard({ username }) {
  const [list, setList] = useState(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | package
  const [deleting, setDeleting] = useState(null);
  const [hello, setHello] = useState("Hello");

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
    setHello(greeting());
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
      <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 mt-4 lg:mt-0">
        <div>
          <div className="eyebrow">Your packages</div>
          <h1 className="font-serif text-[44px] sm:text-6xl lg:text-7xl leading-none mt-2">
            {hello}, <i className="text-lavender">{username}.</i>
          </h1>
        </div>
        <div className="flex gap-3 w-full xl:w-auto">
          <label className="glass flex items-center gap-2.5 rounded-2xl px-4 flex-1 xl:w-80">
            <Search size={17} className="text-lavender shrink-0" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search packages…"
              className="bg-transparent outline-none py-3 w-full text-sm placeholder:text-moon/40"
            />
          </label>
          <Link href="/library" className="btn-ghost hidden sm:inline-flex">
            <Library size={17} /> Library
          </Link>
          <button className="btn hidden sm:inline-flex" onClick={() => setEditing("new")}>
            <Plus size={18} /> New package
          </button>
        </div>
      </header>

      <div className="flex gap-7 my-7 text-sm text-moon/60">
        <span><b className="font-display text-2xl text-white mr-2 font-semibold">{pad2(totals.packages)}</b>packages</span>
        <span><b className="font-display text-2xl text-white mr-2 font-semibold">{pad2(totals.items)}</b>items</span>
        <span className="hidden sm:inline"><b className="font-display text-2xl text-white mr-2 font-semibold">{pad2(totals.outfits)}</b>outfits planned</span>
      </div>

      {list === null ? (
        <Loading label="Loading your packages…" />
      ) : list.length === 0 ? (
        <Empty
          icon={Briefcase}
          title="No packages yet"
          text="A package is one bag: your gym kit, an office week, a weekend away. Create your first one."
          action={
            <button className="btn" onClick={() => setEditing("new")}>
              <Plus size={18} /> Create package
            </button>
          }
        />
      ) : shown.length === 0 ? (
        <Empty icon={Search} title="Nothing matches" text={`No package name contains “${q}”.`} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5 gap-5 items-start">
          {shown.map((p, i) => (
            <PackageCard key={p._id} p={p} index={i} onEdit={() => setEditing(p)} onDelete={() => setDeleting(p)} />
          ))}
          {!q && (
            <button
              onClick={() => setEditing("new")}
              className="hidden sm:flex rounded-[26px] min-h-[360px] border-[1.5px] border-dashed border-lavender/45 bg-violet/10 hover:bg-violet/15 transition flex-col items-center justify-center gap-3 text-center xl:[&:nth-child(even)]:mt-12"
            >
              <span className="w-14 h-14 rounded-2xl bg-lavender text-night grid place-items-center">
                <Plus size={24} />
              </span>
              <span className="font-serif text-3xl leading-tight">Start a new<br />package</span>
              <span className="text-xs text-lavender/70">Package {pad2(nextNumber)}</span>
            </button>
          )}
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

function PackageCard({ p, index, onEdit, onDelete }) {
  const { outfits, skincare, other } = p.counts;
  const total = p.totalItems || 1;
  return (
    <article
      className="glass rise group rounded-[26px] overflow-hidden xl:[&:nth-child(even)]:mt-12"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <Link href={`/packages/${p._id}`} className="block relative h-44 sm:h-48">
        {p.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.coverImage} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition duration-500" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,#7b4dff_0%,#2a1a66_45%,#140d33_100%)] grid place-items-center">
            <Briefcase size={42} className="text-lavender/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-night/90" />
        <span className="absolute top-3.5 right-3.5 chip !bg-night/60 !text-moon">
          {new Date(p.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
        </span>
        <span className="outline-num absolute left-4 -bottom-3 text-6xl">{pad2(p.number)}</span>
      </Link>
      <div className="px-5 pt-6 pb-5">
        <Link href={`/packages/${p._id}`}>
          <h3 className="font-serif text-[30px] leading-[1.05] hover:text-lavender transition">{p.name}</h3>
        </Link>
        {p.description && <p className="text-[13px] text-moon/60 mt-1.5 line-clamp-2">{p.description}</p>}

        <div className="flex gap-1 mt-4 h-1.5" title="Outfits · Skincare · Other">
          {p.totalItems === 0 ? (
            <span className="flex-1 rounded bg-white/10" />
          ) : (
            <>
              {outfits > 0 && <span className="rounded bg-violet" style={{ flex: outfits / total }} />}
              {skincare > 0 && <span className="rounded bg-lantern" style={{ flex: skincare / total }} />}
              {other > 0 && <span className="rounded bg-water" style={{ flex: other / total }} />}
            </>
          )}
        </div>
        <div className="flex justify-between text-[11px] text-moon/55 mt-2">
          <span>{outfits} outfits</span>
          <span>{skincare} skincare</span>
          <span>{other} other</span>
        </div>

        <div className="flex items-center justify-between border-t border-dashed border-line mt-4 pt-3">
          <span className="text-xs text-moon/60">
            {p.totalItems} items · {p.plannedOutfits} planned
          </span>
          <div className="flex gap-1.5">
            <button className="icon-btn !w-8 !h-8" onClick={onEdit} aria-label={`Edit ${p.name}`}>
              <Pencil size={14} />
            </button>
            <button className="icon-btn !w-8 !h-8 hover:!text-lantern" onClick={onDelete} aria-label={`Delete ${p.name}`}>
              <Trash2 size={14} />
            </button>
            <Link href={`/packages/${p._id}`} className="icon-btn !w-8 !h-8 !bg-lavender !text-night" aria-label={`Open ${p.name}`}>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
