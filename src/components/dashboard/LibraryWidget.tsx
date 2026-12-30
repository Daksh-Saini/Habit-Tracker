import React from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import type { Book } from '../../types';
import { ProgressRing } from '../common/ProgressRing';

interface LibraryWidgetProps {
  onAddBook: () => void;
  onSelectBook: (book: Book) => void;
}

export const LibraryWidget: React.FC<LibraryWidgetProps> = ({
  onAddBook,
  onSelectBook,
}) => {
  const books = useMeadowStore((s) => s.books);
  const settings = useMeadowStore((s) => s.settings);
  const setRoute = useMeadowStore((s) => s.setRoute);

  const reading = books.filter((b) => b.status === 'reading').slice(0, 2);
  const finished = books.filter((b) => b.status === 'finished');
  const topSpines = finished.slice(0, 4);
  const bottomSpines = finished.slice(4, 13);
  const goalPct = Math.min(100, Math.round((finished.length / Math.max(1, settings.yearlyReadingGoal)) * 100));
  const year = new Date().getFullYear();

  return (
    <section className="wood-shelf-card relative rounded-[26px] p-5 sm:p-6 text-[#FAF3E6] overflow-hidden flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <h2 className="font-display text-[32px] leading-none text-[#FCF6EB]">Library</h2>
          <span className="text-[13px] text-[#E6D4BC] tabular-nums">
            {finished.length} finished this year
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddBook}
            aria-label="Add book"
            className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 text-[#FCF6EB] flex items-center justify-center transition-colors"
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            onClick={() => setRoute('library')}
            aria-label="Open full library"
            className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 text-[#FCF6EB] flex items-center justify-center transition-colors"
          >
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      {/* Top Shelf */}
      <div className="relative pt-2">
        <div className="flex items-end justify-between gap-4 sm:gap-6 px-2 min-h-[140px]">
          {/* Front-facing Currently Reading Books */}
          <div className="flex items-end gap-4 sm:gap-7 flex-wrap sm:flex-nowrap min-w-0">
            {reading.map((book, idx) => (
              <button
                key={book.id}
                type="button"
                onClick={() => onSelectBook(book)}
                className="group flex items-end gap-3 text-left focus:outline-none hover:-translate-y-1 transition-transform"
              >
                {/* Hardcover Mini Cover */}
                <div
                  className="relative w-[84px] sm:w-[92px] h-[126px] rounded-[4px] shadow-[6px_8px_16px_rgba(24,14,6,0.45)] overflow-hidden shrink-0 flex flex-col justify-between p-2.5 border-r-[6px] border-[#F4EFE4]"
                  style={{ backgroundColor: book.spineColor }}
                >
                  {/* Ribbon bookmark */}
                  <div
                    className="absolute right-2.5 top-0 w-2 h-8 rounded-b-[2px] shadow-sm"
                    style={{ backgroundColor: idx === 0 ? '#C94E3D' : '#BE4639' }}
                  />
                  {/* Decorative cover art */}
                  {idx === 0 ? (
                    <svg className="absolute bottom-0 left-0 right-0 w-full h-14 opacity-80" viewBox="0 0 100 60" preserveAspectRatio="none">
                      <path d="M0 30 Q25 14 50 30 T100 28 L100 60 L0 60 Z" fill="#D5C282" opacity="0.65" />
                      <path d="M0 44 Q30 30 60 44 T100 42 L100 60 L0 60 Z" fill="#2A4D73" opacity="0.7" />
                    </svg>
                  ) : (
                    <svg className="absolute bottom-1 left-2 right-2 w-[82%] h-12 opacity-65" viewBox="0 0 80 48">
                      <circle cx="40" cy="30" r="18" fill="#F2D785" />
                      <line x1="8" y1="30" x2="72" y2="30" stroke="#A67E26" strokeWidth="1.2" />
                      <line x1="16" y1="38" x2="64" y2="38" stroke="#A67E26" strokeWidth="1" />
                    </svg>
                  )}
                  <div className="relative z-10 pr-2">
                    <div
                      className="font-display text-[13px] leading-[1.08] line-clamp-3"
                      style={{ color: idx === 0 ? '#FAF4E8' : '#3C2A17' }}
                    >
                      {book.title}
                    </div>
                    <div
                      className="mt-1 text-[8px] opacity-80 truncate"
                      style={{ color: idx === 0 ? '#EFE5D4' : '#573F24' }}
                    >
                      {book.author}
                    </div>
                  </div>
                </div>
                <div className="hidden md:block pb-1 max-w-[116px]">
                  <div className="font-display text-[16px] leading-[1.15] text-[#FCF5E8] line-clamp-3 group-hover:underline decoration-white/40">
                    {book.title}
                  </div>
                  <div className="mt-1 text-[11px] text-[#E0CBB1] tabular-nums">
                    Page {book.currentPage} of {book.totalPages}
                  </div>
                </div>
              </button>
            ))}

            {reading.length === 0 && (
              <button
                type="button"
                onClick={onAddBook}
                className="h-[116px] px-5 rounded-xl border border-dashed border-white/30 text-xs text-[#E8D5BC] hover:bg-white/10"
              >
                + Start reading a book
              </button>
            )}
          </div>

          {/* Right Vertical Book Spines + Potted Plant */}
          <div className="hidden sm:flex items-end gap-1.5 shrink-0">
            {topSpines.map((b, i) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBook(b)}
                title={`${b.title} — ${b.author}`}
                style={{
                  backgroundColor: b.spineColor,
                  height: `${88 + (b.heightPct - 82) * 2.2}px`,
                }}
                className="w-7 lg:w-8 rounded-[3px] shadow-[2px_4px_10px_rgba(20,12,4,0.45)] flex items-center justify-center overflow-hidden hover:-translate-y-1.5 transition-transform relative"
              >
                <span className="absolute top-2 left-0 right-0 h-px bg-white/30" />
                <span className="absolute bottom-2 left-0 right-0 h-px bg-white/30" />
                <span
                  className="text-[9px] font-medium tracking-wide whitespace-nowrap truncate max-w-[92px]"
                  style={{
                    color: b.accentColor,
                    writingMode: 'vertical-rl',
                    transform: i % 2 === 0 ? 'rotate(0deg)' : 'rotate(180deg)',
                  }}
                >
                  {b.title}
                </span>
              </button>
            ))}

            {/* Potted plant illustration */}
            <svg width="46" height="68" viewBox="0 0 46 68" className="ml-1 shrink-0" aria-hidden="true">
              <path d="M23 44 C12 36 8 24 10 15 C18 20 22 30 23 44 Z" fill="#5D9266" />
              <path d="M23 44 C34 36 38 24 36 15 C28 20 24 30 23 44 Z" fill="#497A52" />
              <path d="M23 44 C19 28 20 12 23 4 C26 12 27 28 23 44 Z" fill="#72A97A" />
              <path d="M10 44 L36 44 L32 66 Q23 68 14 66 Z" fill="#EDE4D6" />
              <rect x="8" y="42" width="30" height="5" rx="2" fill="#F6F0E6" />
            </svg>
          </div>
        </div>
        {/* Wooden Plank 1 */}
        <div className="wood-plank h-3.5 rounded-[4px] w-full" />
      </div>

      {/* Bottom Shelf */}
      <div className="relative pt-5">
        <div className="flex items-end justify-between gap-4 px-2 min-h-[126px]">
          {/* Row of colorful finished book spines */}
          <div className="flex items-end gap-[5px] overflow-x-auto pb-0">
            {bottomSpines.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBook(b)}
                title={`${b.title} (${b.author})`}
                style={{
                  backgroundColor: b.spineColor,
                  height: `${82 + (b.heightPct - 80) * 2.1}px`,
                }}
                className="w-7 sm:w-[30px] shrink-0 rounded-[3px] shadow-[2px_4px_10px_rgba(20,12,4,0.48)] flex items-center justify-center relative hover:-translate-y-2 transition-transform"
              >
                <span className="absolute top-2.5 left-0 right-0 h-[1.5px] bg-white/30" />
                <span className="absolute bottom-2.5 left-0 right-0 h-[1.5px] bg-white/30" />
                <span
                  className="text-[8.5px] font-medium tracking-wide whitespace-nowrap overflow-hidden text-ellipsis max-h-[82px]"
                  style={{ color: b.accentColor, writingMode: 'vertical-rl' }}
                >
                  {b.title}
                </span>
              </button>
            ))}
          </div>

          {/* Right: Framed Goal Badge + Candle + Black Cat */}
          <div className="hidden md:flex items-end gap-4 shrink-0">
            {/* Framed reading goal card */}
            <button
              type="button"
              onClick={() => setRoute('goals')}
              className="rounded-[6px] bg-[#FAF4E8] border-[4px] border-[#A77D52] shadow-[0_6px_14px_rgba(20,12,4,0.42)] px-3 py-2.5 flex flex-col items-center hover:-translate-y-1 transition-transform"
            >
              <ProgressRing
                value={goalPct}
                size={46}
                strokeWidth={3.5}
                color="#A64D3E"
                trackColor="rgba(120,90,60,0.16)"
              >
                <span className="font-display text-xl leading-none text-[#342618] tabular-nums">
                  {finished.length}
                </span>
              </ProgressRing>
              <span className="mt-1.5 text-[9.5px] font-medium text-[#6B5A48] tabular-nums">
                of {settings.yearlyReadingGoal} in {year}
              </span>
            </button>

            {/* Candle + cozy black cat */}
            <div className="flex items-end gap-2">
              <svg width="24" height="58" viewBox="0 0 24 58" aria-hidden="true">
                <g className="animate-flicker">
                  <ellipse cx="12" cy="14" rx="7" ry="10" fill="#FFE38E" fillOpacity="0.26" />
                  <path d="M12 6 C15 11 16 16 12 19 C8 16 9 11 12 6 Z" fill="#F8B949" />
                  <path d="M12 10 C13.5 13 13.5 16 12 17.5 C10.5 16 10.5 13 12 10 Z" fill="#FFF7CC" />
                </g>
                <line x1="12" y1="19" x2="12" y2="23" stroke="#3E2A1A" strokeWidth="1.2" />
                <rect x="6" y="23" width="12" height="33" rx="2" fill="#F3EADF" />
                <rect x="4" y="54" width="16" height="4" rx="1.5" fill="#B58C64" />
              </svg>

              <svg width="52" height="66" viewBox="0 0 52 66" aria-hidden="true">
                {/* Tail curled */}
                <path d="M36 58 Q48 56 46 42 Q45 36 40 37" stroke="#221D23" strokeWidth="6" strokeLinecap="round" fill="none" />
                {/* Body */}
                <ellipse cx="24" cy="48" rx="14" ry="17" fill="#231F25" />
                {/* Head */}
                <circle cx="24" cy="24" r="11" fill="#231F25" />
                {/* Ears */}
                <polygon points="14,19 13,6 22,14" fill="#231F25" />
                <polygon points="34,19 35,6 26,14" fill="#231F25" />
                {/* Inner ears */}
                <polygon points="15.5,17 15,9.5 20.5,14.5" fill="#463740" />
                <polygon points="32.5,17 33,9.5 27.5,14.5" fill="#463740" />
                {/* Glowing golden eyes */}
                <ellipse cx="19.5" cy="24" rx="2.4" ry="2.2" fill="#E8BE54" />
                <ellipse cx="28.5" cy="24" rx="2.4" ry="2.2" fill="#E8BE54" />
                <circle cx="19.5" cy="24" r="0.9" fill="#1F1914" />
                <circle cx="28.5" cy="24" r="0.9" fill="#1F1914" />
              </svg>
            </div>
          </div>
        </div>
        {/* Wooden Plank 2 */}
        <div className="wood-plank h-3.5 rounded-[4px] w-full" />
      </div>
    </section>
  );
};
