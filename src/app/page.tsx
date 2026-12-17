"use client";
import { useCallback, useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import SubmitModal from "@/components/SubmitModal";

type Note = { id: string; nama: string; asal: string; isi: string; foto_url: string; aamiin: number };

export default function Home() {
  const [items, setItems] = useState<Note[]>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch("/api/catatan").then((x) => x.json()).catch(() => null);
    if (r?.ok) setItems(r.items);
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), 12_000);
    return () => clearInterval(t);
  }, [load]);

  const list = items.filter((n) => `${n.isi} ${n.nama} ${n.asal}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <main className="mx-auto max-w-6xl px-4 pb-28">
      <header className="sticky top-0 z-10 -mx-4 border-b px-4 py-4 backdrop-blur" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 88%, transparent)" }}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-lora)] text-2xl sm:text-3xl" style={{ color: "var(--accent)" }}>Catatan Haul 24</h1>
            <p className="text-sm" style={{ color: "var(--meta)" }}>Catat sebelum lupa, bagikan biar berkah.</p>
          </div>
          <label className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--meta)" }} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari catatan" className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--card)" }} />
          </label>
        </div>
      </header>

      {list.length === 0 ? (
        <p className="py-24 text-center" style={{ color: "var(--meta)" }}>Belum ada catatan. Tulis yang pertama.</p>
      ) : (
        <div className="mt-6 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {list.map((n) => (
            <article key={n.id} className="mb-4 break-inside-avoid rounded-2xl border p-5" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              {n.foto_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={n.foto_url} alt="" loading="lazy" className="mb-4 w-full rounded-xl" />
              )}
              <p dir="auto" className="font-[family-name:var(--font-lora)] text-[17px] leading-relaxed whitespace-pre-line">{n.isi}</p>
              <p className="mt-4 text-sm" style={{ color: "var(--meta)" }}>
                {n.nama}{n.asal ? `, ${n.asal}` : ""}
              </p>
            </article>
          ))}
        </div>
      )}

      <button onClick={() => setOpen(true)} className="fixed bottom-5 right-5 inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-white shadow-lg" style={{ background: "var(--accent)" }}>
        <Plus size={18} /> Tulis catatan
      </button>

      {open && <SubmitModal onClose={() => setOpen(false)} onDone={load} />}
    </main>
  );
}
