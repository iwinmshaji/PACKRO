"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, Pencil, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { api, formatDay, todayStr } from "@/lib/client";
import ConfirmDialog from "./ConfirmDialog";
import { Loading } from "./States";

const GROUPS = [
  ["topItemIds", "top", "Top"],
  ["bottomItemIds", "bottom", "Bottom"],
  ["otherItemIds", "other", "Others"],
];
const empty = () => ({ topItemIds: [], bottomItemIds: [], otherItemIds: [], notes: "" });

const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export default function OutfitPlanner({ packageId, wardrobe, onChange }) {
  const [outfits, setOutfits] = useState(null);
  const [date, setDate] = useState(todayStr());
  const [pick, setPick] = useState(empty());
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    try {
      setOutfits(await api(`/api/outfits?packageId=${packageId}`));
    } catch (err) {
      toast.error(err.message);
      setOutfits([]);
    }
  }, [packageId]);
  useEffect(() => {
    load();
  }, [load]);

  const bySlot = useMemo(() => {
    const m = { top: [], bottom: [], other: [] };
    for (const i of wardrobe) m[i.slot]?.push(i);
    return m;
  }, [wardrobe]);

  const grouped = useMemo(() => {
    const g = {};
    for (const o of outfits || []) (g[o.date] ||= []).push(o);
    return Object.entries(g);
  }, [outfits]);

  const plannedDays = useMemo(() => new Set((outfits || []).map((o) => o.date)), [outfits]);
  const strip = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(todayStr(), i)), []);

  const toggle = (key, id) =>
    setPick((p) => ({ ...p, [key]: p[key].includes(id) ? p[key].filter((x) => x !== id) : [...p[key], id] }));

  const reset = () => {
    setPick(empty());
    setEditingId(null);
  };

  const startEdit = (o) => {
    setEditingId(o._id);
    setDate(o.date);
    setPick({
      topItemIds: o.topItemIds.map((i) => i._id),
      bottomItemIds: o.bottomItemIds.map((i) => i._id),
      otherItemIds: o.otherItemIds.map((i) => i._id),
      notes: o.notes || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = async () => {
    if (!date) return toast.error("Pick a date.");
    if (!pick.topItemIds.length && !pick.bottomItemIds.length && !pick.otherItemIds.length)
      return toast.error("Pick at least one item for this outfit.");
    setBusy(true);
    try {
      if (editingId) await api(`/api/outfits/${editingId}`, { method: "PUT", body: { ...pick, date } });
      else await api("/api/outfits", { method: "POST", body: { ...pick, date, packageId } });
      toast.success(editingId ? "Outfit updated" : `Outfit saved for ${formatDay(date, { weekday: "long", day: "numeric", month: "short" })}`);
      reset();
      await load();
      onChange?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    await api(`/api/outfits/${deleting._id}`, { method: "DELETE" });
    toast.success("Outfit deleted");
    if (editingId === deleting._id) reset();
    await load();
    onChange?.();
  };

  if (wardrobe.length === 0)
    return (
      <div className="glass rounded-3xl p-10 text-center">
        <CalendarDays className="mx-auto text-lavender" size={30} />
        <h3 className="font-serif text-3xl mt-3">Your wardrobe is empty</h3>
        <p className="text-sm text-moon/60 mt-2">Add tops, bottoms and other pieces in the Wardrobe tab, then come back to plan outfits by date.</p>
      </div>
    );

  const count = pick.topItemIds.length + pick.bottomItemIds.length + pick.otherItemIds.length;

  return (
    <div className="grid xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-6 items-start">
      {/* builder */}
      <section className="glass rounded-3xl p-5 sm:p-6 xl:sticky xl:top-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-3xl leading-none">{editingId ? "Edit outfit" : "Build an outfit"}</h2>
          {editingId && (
            <button className="btn-ghost !py-1.5 !text-xs" onClick={reset}>
              <X size={14} /> Cancel edit
            </button>
          )}
        </div>

        <div className="mt-5">
          <span className="label">Date</span>
          <div className="flex gap-1.5 overflow-x-auto scroll-thin pb-2 -mx-1 px-1">
            {strip.map((d) => (
              <button
                key={d}
                onClick={() => setDate(d)}
                className={`shrink-0 w-12 rounded-xl py-2 text-center border transition ${d === date ? "bg-lavender text-night border-lavender" : "border-line hover:bg-white/10"}`}
              >
                <div className="text-[10px] uppercase opacity-70">{formatDay(d, { weekday: "short" })}</div>
                <div className="font-display text-base font-semibold">{formatDay(d, { day: "2-digit" })}</div>
                <div className={`mx-auto mt-1 w-1.5 h-1.5 rounded-full ${plannedDays.has(d) ? (d === date ? "bg-night" : "bg-lantern") : "bg-transparent"}`} />
              </button>
            ))}
          </div>
          <input type="date" className="field mt-2 sm:max-w-xs" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        {GROUPS.map(([key, slot, label]) => (
          <div key={key} className="mt-5">
            <span className="label">
              {label} {pick[key].length > 0 && <span className="text-lantern">· {pick[key].length} selected</span>}
            </span>
            {bySlot[slot].length === 0 ? (
              <p className="text-xs text-moon/45">Nothing in this column yet.</p>
            ) : (
              <div className="flex gap-2.5 overflow-x-auto scroll-thin pb-2">
                {bySlot[slot].map((item) => {
                  const on = pick[key].includes(item._id);
                  return (
                    <button
                      key={item._id}
                      onClick={() => toggle(key, item._id)}
                      className={`relative shrink-0 w-24 rounded-xl overflow-hidden border-2 transition text-left ${on ? "border-lantern" : "border-white/10 hover:border-lavender/60"}`}
                      aria-pressed={on}
                    >
                      <div className="aspect-square bg-night/60">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.image} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="w-full h-full grid place-items-center font-serif text-3xl text-lavender/70 bg-[radial-gradient(circle_at_30%_20%,#3a2687,#140d33)]">{item.name[0]}</span>
                        )}
                      </div>
                      <div className="text-[11px] px-1.5 py-1 truncate bg-night/70">{item.name}</div>
                      {on && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-lantern text-night grid place-items-center">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        <label className="block mt-5">
          <span className="label">Notes · optional</span>
          <input className="field" maxLength={300} value={pick.notes} onChange={(e) => setPick({ ...pick, notes: e.target.value })} placeholder="Office day, dinner after…" />
        </label>

        <button className="btn w-full mt-5 !py-3.5" onClick={save} disabled={busy}>
          {busy ? "Saving…" : `${editingId ? "Update" : "Save"} outfit for ${formatDay(date, { weekday: "short", day: "numeric", month: "short" })}`}
          {!busy && count > 0 && <span className="text-night/60 text-xs">· {count} items</span>}
        </button>
      </section>

      {/* chronological list */}
      <section>
        <h2 className="font-serif text-3xl mb-4">Planned outfits</h2>
        {outfits === null ? (
          <Loading />
        ) : grouped.length === 0 ? (
          <p className="text-sm text-moon/50 glass rounded-2xl p-5">No outfits planned yet. Pick a date and a few pieces, then save.</p>
        ) : (
          <ol className="relative border-l border-dashed border-line ml-2 space-y-6">
            {grouped.map(([day, list]) => (
              <li key={day} className="pl-5 relative">
                <span className={`absolute -left-[7px] top-1.5 w-3.5 h-3.5 rounded-[4px] ${day < todayStr() ? "bg-moon/30" : "bg-lantern"}`} />
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-2xl">{formatDay(day, { weekday: "long" })}</span>
                  <span className="text-xs text-moon/50">{formatDay(day, { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
                <div className="space-y-3 mt-2">
                  {list.map((o) => (
                    <div key={o._id} className={`glass rounded-2xl p-3.5 ${editingId === o._id ? "ring-2 ring-lantern" : ""}`}>
                      {GROUPS.map(([key, , label]) =>
                        o[key].length ? (
                          <div key={key} className="flex items-center gap-2.5 py-1">
                            <span className="text-[10px] uppercase tracking-[.15em] text-lavender w-14 shrink-0">{label}</span>
                            <div className="flex gap-1.5 flex-wrap">
                              {o[key].map((i) => (
                                <span key={i._id} className="flex items-center gap-1.5 rounded-lg bg-white/[.06] pr-2 text-xs">
                                  {i.image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={i.image} alt="" className="w-7 h-7 rounded-lg object-cover" />
                                  ) : (
                                    <span className="w-7 h-7 rounded-lg bg-violet/40 grid place-items-center">{i.name[0]}</span>
                                  )}
                                  {i.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : null
                      )}
                      {o.notes && <p className="text-xs text-moon/55 mt-1.5">{o.notes}</p>}
                      <div className="flex justify-end gap-1.5 mt-2">
                        <button className="icon-btn !w-8 !h-8" onClick={() => startEdit(o)} aria-label="Edit outfit">
                          <Pencil size={14} />
                        </button>
                        <button className="icon-btn !w-8 !h-8 hover:!text-lantern" onClick={() => setDeleting(o)} aria-label="Delete outfit">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title="Delete this outfit?"
        message={deleting ? `The outfit planned for ${formatDay(deleting.date)} will be removed. Your clothes stay in the wardrobe.` : ""}
      />
    </div>
  );
}
