"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, Pencil, Plus, Trash2, Briefcase } from "lucide-react";
import toast from "react-hot-toast";
import { api, pad2 } from "@/lib/client";
import PackageNav, { TYPE_ICON, usePackage } from "./PackageNav";
import PackageForm from "./PackageForm";
import ConfirmDialog from "./ConfirmDialog";
import Modal from "./Modal";
import { Empty, Loading } from "./States";

const BLURB = {
  outfits: "Tops, bottoms and the rest, plus a day-by-day outfit planner",
  skincare: "Face wash, moisturiser, sunscreen, hair care, perfume",
  other: "Chargers, wallet, documents, headphones and the small stuff",
};

export default function PackageOverview({ id }) {
  const router = useRouter();
  const { pkg, error, reload } = usePackage(id);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [catModal, setCatModal] = useState(null); // null | "new" | category
  const [catDeleting, setCatDeleting] = useState(null);

  if (error && !pkg) return <Empty icon={Briefcase} title="Package not found" text={error} action={<Link href="/packages" className="btn">Back to packages</Link>} />;
  if (!pkg) return <Loading label="Opening package…" />;

  const main = pkg.categories.filter((c) => c.type !== "custom");
  const custom = pkg.categories.filter((c) => c.type === "custom");
  const outfitsCat = main.find((c) => c.type === "outfits");

  return (
    <div className="max-w-[1300px]">
      <PackageNav pkg={pkg} active="overview" />

      {/* hero */}
      <section className="surface rounded-2xl overflow-hidden grid md:grid-cols-[1.1fr_1fr]">
        <div className="relative min-h-[220px] md:min-h-[300px]">
          {pkg.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pkg.coverImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-white/[.04] grid place-items-center">
              <Briefcase size={32} strokeWidth={1.5} className="text-moon/20" />
            </div>
          )}
        </div>
        <div className="p-6 sm:p-8 flex flex-col">
          <p className="text-moon/70 leading-relaxed">{pkg.description || "No description yet."}</p>
          <div className="text-xs text-moon/50 mt-2">
            Created {new Date(pkg.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          </div>
          <div className="grid grid-cols-3 gap-3 mt-6">
            <Stat value={pkg.totalItems} label="items" />
            <Stat value={pkg.plannedOutfits} label="outfits planned" />
            <Stat value={pkg.categories.length} label="categories" />
          </div>
          <div className="flex flex-wrap gap-2 mt-auto pt-6">
            <button className="btn-ghost" onClick={() => setEditing(true)}>
              <Pencil size={16} /> Edit
            </button>
            <button className="btn-ghost hover:!text-danger" onClick={() => setDeleting(true)}>
              <Trash2 size={16} /> Delete
            </button>
            {outfitsCat && (
              <Link href={`/packages/${pkg._id}/${outfitsCat._id}?tab=planner`} className="btn ml-auto whitespace-nowrap">
                <CalendarDays size={16} /> Plan outfits
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* the three workspaces */}
      <h2 className="font-serif text-xl mt-12 mb-4">Workspaces</h2>
      <div className="grid sm:grid-cols-3 gap-4">
        {main.map((c) => {
          const Icon = TYPE_ICON[c.type];
          return (
            <Link
              key={c._id}
              href={`/packages/${pkg._id}/${c._id}`}
              className="surface rounded-2xl p-5 hover:bg-white/[.03] transition-colors"
            >
              <div className="flex items-center gap-2 text-moon/50">
                <Icon size={16} />
                <h3 className="text-sm text-moon">{c.name}</h3>
                <ArrowRight size={16} className="ml-auto" />
              </div>
              <div className="text-3xl font-medium tabular-nums mt-4">{c.itemCount}</div>
              <p className="text-sm text-moon/50 mt-1">{BLURB[c.type]}</p>
            </Link>
          );
        })}
      </div>

      {/* custom categories */}
      <div className="flex items-end justify-between mt-10 mb-4">
        <h2 className="font-serif text-xl">Your categories</h2>
        <button className="btn-ghost !py-2" onClick={() => setCatModal("new")}>
          <Plus size={16} /> Add category
        </button>
      </div>
      {custom.length === 0 ? (
        <p className="text-sm text-moon/50">Need a separate list, like Electronics or Gym gear? Add your own category.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {custom.map((c) => (
            <div key={c._id} className="surface rounded-2xl p-4 flex items-center gap-3">
              <Link href={`/packages/${pkg._id}/${c._id}`} className="flex-1 min-w-0">
                <div className="font-serif text-lg leading-tight truncate hover:text-moon/50">{c.name}</div>
                <div className="text-xs text-moon/50">{c.itemCount} items</div>
              </Link>
              <button className="icon-btn !w-8 !h-8" onClick={() => setCatModal(c)} aria-label={`Rename ${c.name}`}>
                <Pencil size={16} />
              </button>
              <button className="icon-btn !w-8 !h-8 hover:!text-danger" onClick={() => setCatDeleting(c)} aria-label={`Delete ${c.name}`}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* item overview */}
      <h2 className="font-serif text-xl mt-12 mb-4">Recently added</h2>
      {pkg.recentItems.length === 0 ? (
        <p className="text-sm text-moon/50">Nothing packed yet. Open a workspace and add your first item.</p>
      ) : (
        <div className="flex gap-3 overflow-x-auto scroll-thin pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {pkg.recentItems.map((it) => (
            <Link key={it._id} href={`/packages/${pkg._id}/${it.categoryId}`} className="surface rounded-2xl p-2 w-32 shrink-0 hover:bg-white/[.06] transition-colors">
              <div className="aspect-square rounded-xl overflow-hidden bg-night/50 grid place-items-center">
                {it.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-serif text-3xl text-moon/30">{it.name[0]}</span>
                )}
              </div>
              <div className="text-xs mt-2 px-1 truncate">{it.name}</div>
            </Link>
          ))}
        </div>
      )}

      <PackageForm open={editing} pkg={pkg} onClose={() => setEditing(false)} onSaved={reload} />
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title={`Delete “${pkg.name}”?`}
        message="This removes the package with all of its items and planned outfits. This cannot be undone."
        onConfirm={async () => {
          await api(`/api/packages/${pkg._id}`, { method: "DELETE" });
          toast.success("Package deleted");
          router.replace("/packages");
        }}
      />
      <CategoryForm open={!!catModal} category={catModal === "new" ? null : catModal} packageId={pkg._id} onClose={() => setCatModal(null)} onSaved={reload} />
      <ConfirmDialog
        open={!!catDeleting}
        onClose={() => setCatDeleting(null)}
        title={`Delete “${catDeleting?.name}”?`}
        message={`The category and its ${catDeleting?.itemCount || 0} items will be removed.`}
        onConfirm={async () => {
          await api(`/api/categories/${catDeleting._id}`, { method: "DELETE" });
          toast.success("Category deleted");
          reload();
        }}
      />
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="rounded-xl bg-white/[.03] border border-line px-3 py-3">
      <div className="text-2xl font-medium tabular-nums">{value}</div>
      <div className="text-xs text-moon/50 mt-1">{label}</div>
    </div>
  );
}

function CategoryForm({ open, category, packageId, onClose, onSaved }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [lastOpen, setLastOpen] = useState(false);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) setName(category?.name || "");
  }

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Give the category a name.");
    setBusy(true);
    try {
      if (category) await api(`/api/categories/${category._id}`, { method: "PUT", body: { name } });
      else await api(`/api/packages/${packageId}/categories`, { method: "POST", body: { name } });
      toast.success(category ? "Category renamed" : "Category added");
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={category ? "Rename category" : "New category"} eyebrow="Custom category">
      <form onSubmit={submit}>
        <label className="block">
          <span className="label">Name</span>
          <input className="field" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Electronics, Gym gear, Snacks…" />
        </label>
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn" disabled={busy}>
            {busy ? "Saving…" : category ? "Save" : "Add category"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
