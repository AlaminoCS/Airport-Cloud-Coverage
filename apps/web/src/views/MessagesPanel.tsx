import type { SimulationDto } from '../infrastructure/api';

type MessagesPanelProps = {
  simulation: SimulationDto;
};

export function MessagesPanel({ simulation }: MessagesPanelProps) {
  if (simulation.messages.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Mensagens da simulação"
      className="w-full max-w-xl rounded border border-emerald-800/60 bg-emerald-950/40 p-4"
    >
      <h2 className="text-lg font-medium text-emerald-300">Mensagens</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-100">
        {simulation.messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    </section>
  );
}
