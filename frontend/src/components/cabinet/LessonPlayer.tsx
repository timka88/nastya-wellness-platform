import { useEffect, useState } from 'react';
import { Check, Pause, Play } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatTime } from '../../services/api';

export function LessonPlayer() {
  const { lessons, toggleLessonComplete, notify } = usePlatform();
  const [activeId, setActiveId] = useState(lessons[0]?.id || 'l1');
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const active = lessons.find((l) => l.id === activeId) || lessons[0];
  const doneCount = lessons.filter((l) => l.completed).length;

  useEffect(() => {
    if (!playing || !active) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev + 1 >= active.durationSec) {
          setPlaying(false);
          return active.durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, active]);

  const handleSelectLesson = (id: string) => {
    setPlaying(false);
    setSeconds(0);
    setActiveId(id);
  };

  const pct = active ? Math.round((seconds / active.durationSec) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-deep text-[#F2F5F3] rounded-2xl overflow-hidden border border-line-deep">
        <div className="relative aspect-video bg-black overflow-hidden">
          {active.youtubeId ? (
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${active.youtubeId}?rel=0`}
              title={active.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <>
              <img
                src="./images/lesson-cover.jpg"
                alt="Превью видеоурока"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-transparent to-transparent flex flex-col justify-between p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-deep/80 border border-line-deep text-xs text-[#F2F5F3]">
                    YouTube Unlisted
                  </span>
                  <span className="px-3 py-1 rounded-full bg-deep/80 text-xs tabular text-[#F2F5F3]">
                    {active.duration}
                  </span>
                </div>

                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Поставить на паузу' : 'Воспроизвести урок'}
                    className="w-16 h-16 rounded-full bg-[#F2F5F3] text-ink flex items-center justify-center cursor-pointer shadow-lg hover:bg-accent-soft active:scale-95 transition-transform"
                  >
                    {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs tabular text-[#B6C5BD]">
                    <span>{formatTime(seconds)}</span>
                    <span>{playing ? 'Идёт воспроизведение' : 'Готов к запуску'}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={pct}
                    aria-label="Позиция воспроизведения"
                    onChange={(e) =>
                      setSeconds(Math.round((Number(e.target.value) / 100) * active.durationSec))
                    }
                    className="w-full accent-accent-soft cursor-pointer"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-medium text-[#F2F5F3]">{active.title}</h2>
            <p className="text-sm text-[#B6C5BD] mt-1">{active.desc}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              toggleLessonComplete(active.id);
              notify(active.completed ? 'Отметка снята' : 'Урок отмечен пройденным', active.title);
            }}
            className="btn-on-deep px-4 py-2.5 text-sm shrink-0 inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>{active.completed ? 'Урок пройден' : 'Отметить пройденным'}</span>
          </button>
        </div>
      </div>

      <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-medium text-ink">Программа курса</h3>
          <span className="text-sm font-medium text-accent tabular">
            {doneCount} из {lessons.length} пройдено
          </span>
        </div>
        <div className="flex flex-col">
          {lessons.map((l) => {
            const isCurrent = l.id === active.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => handleSelectLesson(l.id)}
                className={`ledger-row w-full text-left py-3.5 px-3 flex items-center justify-between gap-3 cursor-pointer ${
                  isCurrent ? 'bg-tint' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                      l.completed ? 'bg-accent text-white' : 'border border-line text-muted'
                    }`}
                  >
                    {l.completed ? <Check className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-ink truncate">{l.title}</div>
                    <div className="text-xs text-muted truncate">{l.desc}</div>
                  </div>
                </div>
                <span className="text-xs tabular text-muted shrink-0">{l.duration}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
