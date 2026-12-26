import { Send } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export function AboutSection() {
  const { setMode } = usePlatform();

  return (
    <section id="about-section" className="border-t border-line bg-surface">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-2xl border border-line bg-tint">
              <img
                src="./images/about-space.jpg"
                alt="Камерное пространство для офлайн-встреч с ковриками из льна и чаем после практики"
                className="w-full h-auto object-cover aspect-[4/3]"
              />
            </figure>
          </div>
          <div className="lg:col-span-7 flex flex-col gap-6 max-w-[62ch]">
            <h2 className="text-3xl sm:text-4xl font-medium text-ink leading-tight">
              Обо мне и совместном формате
            </h2>
            <p className="text-base leading-relaxed text-muted">
              Мы с соавтором объединили офлайн-практики в живом зале и структурированные онлайн-уроки, чтобы тело получало понятную регулярную нагрузку без перегрузки и выгорания. В зале мы выстраиваем технику, дыхание и опору, а короткие видеоуроки помогают удерживать ритм в течение рабочей недели.
            </p>
            <p className="text-base leading-relaxed text-muted">
              Запись на очные встречи идёт через YClients, а доступ к закрытой библиотеке и личным чек-инам — через отдельный клиентский Telegram-бот. Вся история самочувствия и посещений хранится бережно и с вашим согласием по 152-ФЗ, чтобы на каждом занятии мы учитывали реальное состояние.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setMode('cabinet')}
                className="btn-secondary px-5 py-2.5 text-sm inline-flex items-center gap-2"
              >
                <Send className="w-4 h-4 text-accent" />
                <span>Посмотреть закрытый кабинет</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
