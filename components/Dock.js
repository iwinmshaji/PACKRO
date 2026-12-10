"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Briefcase, Library, LogOut, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/client";

const NAV = [
  { href: "/packages", label: "Packages", icon: Briefcase },
  { href: "/library", label: "Library", icon: Library },
];

// Desktop: sidebar. Mobile: top bar + bottom bar.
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
      {/* desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col bg-[#090b11]/95 border-r border-line px-3 py-5 z-40">
        <Link href="/packages" className="mark text-xl px-3 mb-8" aria-label="PACKO home">
          PACK<span className="moon" />
        </Link>
        <nav className="flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const on = path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 h-9 px-3 rounded-lg text-sm transition-colors ${on ? "is-on" : "text-moon/60 hover:text-moon hover:bg-white/[.04]"}`}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
          <button onClick={newPackage} className="flex items-center gap-3 h-9 px-3 rounded-lg text-sm text-moon/60 hover:text-moon hover:bg-white/[.04] transition-colors">
            <Plus size={16} />
            New package
          </button>
        </nav>
        <div className="mt-auto flex items-center gap-3 px-3 pt-4 border-t border-line">
          <div className="w-8 h-8 rounded-lg bg-white/[.06] text-moon/70 grid place-items-center text-sm font-medium">{initial}</div>
          <span className="text-sm text-moon/70 truncate flex-1">{username}</span>
          <button title="Log out" onClick={logout} className="icon-btn !w-8 !h-8" aria-label="Log out">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* mobile top bar */}
      <header className="lg:hidden flex items-center justify-between px-4 pt-5">
        <Link href="/packages" className="mark text-xl" aria-label="PACKO home">
          PACK<span className="moon" />
        </Link>
        <div className="flex items-center gap-2 text-sm text-moon/60">
          <span className="max-w-[120px] truncate">{username}</span>
          <div className="w-8 h-8 rounded-lg bg-white/[.06] text-moon/70 grid place-items-center font-medium">{initial}</div>
        </div>
      </header>

      {/* mobile bottom bar */}
      <nav className="lg:hidden fixed left-0 right-0 bottom-0 z-40 bg-[#090b11]/95 border-t border-line flex items-center justify-around px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={`flex flex-col items-center gap-1 w-16 py-1 text-xs ${path.startsWith(href) ? "text-moon" : "text-moon/50"}`}>
            <Icon size={20} strokeWidth={1.5} />
            {label}
          </Link>
        ))}
        <button onClick={newPackage} className="flex flex-col items-center gap-1 w-16 py-1 text-xs text-moon/50" aria-label="New package">
          <Plus size={20} strokeWidth={1.5} />
          New
        </button>
        <button onClick={logout} className="flex flex-col items-center gap-1 w-16 py-1 text-xs text-moon/50" aria-label="Log out">
          <LogOut size={20} strokeWidth={1.5} />
          Log out
        </button>
      </nav>
    </>
  );
}
