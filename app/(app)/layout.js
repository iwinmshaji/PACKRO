import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import Dock from "@/components/Dock";

export default async function AppLayout({ children }) {
  const user = await getUser().catch(() => null);
  if (!user) redirect("/");

  return (
    <div className="app-ui">
      <div className="bg-veil" style={{ background: "linear-gradient(180deg, rgba(14,10,34,.62), rgba(14,10,34,.86))" }} />
      <Dock username={user.username} />
      <main className="min-h-dvh lg:pl-[124px] px-4 sm:px-6 lg:pr-10 pt-5 lg:pt-9 pb-28 lg:pb-12">{children}</main>
    </div>
  );
}
