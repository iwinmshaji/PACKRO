"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Library as LibraryIcon, Plus, Search, Shirt, Tag } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/client";
import PackageNav, { TYPE_ICON, usePackage } from "./PackageNav";
import ItemCard from "./ItemCard";
import ItemForm, { SLOT_LABEL } from "./ItemForm";
import ConfirmDialog from "./ConfirmDialog";
import OutfitPlanner from "./OutfitPlanner";
import LibraryPicker from "./LibraryPicker";
import { Empty, Loading } from "./States";

const HINT = {
  top: "T-shirts, shirts, hoodies, jackets, sweaters",
  bottom: "Jeans, trousers, shorts, skirts",
  other: "Shoes, socks, watches, belts, accessories",
};
const PLACEHOLDER = {
  skincare: "Face wash, moisturiser, sunscreen, shampoo, perfume…",
  other: "Towel, charger, power bank, wallet, documents…",
  custom: "Add anything that belongs in this list.",
};

export default function CategoryWorkspace({ id, categoryId }) {
  const { pkg, error, reload } = usePackage(id);
  const [items, setItems] = useState(null);
  const [q, setQ] = useState("");
  const [form, setForm] = useState(null); // { item?, slot? }
  const [deleting, setDeleting] = useState(null);
  const [tab, setTab] = useState("wardrobe");
  const [picker, setPicker] = useState(null); // null | { kind? }

  const category = pkg?.categories.find((c) => c._id === categoryId);

  const load = useCallback(async () => {
    try {
      setItems(await api(`/api/items?categoryId=${categoryId}`));
    } catch (err) {
      toast.error(err.message);
      setItems([]);
    }
  }, [categoryId]);

  useEffect(() => {
    load();
    if (new URLSearchParams(window.location.search).get("tab") === "planner") setTab("planner");
  }, [load]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!items || !t) return items;
    return items.filter((i) => [i.name, i.description, i.notes].some((s) => s?.toLowerCase().includes(t)));
  }, [items, q]);

  const fromLibrary = useMemo(() => new Set((items || []).filter((i) => i.libraryItemId).map((i) => String(i.libraryItemId))), [items]);

  const imported = (added) => {
    if (!added.length) return;
    setItems((list) => [...added, ...list]);
    reload();
  };

  const saved = (item, isNew) => {
    setItems((list) => (isNew ? [item, ...list] : list.map((i) => (i._id === item._id ? item : i))));
    if (isNew) reload();
  };

  const setQuantity = async (item, n) => {
    if (n < 1 || n > 999) return;
    setItems((list) => list.map((i) => (i._id === item._id ? { ...i, quantity: n } : i)));
    try {
      await api(`/api/items/${item._id}`, { method: "PUT", body: { quantity: n } });
    } catch (err) {
      toast.error(err.message);
      setItems((list) => list.map((i) => (i._id === item._id ? { ...i, quantity: item.quantity } : i)));
    }
  };

  const remove = async () => {
    await api(`/api/items/${deleting._id}`, { method: "DELETE" });
    setItems((list) => list.filter((i) => i._id !== deleting._id));
    toast.success("Item deleted");
    reload();
  };

  if (error && !pkg) return <Empty icon={Tag} title="Not found" text={error} action={<Link href="/packages" className="btn">Back to packages</Link>} />;
  if (!pkg) return <Loading />;
  if (!category)
    return <Empty icon={Tag} title="Category not found" text="It may have been deleted." action={<Link href={`/packages/${id}`} className="btn">Back to package</Link>} />;

  const isWardrobe = category.type === "outfits";
  const Icon = TYPE_ICON[category.type];
  const card = (item) => (
    <ItemCard
      key={item._id}
      item={item}
      compact={isWardrobe}
      onEdit={() => setForm({ item })}
      onDelete={() => setDeleting(item)}
      onQuantity={(n) => setQuantity(item, n)}
    />
  );

  const searchBox = (
    <label className="glass flex items-center gap-2.5 rounded-2xl px-4 flex-1 sm:max-w-sm">
      <Search size={17} className="text-lavender shrink-0" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${category.name.toLowerCase()}…`} className="bg-transparent outline-none py-3 w-full text-sm placeholder:text-moon/40" />
    </label>
  );

  return (
    <div className="max-w-[1500px]">
      <PackageNav pkg={pkg} active={category._id} />

      {isWardrobe && (
        <div className="flex gap-2 mb-6">
          {[
            ["wardrobe", "Wardrobe", Shirt],
            ["planner", "Outfit planner", CalendarDays],
          ].map(([k, label, I]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm border transition ${tab === k ? "bg-moon text-night border-moon font-semibold" : "border-line text-moon/70 hover:bg-white/10"}`}
            >
              <I size={16} /> {label}
            </button>
          ))}
        </div>
      )}

      {items === null ? (
        <Loading label="Loading items…" />
      ) : isWardrobe && tab === "planner" ? (
        <OutfitPlanner packageId={pkg._id} wardrobe={items} onChange={reload} />
      ) : isWardrobe ? (
        <>
          <div className="flex gap-3 mb-5">
            {searchBox}
            <button className="btn-ghost" onClick={() => setPicker({})}>
              <LibraryIcon size={17} /> <span className="hidden sm:inline">Add from library</span>
            </button>
          </div>
          {/* three independent columns; side-scroll on phones */}
          <div className="flex lg:grid lg:grid-cols-3 gap-4 overflow-x-auto lg:overflow-visible snap-x snap-mandatory scroll-thin -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
            {["top", "bottom", "other"].map((slot) => {
              const col = shown.filter((i) => i.slot === slot);
              return (
                <section key={slot} className="glass rounded-3xl flex flex-col min-w-[82vw] sm:min-w-[380px] lg:min-w-0 snap-start lg:h-[calc(100dvh-300px)] lg:min-h-[480px]">
                  <header className="flex items-center justify-between p-4 pb-3 border-b border-line">
                    <div>
                      <h3 className="font-serif text-3xl leading-none">
                        {SLOT_LABEL[slot]} <span className="text-base text-moon/40 font-sans">{col.length}</span>
                      </h3>
                      <p className="text-[11px] text-moon/45 mt-1">{HINT[slot]}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button className="btn-ghost !px-2.5 !py-2" onClick={() => setPicker({ kind: slot })} title="Add from library" aria-label={`Add ${SLOT_LABEL[slot]} from library`}>
                        <LibraryIcon size={16} />
                      </button>
                      <button className="btn !px-3 !py-2" onClick={() => setForm({ slot })} aria-label={`Add to ${SLOT_LABEL[slot]}`}>
                        <Plus size={16} /> Add
                      </button>
                    </div>
                  </header>
                  <div className="flex-1 overflow-y-auto scroll-thin p-3 max-h-[65dvh] lg:max-h-none">
                    {col.length === 0 ? (
                      <button
                        onClick={() => setForm({ slot })}
                        className="w-full h-40 rounded-2xl border border-dashed border-lavender/35 text-sm text-moon/50 hover:bg-white/5 transition"
                      >
                        {q ? "No matches here" : `No ${SLOT_LABEL[slot].toLowerCase()} yet — add one`}
                      </button>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">{col.map(card)}</div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <div className="flex gap-3 mb-6">
            {searchBox}
            <button className="btn-ghost" onClick={() => setPicker({})}>
              <LibraryIcon size={17} /> <span className="hidden sm:inline">Add from library</span>
            </button>
            <button className="btn" onClick={() => setForm({})}>
              <Plus size={18} /> <span className="hidden sm:inline">Add item</span>
            </button>
          </div>
          {items.length === 0 ? (
            <Empty
              icon={Icon}
              title={`No ${category.name.toLowerCase()} items yet`}
              text={PLACEHOLDER[category.type]}
              action={
                <button className="btn" onClick={() => setForm({})}>
                  <Plus size={18} /> Add first item
                </button>
              }
            />
          ) : shown.length === 0 ? (
            <Empty icon={Search} title="Nothing matches" text={`No item matches “${q}”.`} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-4">{shown.map(card)}</div>
          )}
        </>
      )}

      <ItemForm
        open={!!form}
        onClose={() => setForm(null)}
        onSaved={saved}
        item={form?.item}
        slot={form?.slot}
        categoryId={category._id}
        categoryName={category.name}
      />
      <LibraryPicker
        open={!!picker}
        onClose={() => setPicker(null)}
        category={category}
        startKind={picker?.kind}
        existing={fromLibrary}
        onAdded={imported}
      />
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title={`Delete “${deleting?.name}”?`}
        message={isWardrobe ? "It will also be removed from any planned outfits." : "This item will be removed from the package."}
      />
    </div>
  );
}
