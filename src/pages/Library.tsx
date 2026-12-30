import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { ProgressRing } from '../components/common/ProgressRing';
import { useMeadowStore } from '../store/useMeadowStore';
import type { Book } from '../types';
import { toDateKey } from '../utils/date';

interface LibraryPageProps {
  onAddBook: () => void;
  onEditBook: (book: Book) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({
  onAddBook,
  onEditBook,
}) => {
  const books = useMeadowStore((s) => s.books);
  const settings = useMeadowStore((s) => s.settings);
  const updateBook = useMeadowStore((s) => s.updateBook);
  const deleteBook = useMeadowStore((s) => s.deleteBook);
  const [shelf, setShelf] = useState<'all' | 'reading' | 'finished' | 'want'>('all');

  const finishedCount = books.filter((b) => b.status === 'finished').length;
  const reading = books.filter((b) => b.status === 'reading');
  const filtered = shelf === 'all' ? books : books.filter((b) => b.status === shelf);
  const goalPct = Math.min(100, Math.round((finishedCount / Math.max(1, settings.yearlyReadingGoal)) * 100));

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">Reading Room</p>
          <h1 className="font-display text-[48px] sm:text-[54px] leading-none mt-1">Library</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] tabular-nums">
            {finishedCount} finished · {reading.length} reading · goal {settings.yearlyReadingGoal} books
          </p>
        </div>
        <button
          type="button"
          onClick={onAddBook}
          className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-1.5 shadow-sm"
        >
          <Plus size={15} /> Add book
        </button>
      </div>

      {/* Yearly reading progress banner */}
      <div className="wood-shelf-card rounded-[26px] p-6 text-[#FAF3E6] flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <ProgressRing value={goalPct} size={74} strokeWidth={5.5} color="#F2C86B" trackColor="rgba(255,255,255,0.16)">
            <span className="font-display text-2xl tabular-nums">{goalPct}%</span>
          </ProgressRing>
          <div>
            <div className="font-display text-3xl leading-none">
              {finishedCount} of {settings.yearlyReadingGoal} books this year
            </div>
            <p className="text-sm text-[#E2CEB5] mt-1">
              {Math.max(0, settings.yearlyReadingGoal - finishedCount)} remaining to reach your reading goal.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {(['all', 'reading', 'finished', 'want'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setShelf(t)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize ${
              shelf === t
                ? 'bg-[var(--accent-walnut)] text-[#FCF9F4]'
                : 'bg-[var(--bg-card)] border border-[var(--border-soft)] text-[var(--text-secondary)]'
            }`}
          >
            {t === 'all' ? 'All shelves' : t === 'want' ? 'Want to read' : t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="meadow-card p-12 text-center space-y-3">
          <p className="font-display text-3xl text-[var(--text-primary)]">
            {books.length === 0 ? 'Your bookshelf is waiting for its first story' : 'No books on this shelf yet'}
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            Add a book to track your pages and yearly reading goal.
          </p>
          <button
            type="button"
            onClick={onAddBook}
            className="mt-2 rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-5 py-2 text-sm font-medium inline-flex items-center gap-1.5"
          >
            <Plus size={15} /> Add book
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((b) => {
          const pct = Math.min(100, Math.round((b.currentPage / Math.max(1, b.totalPages)) * 100));
          return (
            <div key={b.id} className="meadow-card p-5 flex gap-4">
              <button
                type="button"
                onClick={() => onEditBook(b)}
                className="w-16 h-24 rounded-md shrink-0 shadow-md p-2 flex flex-col justify-between text-left border-r-4 border-[#F4EFE4]"
                style={{ backgroundColor: b.spineColor }}
              >
                <span className="font-display text-[11px] leading-tight text-[#FCF6EB] line-clamp-3">
                  {b.title}
                </span>
              </button>
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <button
                    type="button"
                    onClick={() => onEditBook(b)}
                    className="font-display text-2xl leading-tight text-left hover:underline block truncate w-full"
                  >
                    {b.title}
                  </button>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">{b.author}</p>
                </div>
                {b.status === 'reading' && (
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] tabular-nums">
                      <span>Page {b.currentPage} of {b.totalPages}</span>
                      <span>{pct}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={b.totalPages}
                      value={b.currentPage}
                      onChange={(e) => updateBook(b.id, { currentPage: Number(e.target.value) })}
                      className="meadow-slider w-full"
                      aria-label={`Reading progress for ${b.title}`}
                    />
                  </div>
                )}
                {b.status === 'finished' && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B8065] pt-2">
                    <Check size={14} /> Finished {b.finishedDate ? `· ${b.finishedDate}` : ''}
                  </div>
                )}
                {b.status === 'want' && (
                  <button
                    type="button"
                    onClick={() => updateBook(b.id, { status: 'reading', currentPage: 1, finishedDate: undefined })}
                    className="self-start mt-2 rounded-full bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)] px-3 py-1 text-[11px] font-medium"
                  >
                    Start reading
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-1.5 shrink-0 self-start">
                {b.status === 'reading' && (
                  <button
                    type="button"
                    title="Mark finished"
                    aria-label={`Mark ${b.title} finished`}
                    onClick={() => updateBook(b.id, { status: 'finished', currentPage: b.totalPages, finishedDate: toDateKey() })}
                    className="h-8 w-8 rounded-full bg-[var(--bg-card-muted)] hover:bg-[#5B8065] hover:text-white flex items-center justify-center transition-colors"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  type="button"
                  title="Delete book"
                  aria-label={`Delete ${b.title}`}
                  onClick={() => deleteBook(b.id)}
                  className="h-8 w-8 rounded-full bg-[var(--bg-card-muted)]/70 text-[var(--text-muted)] hover:bg-[#F9EAEA] hover:text-[#B24E4E] flex items-center justify-center transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
        </div>
      )}
    </div>
  );
};
