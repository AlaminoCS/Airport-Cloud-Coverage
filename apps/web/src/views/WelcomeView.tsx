import type { FormEvent } from 'react';

type WelcomeViewProps = {
  sideLengthInput: string;
  loading: boolean;
  error: string | null;
  onSideLengthChange: (value: string) => void;
  onSubmit: () => void;
};

export function WelcomeView({
  sideLengthInput,
  loading,
  error,
  onSideLengthChange,
  onSubmit,
}: WelcomeViewProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,_#0f2f24_0%,_#020617_55%)] px-6 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-emerald-900/50 bg-slate-950/70 p-8 shadow-xl shadow-black/40">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-500/80">
          Simulação
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-emerald-300 sm:text-4xl">
          Airport Cloud Coverage
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300">
          Bem-vindo. Informe o lado N do mapa quadrado (NxN) para iniciar a
          simulação de nuvens de cinza vulcânica.
        </p>
        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3">
          <label htmlFor="sideLength" className="text-sm text-slate-400">
            Lado do mapa (N) — padrão 40; válido 20–400
          </label>
          <input
            id="sideLength"
            name="sideLength"
            type="number"
            step={1}
            value={sideLengthInput}
            onChange={(e) => onSideLengthChange(e.target.value)}
            className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2.5 text-slate-100 outline-none ring-emerald-600/0 transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/40"
            disabled={loading}
          />
          {error ? (
            <p role="alert" className="text-sm text-rose-400">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={loading}
            className="mt-1 rounded-md bg-emerald-600 px-4 py-2.5 font-medium text-white shadow-sm shadow-emerald-900/40 transition hover:bg-emerald-500 disabled:opacity-60"
          >
            {loading ? 'Criando…' : 'Iniciar simulação'}
          </button>
        </form>
      </div>
    </main>
  );
}
