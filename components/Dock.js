"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Briefcase, Library, LogOut, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/client";

// Desktop: floating rail on the left. Mobile: top bar + bottom dock.
export default function Dock({ username }) {
  const router = useRouter();
  const path = usePathname();
  const onDashboard = path === "/packages";

  const logout = async () => {
    try {
      await api("/api/session", { method: "DELETE" });
      router.replace("/");
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const newPackage = () => {
    if (onDashboard) window.dispatchEvent(new Event("packo:new-package"));
    else router.push("/packages?new=1");
  };

  const initial = username[0]?.toUpperCase();

  return (
    <>
      {/* desktop rail */}
      <nav className="glass hidden lg:flex fixed left-6 top-6 bottom-6 w-[76px] rounded-[26px] flex-col items-center py-6 gap-3 z-40">
        <Link href="/packages" className="mark text-[22px] mb-4" aria-label="PACKO home">
          P<span className="moon" />
        </Link>
        <Link
          href="/packages"
          title="Packages"
          className={`w-12 h-12 rounded-2xl grid place-items-center transition ${path.startsWith("/packages") ? "bg-lavender text-night" : "text-lavender hover:bg-white/10"}`}
        >
          <Briefcase size={19} />
        </Link>
        <Link
          href="/library"
          title="Library"
          className={`w-12 h-12 rounded-2xl grid place-items-center transition ${path.startsWith("/library") ? "bg-lavender text-night" : "text-lavender hover:bg-white/10"}`}
        >
          <Library size={19} />
        </Link>
        <button title="New package" onClick={newPackage} className="w-12 h-12 rounded-2xl grid place-items-center text-lavender hover:bg-white/10 transition">
          <Plus size={20} />
        </button>
        <div className="flex-1" />
        <button title="Log out" onClick={logout} className="w-12 h-12 rounded-2xl grid place-items-center text-lavender hover:bg-white/10 transition">
          <LogOut size={19} />
        </button>
        <div title={username} className="w-11 h-11 rounded-xl bg-lantern text-night grid place-items-center font-bold">
          {initial}
        </div>
      </nav>

      {/* mobile top bar */}
      <header className="lg:hidden flex items-center justify-between px-4 pt-5">
        <Link href="/packages" className="mark text-2xl" aria-label="PACKO home">
          PACK<span className="moon" />
        </Link>
        <div className="flex items-center gap-2 text-sm text-moon/70">
          <span className="max-w-[120px] truncate">{username}</span>
          <div className="w-9 h-9 rounded-xl bg-lantern text-night grid place-items-center font-bold">{initial}</div>
        </div>
      </header>

      {/* mobile bottom dock */}
      <nav className="glass lg:hidden fixed left-4 right-4 bottom-4 z-40 rounded-[22px] flex items-center justify-around px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <Link href="/packages" className={`w-12 h-12 rounded-2xl grid place-items-center ${onDashboard ? "bg-lavender text-night" : "text-lavender"}`} aria-label="Packages">
          <Briefcase size={20} />
        </Link>
        <Link href="/library" className={`w-12 h-12 rounded-2xl grid place-items-center ${path.startsWith("/library") ? "bg-lavender text-night" : "text-lavender"}`} aria-label="Library">
          <Library size={20} />
        </Link>
        <button onClick={newPackage} className="w-14 h-14 -mt-8 rounded-2xl grid place-items-center bg-lantern text-night shadow-lg shadow-lantern/30" aria-label="New package">
          <Plus size={24} />
        </button>
        <button onClick={logout} className="w-12 h-12 rounded-2xl grid place-items-center text-lavender" aria-label="Log out">
          <LogOut size={20} />
        </button>
      </nav>
    </>
  );
}
