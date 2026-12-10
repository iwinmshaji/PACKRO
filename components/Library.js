"use client";
import { useEffect, useMemo, useState } from "react";
import { Library as LibraryIcon, Pencil, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/client";
import { KIND_HINT, KIND_LABEL, LIBRARY_KINDS } from "@/lib/kinds";
import LibraryForm from "./LibraryForm";
import ConfirmDialog from "./ConfirmDialog";
import { Empty, Loading } from "./States";

export default function Library() {
  const [list, setList] = useState(null);
  const [kind, setKind] = useState("top");
  const [q, setQ] = useState("");
  const [form, setForm] = useState(null); // { item? }
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    api("/api/library")
      .then(setList)
      .catch((err) => {
        toast.error(err.message);
        setList([]);
      });
  }, []);

  const counts = useMemo(() => Object.fromEntries(LIBRARY_KINDS.map((k) => [k, (list || []).filter((i) => i.kind === k).length])), [list]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (list || []).filter((i) => i.kind === kind && (!t || [i.name, i.description, i.notes].some((s) => s?.toLowerCase().includes(t))));
  }, [list, kind, q]);

  const saved = (item, isNew) => {
    setList((l) => (isNew ? [item, ...l] : l.map((i) => (i._id === item._id ? item : i))));
    setKind(item.kind);
  };

  const remove = async () => {
    await api(`/api/library/${deleting._id}`, { method: "DELETE" });
    setList((l) => l.filter((i) => i._id !== deleting._id));
    toast.success("Removed from library");
  };

  return (
    <div className="max-w-[1500px]">
      <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 mt-4 lg:mt-0">
        <div>
          <div className="eyebrow">Library</div>
          <h1 className="font-serif text-[44px] sm:text-6xl leading-none mt-2">Your items</h1>
          <p className="text-sm text-moon/60 mt-2 max-w-xl">
            Add your clothes and essentials once, with photos. Then pull them into any package with “Add from library”.
          </p>
        </div>
        <div className="flex gap-3 w-full xl:w-auto">
          <label className="glass flex items-center gap-2.5 rounded-2xl px-4 flex-1 xl:w-72">
            <Search size={17} className="text-lavender shrink-0" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search library…" className="bg-transparent outline-none py-3 w-full text-sm placeholder:text-moon/40" />
          </label>
          <button className="btn" onClick={() => setForm({})}>
            <Plus size={18} /> <span className="hidden sm:inline">Add item</span>
          </button>
        </div>
      </header>

      <nav className="mt-7 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto scroll-thin">
        <div className="glass inline-flex gap-1 p-1.5 rounded-2xl">
          {LIBRARY_KINDS.map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm whitespace-nowrap transition ${kind === k ? "bg-lavender text-night font-semibold" : "text-moon/75 hover:bg-white/10"}`}
            >
              {KIND_LABEL[k]}
              <span className={`text-[11px] ${kind === k ? "text-night/60" : "text-moon/40"}`}>{counts[k]}</span>
            </button>
          ))}
        </div>
      </nav>

      {list === null ? (
        <Loading label="Loading your library…" />
      ) : shown.length === 0 ? (
        <Empty
          icon={LibraryIcon}
          title={q ? "Nothing matches" : `No ${KIND_LABEL[kind].toLowerCase()} yet`}
          text={q ? `No item matches “${q}”.` : KIND_HINT[kind]}
          action={
            !q && (
              <button className="btn" onClick={() => setForm({})}>
                <Plus size={18} /> Add {KIND_LABEL[kind].toLowerCase()}
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-4">
          {shown.map((item) => (
            <article key={item._id} className="glass rise rounded-2xl overflow-hidden">
              <button onClick={() => setForm({ item })} className="block w-full relative aspect-square bg-night/50" aria-label={`Edit ${item.name}`}>
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <span className="absolute inset-0 grid place-items-center font-serif text-6xl text-lavender/40 bg-[radial-gradient(circle_at_30%_20%,#3a2687,#140d33)]">
                    {item.name[0]?.toUpperCase()}
                  </span>
                )}
              </button>
              <div className="p-3.5 flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate" title={item.name}>{item.name}</h4>
                  {item.description && <p className="text-xs text-moon/55 mt-0.5 line-clamp-1">{item.description}</p>}
                </div>
                <button className="icon-btn !w-7 !h-7 shrink-0" onClick={() => setForm({ item })} aria-label={`Edit ${item.name}`}>
                  <Pencil size={13} />
                </button>
                <button className="icon-btn !w-7 !h-7 shrink-0 hover:!text-lantern" onClick={() => setDeleting(item)} aria-label={`Delete ${item.name}`}>
                  <Trash2 size={13} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <LibraryForm open={!!form} item={form?.item} kind={kind} onClose={() => setForm(null)} onSaved={saved} />
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title={`Remove “${deleting?.name}”?`}
        message="It will be removed from your library. Packages that already have it keep their copy."
        confirmLabel="Remove"
      />
    </div>
  );
}
