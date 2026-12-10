"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/client";

// The luggage-tag login card
export default function EntryForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const name = username.trim().toLowerCase();
    if (!/^[a-z0-9_.-]{3,24}$/.test(name)) {
      toast.error("Use 3–24 characters: letters, numbers, dot, dash or underscore.");
      return;
    }
    setBusy(true);
    try {
      await api("/api/session", { method: "POST", body: { username: name } });
      router.replace("/packages");
      router.refresh();
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto lg:pt-16 pb-4 lg:pb-0">
      {/* string */}
      <div className="hidden lg:block absolute top-0 left-1/2 w-px h-24 bg-gradient-to-b from-lavender/80 to-transparent" />
      <form
        onSubmit={submit}
        className="glass relative rounded-3xl px-6 pt-6 pb-6 sm:px-8 lg:pt-14 lg:-rotate-2 lg:[clip-path:polygon(20%_0,80%_0,100%_8%,100%_100%,0_100%,0_8%)]"
      >
        <span className="hidden lg:block absolute top-5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-night ring-[3px] ring-lavender" />
        <div className="font-display text-[10px] tracking-[0.3em] text-lantern">TAG Nº 001</div>
        <h2 className="font-serif text-3xl lg:text-4xl mt-2 leading-none">Who&apos;s packing?</h2>
        <p className="text-sm text-moon/60 mt-2">Enter a username. New names get a fresh space.</p>

        <label className="block mt-6">
          <span className="label">Username</span>
          <input
            className="field text-lg"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. ims"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={24}
          />
        </label>

        <button className="btn w-full mt-4 !py-3.5" disabled={busy}>
          {busy ? <Loader2 size={18} className="animate-spin" /> : null}
          {busy ? "Opening…" : "Open my packages"}
          {!busy && <ArrowRight size={18} />}
        </button>

        <div className="mt-6 pt-4 border-t border-dashed border-line flex justify-between text-xs text-moon/50">
          <span>No password needed</span>
          <span>Saved to your name</span>
        </div>
      </form>
    </div>
  );
}
