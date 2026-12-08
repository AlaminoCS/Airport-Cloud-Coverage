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
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-slate-100">
      <h1 className="text-4xl font-semibold tracking-tight text-emerald-300">
        Airport Cloud Coverage
      </h1>
      <p className="mt-4 max-w-xl text-center text-lg text-slate-300">
        Bem-vindo. Informe o lado N do mapa quadrado (NxN) para iniciar a
        simulação de nuvens de cinza vulcânica.
      </p>
      <form
        onSubmit={handleSubmit}
        className="mt-8 flex w-full max-w-sm flex-col gap-3"
      >
        <label htmlFor="sideLength" className="text-sm text-slate-400">
          Lado do mapa (N)
        </label>
        <input
          id="sideLength"
          name="sideLength"
          type="number"
          min={20}
          max={400}
          step={1}
          value={sideLengthInput}
          onChange={(e) => onSideLengthChange(e.target.value)}
          className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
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
          className="rounded bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-500 disabled:opacity-60"
        >
          {loading ? 'Criando…' : 'Iniciar simulação'}
        </button>
      </form>
    </main>
  );
}
