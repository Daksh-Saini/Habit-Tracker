import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import type { Book } from '../../types';
import { toDateKey } from '../../utils/date';
import { Modal } from '../common/Modal';

const SPINE_COLORS = ['#4B78A6', '#DCB453', '#B55770', '#668751', '#4B8B83', '#74364B', '#B84A32', '#2D4872', '#C59A4B'];

interface BookFormModalProps {
  open: boolean;
  onClose: () => void;
  editingBook?: Book | null;
}

export const BookFormModal: React.FC<BookFormModalProps> = ({
  open,
  onClose,
  editingBook,
}) => {
  const addBook = useMeadowStore((s) => s.addBook);
  const updateBook = useMeadowStore((s) => s.updateBook);
  const deleteBook = useMeadowStore((s) => s.deleteBook);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState(320);
  const [currentPage, setCurrentPage] = useState(0);
  const [status, setStatus] = useState<'reading' | 'finished' | 'want'>('reading');
  const [spineColor, setSpineColor] = useState('#4B78A6');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingBook) {
      setTitle(editingBook.title);
      setAuthor(editingBook.author);
      setTotalPages(editingBook.totalPages);
      setCurrentPage(editingBook.currentPage);
      setStatus(editingBook.status);
      setSpineColor(editingBook.spineColor);
      setNotes(editingBook.notes || '');
    } else {
      setTitle('');
      setAuthor('');
      setTotalPages(300);
      setCurrentPage(0);
      setStatus('reading');
      setSpineColor('#4B78A6');
      setNotes('');
    }
  }, [open, editingBook]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const finalPage = status === 'finished' ? totalPages : Math.max(0, Math.min(totalPages, currentPage));
    const payload = {
      title: title.trim(),
      author: author.trim() || 'Unknown author',
      totalPages: Math.max(1, totalPages),
      currentPage: finalPage,
      status,
      spineColor,
      accentColor: '#FAF3E6',
      heightPct: 86 + Math.floor(Math.random() * 12),
      finishedDate: status === 'finished' ? editingBook?.finishedDate || toDateKey() : undefined,
      notes: notes.trim() || undefined,
    };
    if (editingBook) updateBook(editingBook.id, payload);
    else addBook(payload);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editingBook ? 'Update book' : 'Add to your Library'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Book title"
            className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Author</label>
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author name"
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Shelf</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'reading' | 'finished' | 'want')}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm"
            >
              <option value="reading">Currently reading</option>
              <option value="finished">Finished</option>
              <option value="want">Want to read</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Current page</label>
            <input
              type="number"
              min={0}
              max={totalPages}
              value={status === 'finished' ? totalPages : currentPage}
              disabled={status === 'finished'}
              onChange={(e) => setCurrentPage(Number(e.target.value))}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm tabular-nums disabled:opacity-50"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Total pages</label>
            <input
              type="number"
              min={1}
              value={totalPages}
              onChange={(e) => setTotalPages(Number(e.target.value))}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">Cover / spine colour</label>
          <div className="flex flex-wrap gap-2">
            {SPINE_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSpineColor(c)}
                className={`h-7 w-7 rounded-full border-2 ${
                  spineColor === c ? 'border-[var(--text-primary)] scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Reflection / quotes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Favorite passage or thoughts..."
            className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm"
          />
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-[var(--border-soft)]">
          {editingBook ? (
            <button
              type="button"
              onClick={() => {
                deleteBook(editingBook.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-[#B24E4E] hover:bg-[#F9EAEA] transition-colors"
            >
              <Trash2 size={14} /> Delete book
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-full px-5 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)]">
              Cancel
            </button>
            <button type="submit" className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-6 py-2 text-sm font-medium">
              {editingBook ? 'Save book' : 'Add book'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
