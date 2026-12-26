import { ShieldCheck } from 'lucide-react';

export function BackupStatusStrip({ verifiedLabel }: { verifiedLabel: string }) {
  return (
    <div className="bg-tint border border-line rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-ink">
      <div className="flex flex-wrap items-center gap-4">
        <span className="font-medium inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-accent" />
          <span>Шифрованный бэкап 3-2-1 активен</span>
        </span>
        <span className="text-muted tabular">1. Снимок хостинга: сегодня 03:00</span>
        <span className="text-muted tabular">2. Облако S3: синхронизировано</span>
        <span className="text-muted tabular">3. Холодный архив: 25.12.2026</span>
      </div>
      <span className="text-accent font-medium tabular">{verifiedLabel}</span>
    </div>
  );
}
