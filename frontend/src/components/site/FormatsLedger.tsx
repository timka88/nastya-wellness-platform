import { usePlatform } from '../../context/PlatformContext';
import { formatRub } from '../../services/api';

export function FormatsLedger() {
  const { formats, openDrawer } = usePlatform();

  return (
    <section id="formats-section" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <h2 className="text-3xl sm:text-4xl font-medium text-ink">Форматы работы</h2>
        <p className="text-sm sm:text-base text-muted max-w-[42ch]">
          Оплата по СБП или карте с автоматическим чеком самозанятого. Офлайн-места бронируются через YClients.
        </p>
      </div>

      <div className="flex flex-col">
        {formats.map((f) => (
          <div
            key={f.id}
            className="ledger-row py-6 px-2 sm:px-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
          >
            <div className="md:col-span-4">
              <h3 className="text-2xl font-medium text-ink">{f.title}</h3>
              <div className="text-xs text-muted mt-1">{f.rhythm}</div>
            </div>
            <p className="md:col-span-4 text-sm leading-relaxed text-muted">{f.desc}</p>
            <div className="md:col-span-2 md:text-right">
              <div className="text-lg font-medium tabular text-ink">{formatRub(f.price)}</div>
              <div className="text-xs text-muted">{f.unit}</div>
            </div>
            <div className="md:col-span-2 md:text-right">
              <button
                type="button"
                onClick={() => openDrawer(f.actionType, f.scheduleId)}
                className="btn-secondary px-4 py-2 text-xs sm:text-sm w-full md:w-auto"
              >
                {f.actionLabel}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
