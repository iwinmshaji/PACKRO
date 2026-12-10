import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import EntryForm from "@/components/EntryForm";

export default async function Home() {
  const user = await getUser().catch(() => null);
  if (user) redirect("/packages");

  return (
    <main className="min-h-dvh relative">
      <div
        className="bg-veil"
        style={{
          background:
            "linear-gradient(180deg, rgba(14,10,34,.15) 0%, rgba(14,10,34,.2) 45%, rgba(14,10,34,.85) 100%), linear-gradient(90deg, rgba(14,10,34,.55) 0%, transparent 60%)",
        }}
      />
      <div className="min-h-dvh mx-auto max-w-[1400px] px-5 sm:px-10 lg:px-14 py-8 lg:py-12 grid lg:grid-cols-[1fr_400px] gap-10 lg:gap-16 items-end lg:items-center">
        <section className="text-center lg:text-left pt-[18vh] lg:pt-0 lg:self-end lg:pb-6">
          <h1 className="mark text-[64px] sm:text-[100px] lg:text-[140px]" aria-label="PACKO">
            PACK<span className="moon" />
          </h1>
          <p className="font-serif italic text-[34px] sm:text-5xl lg:text-6xl mt-3 lg:mt-5 leading-none">
            Everything in its place.
          </p>
          <div className="mt-6 lg:mt-8 flex flex-wrap gap-2 justify-center lg:justify-start">
            <span className="chip">Outfits</span>
            <span className="chip">Skincare</span>
            <span className="chip">Other</span>
            <span className="chip">Day planner</span>
          </div>
        </section>
        <EntryForm />
      </div>
    </main>
  );
}
