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
  outfits: "Tops, bottoms and the rest, plus a day-by-day outfit planner.",
  skincare: "Face wash, moisturiser, sunscreen, hair care, perfume.",
  other: "Chargers, wallet, documents, headphones and the small stuff.",
};
const ACCENT = { outfits: "bg-violet", skincare: "bg-lantern", other: "bg-water", custom: "bg-lavender" };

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
      <section className="glass rounded-[28px] overflow-hidden grid md:grid-cols-[1.1fr_1fr]">
        <div className="relative min-h-[220px] md:min-h-[300px]">
          {pkg.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pkg.coverImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,#7b4dff_0%,#2a1a66_45%,#140d33_100%)] grid place-items-center">
              <Briefcase size={56} className="text-lavender/35" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-night/40" />
        </div>
        <div className="p-6 sm:p-8 flex flex-col">
          <div className="eyebrow">Package {pad2(pkg.number)}</div>
          <p className="text-moon/70 mt-3 leading-relaxed">{pkg.description || "No description yet."}</p>
          <div className="text-xs text-moon/45 mt-2">
            Created {new Date(pkg.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          </div>
          <div className="grid grid-cols-3 gap-3 mt-6">
            <Stat value={pkg.totalItems} label="items" />
            <Stat value={pkg.plannedOutfits} label="outfits planned" />
            <Stat value={pkg.categories.length} label="categories" />
          </div>
          <div className="flex gap-2 mt-auto pt-6">
            <button className="btn-ghost" onClick={() => setEditing(true)}>
              <Pencil size={15} /> Edit
            </button>
            <button className="btn-ghost hover:!text-lantern" onClick={() => setDeleting(true)}>
              <Trash2 size={15} /> Delete
            </button>
            {outfitsCat && (
              <Link href={`/packages/${pkg._id}/${outfitsCat._id}?tab=planner`} className="btn ml-auto">
                <CalendarDays size={16} /> Plan outfits
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* the three workspaces */}
      <h2 className="font-serif text-3xl mt-10 mb-4">Workspaces</h2>
      <div className="grid sm:grid-cols-3 gap-4">
        {main.map((c, i) => {
          const Icon = TYPE_ICON[c.type];
          return (
            <Link
              key={c._id}
              href={`/packages/${pkg._id}/${c._id}`}
              className="glass rise group rounded-3xl p-6 hover:bg-white/[.06] transition relative overflow-hidden"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className={`absolute top-0 left-6 right-6 h-1 rounded-b ${ACCENT[c.type]}`} />
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-2xl bg-white/10 grid place-items-center text-lavender">
                  <Icon size={22} />
                </div>
                <span className="font-display text-3xl font-semibold">{pad2(c.itemCount)}</span>
              </div>
              <h3 className="font-serif text-[34px] leading-none mt-5">{c.name}</h3>
              <p className="text-sm text-moon/55 mt-2 min-h-10">{BLURB[c.type]}</p>
              <div className="flex items-center gap-1.5 text-sm text-lavender mt-4 group-hover:gap-3 transition-all">
                Open <ArrowRight size={15} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* custom categories */}
      <div className="flex items-end justify-between mt-10 mb-4">
        <h2 className="font-serif text-3xl">Your categories</h2>
        <button className="btn-ghost !py-2" onClick={() => setCatModal("new")}>
          <Plus size={16} /> Add category
        </button>
      </div>
      {custom.length === 0 ? (
        <p className="text-sm text-moon/50">Need a separate list, like Electronics or Gym gear? Add your own category.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {custom.map((c) => (
            <div key={c._id} className="glass rounded-2xl p-4 flex items-center gap-3">
              <Link href={`/packages/${pkg._id}/${c._id}`} className="flex-1 min-w-0">
                <div className="font-serif text-2xl leading-tight truncate hover:text-lavender">{c.name}</div>
                <div className="text-xs text-moon/50">{c.itemCount} items</div>
              </Link>
              <button className="icon-btn !w-8 !h-8" onClick={() => setCatModal(c)} aria-label={`Rename ${c.name}`}>
                <Pencil size={14} />
              </button>
              <button className="icon-btn !w-8 !h-8 hover:!text-lantern" onClick={() => setCatDeleting(c)} aria-label={`Delete ${c.name}`}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* item overview */}
      <h2 className="font-serif text-3xl mt-10 mb-4">Recently added</h2>
      {pkg.recentItems.length === 0 ? (
        <p className="text-sm text-moon/50">Nothing packed yet. Open a workspace and add your first item.</p>
      ) : (
        <div className="flex gap-3 overflow-x-auto scroll-thin pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {pkg.recentItems.map((it) => (
            <Link key={it._id} href={`/packages/${pkg._id}/${it.categoryId}`} className="glass rounded-2xl p-2 w-32 shrink-0 hover:bg-white/[.06] transition">
              <div className="aspect-square rounded-xl overflow-hidden bg-night/50 grid place-items-center">
                {it.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-serif text-4xl text-lavender/50">{it.name[0]}</span>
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
    <div className="rounded-2xl bg-white/[.05] border border-line px-3 py-3">
      <div className="font-display text-2xl font-semibold">{pad2(value)}</div>
      <div className="text-[11px] text-moon/55 mt-0.5">{label}</div>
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
