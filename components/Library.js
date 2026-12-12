"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Images, Library as LibraryIcon, Pencil, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, nameFromFile, uploadImage } from "@/lib/client";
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
  const [bulk, setBulk] = useState(null); // { done, total } while uploading
  const bulkInput = useRef(null);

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

  // Pick many photos at once: each one becomes its own item in the current section
  const addPhotos = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = "";
    if (!files.length) return;
    const section = kind;
    const label = KIND_LABEL[section].replace(/s$/, "").toLowerCase();
    const added = [];
    let failed = 0;
    setBulk({ done: 0, total: files.length });
    // three uploads at a time: much faster than one by one, without flooding the server
    let next = 0;
    let done = 0;
    const worker = async () => {
      while (next < files.length) {
        const i = next++;
        try {
          const image = await uploadImage(files[i]);
          const name = nameFromFile(files[i].name, `New ${label} ${i + 1}`);
          const item = await api("/api/library", { method: "POST", body: { kind: section, name, image } });
          added.push(item);
          setList((l) => [item, ...l]);
        } catch {
          failed++;
        }
        setBulk({ done: ++done, total: files.length });
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    setBulk(null);
    if (added.length) toast.success(`Added ${added.length} ${added.length === 1 ? "item" : "items"}. Click an item to rename it`);
    if (failed) toast.error(`${failed} ${failed === 1 ? "photo" : "photos"} could not be uploaded`);
  };

  const remove = async () => {
    await api(`/api/library/${deleting._id}`, { method: "DELETE" });
    setList((l) => l.filter((i) => i._id !== deleting._id));
    toast.success("Removed from library");
  };

  return (
    <div className="max-w-[1500px]">
      <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 mt-4 lg:mt-0">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight">Library</h1>
          <p className="text-sm text-moon/50 mt-1 max-w-xl">Save an item once with its photo, then add it to any package</p>
        </div>
        <div className="flex gap-3 w-full xl:w-auto">
          <label className="field !flex items-center gap-2 !py-0 flex-1 xl:w-72">
            <Search size={16} className="text-moon/50 shrink-0" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="bg-transparent outline-none h-10 w-full text-sm placeholder:text-moon/40" />
          </label>
          <button className="btn-ghost" onClick={() => bulkInput.current?.click()} disabled={!!bulk}>
            <Images size={16} />
            <span className="hidden sm:inline">{bulk ? `Uploading ${bulk.done} of ${bulk.total}` : "Add photos"}</span>
          </button>
          <button className="btn" onClick={() => setForm({})}>
            <Plus size={16} /> <span className="hidden sm:inline">Add item</span>
          </button>
          <input ref={bulkInput} type="file" accept="image/*" multiple className="hidden" onChange={addPhotos} />
        </div>
      </header>

      <nav className="mt-8 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto scroll-thin">
        <div className="inline-flex gap-1 border-b border-line w-full min-w-max">
          {LIBRARY_KINDS.map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`flex items-center gap-2 px-3 h-10 -mb-px border-b-2 text-sm whitespace-nowrap transition-colors ${kind === k ? "border-lavender text-moon" : "border-transparent text-moon/60 hover:text-moon"}`}
            >
              {KIND_LABEL[k]}
              <span className={`text-xs ${kind === k ? "text-moon/50" : "text-moon/40"}`}>{counts[k]}</span>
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
                <Plus size={16} /> Add {KIND_LABEL[kind].toLowerCase()}
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-4">
          {shown.map((item) => (
            <article key={item._id} className="surface rounded-2xl overflow-hidden">
              <button onClick={() => setForm({ item })} className="block w-full relative aspect-square bg-night/50" aria-label={`Edit ${item.name}`}>
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <span className="absolute inset-0 grid place-items-center font-serif text-3xl text-moon/30 bg-white/[.04]">
                    {item.name[0]?.toUpperCase()}
                  </span>
                )}
              </button>
              <div className="p-3 sm:p-4">
                <h4 className="font-medium leading-snug line-clamp-2 break-words" title={item.name}>{item.name}</h4>
                {item.description && <p className="text-xs text-moon/55 mt-1 line-clamp-1">{item.description}</p>}
                <div className="flex justify-end gap-2 mt-3">
                  <button className="icon-btn !w-8 !h-8" onClick={() => setForm({ item })} aria-label={`Edit ${item.name}`}>
                    <Pencil size={16} />
                  </button>
                  <button className="icon-btn !w-8 !h-8 hover:!text-danger" onClick={() => setDeleting(item)} aria-label={`Delete ${item.name}`}>
                    <Trash2 size={16} />
                  </button>
                </div>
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
