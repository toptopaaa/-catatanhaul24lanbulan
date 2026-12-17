"use client";
import { useRef, useState } from "react";
import { LifeBuoy, ShieldCheck, UploadCloud, X } from "lucide-react";

// Kompres di browser: sisi terpanjang 1200px, target <= 250 KB.
async function compress(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  let q = 0.8;
  let out = c.toDataURL("image/jpeg", q);
  while (out.length > 340_000 && q > 0.4) {
    q -= 0.1;
    out = c.toDataURL("image/jpeg", q);
  }
  return out;
}

const field =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-[var(--m-muted)] outline-none focus:border-[var(--m-line)]";

export default function SubmitModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ nama: "", asal: "", isi: "", website: "" });
  const [foto, setFoto] = useState("");
  const [fname, setFname] = useState("");
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function pick(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setErr("Pilih file gambar (JPG atau PNG).");
    setErr("");
    setFoto(await compress(file));
    setFname(file.name);
  }

  async function submit() {
    setBusy(true);
    setErr("");
    const r = await fetch("/api/catatan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, foto: foto || undefined }),
    })
      .then((x) => x.json())
      .catch(() => ({ ok: false, error: "Koneksi bermasalah. Coba lagi." }));
    setBusy(false);
    if (r.ok) {
      setSent(true);
      onDone();
    } else setErr(r.error || "Catatan belum terkirim.");
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Kirim catatan"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-white/10 p-6 text-white shadow-2xl sm:p-8"
        style={{ background: "var(--m-surface)" }}
      >
        <button
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-lg border border-white/10 hover:bg-white/10"
        >
          <X size={16} />
        </button>

        {sent ? (
          <div className="py-10 text-center">
            <h2 className="font-[family-name:var(--font-lora)] text-2xl">Catatan terkirim</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm" style={{ color: "var(--m-muted)" }}>
              Panitia akan memeriksa dulu sebelum catatanmu tampil di dinding.
            </p>
            <button onClick={onClose} className="mt-6 rounded-xl px-6 py-3 text-sm font-semibold" style={{ background: "var(--m-btn)" }}>
              Tutup
            </button>
          </div>
        ) : (
          <>
            <h2 className="pr-12 font-[family-name:var(--font-lora)] text-2xl sm:text-3xl">Tulis catatan haul</h2>
            <p className="mt-1 text-sm" style={{ color: "var(--m-muted)" }}>
              Tanpa login. Foto bersifat opsional dan maksimal diperkecil otomatis.
            </p>

            <div className="mt-5 grid gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input className={field} placeholder="Nama" maxLength={60} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} />
                <input className={field} placeholder="Asal (kota atau pondok)" maxLength={60} value={f.asal} onChange={(e) => setF({ ...f, asal: e.target.value })} />
              </div>
              <textarea
                dir="auto"
                rows={4}
                maxLength={1000}
                className={field}
                placeholder="Dawuh atau maqolah yang kamu catat"
                value={f.isi}
                onChange={(e) => setF({ ...f, isi: e.target.value })}
              />
              <input className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />

              <div
                onClick={() => input.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
                className="cursor-pointer rounded-2xl border-2 px-4 py-7 text-center transition-colors"
                style={{ borderColor: "var(--m-line)", background: drag ? "rgba(29,111,214,.15)" : "transparent" }}
              >
                {foto ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={foto} alt="Pratinjau foto" className="mx-auto max-h-36 rounded-lg" />
                    <p className="mt-2 truncate text-xs" style={{ color: "var(--m-muted)" }}>{fname}</p>
                  </>
                ) : (
                  <>
                    <UploadCloud className="mx-auto" size={36} style={{ color: "var(--m-line)" }} />
                    <p className="mt-2 text-lg font-medium">Seret dan lepas foto</p>
                    <p className="text-sm" style={{ color: "var(--m-muted)" }}>
                      atau <span className="underline">pilih berkas</span>
                    </p>
                  </>
                )}
                <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
              </div>
            </div>

            {err && <p role="alert" className="mt-3 text-sm text-red-400">{err}</p>}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-sm" style={{ color: "var(--m-muted)" }}>
                <span className="inline-flex items-center gap-1.5"><ShieldCheck size={16} style={{ color: "var(--m-line)" }} />Tanpa login</span>
                <span className="inline-flex items-center gap-1.5"><LifeBuoy size={16} style={{ color: "var(--m-line)" }} />Bantuan panitia</span>
              </div>
              <div className="flex gap-3">
                <button onClick={onClose} className="rounded-xl px-5 py-3 text-sm font-medium" style={{ background: "var(--m-ghost)" }}>
                  Batal
                </button>
                <button onClick={submit} disabled={busy} className="rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60" style={{ background: "var(--m-btn)" }}>
                  {busy ? "Mengirim..." : "Kirim catatan"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
