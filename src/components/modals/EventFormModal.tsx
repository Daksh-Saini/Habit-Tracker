import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import type { CalendarEvent, EventType } from '../../types';
import { toDateKey } from '../../utils/date';
import { Modal } from '../common/Modal';

const EVENT_COLORS = [
  { label: 'Warm Clay', value: '#A87C64' },
  { label: 'Slate Blue', value: '#798DA1' },
  { label: 'Dusty Mauve', value: '#B07D84' },
  { label: 'Olive Taupe', value: '#A2906F' },
  { label: 'Sage Moss', value: '#6D9274' },
  { label: 'Periwinkle', value: '#837FB3' },
];

interface EventFormModalProps {
  open: boolean;
  onClose: () => void;
  editingEvent?: CalendarEvent | null;
  defaultDate?: string;
}

export const EventFormModal: React.FC<EventFormModalProps> = ({
  open,
  onClose,
  editingEvent,
  defaultDate,
}) => {
  const addEvent = useMeadowStore((s) => s.addEvent);
  const updateEvent = useMeadowStore((s) => s.updateEvent);
  const deleteEvent = useMeadowStore((s) => s.deleteEvent);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(defaultDate || toDateKey());
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [allDay, setAllDay] = useState(false);
  const [type, setType] = useState<EventType>('work');
  const [color, setColor] = useState('#798DA1');
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingEvent) {
      setTitle(editingEvent.title);
      setDescription(editingEvent.description || '');
      setDate(editingEvent.date);
      setStartTime(editingEvent.startTime);
      setEndTime(editingEvent.endTime);
      setAllDay(!!editingEvent.allDay);
      setType(editingEvent.type);
      setColor(editingEvent.color);
      setCompleted(editingEvent.completed);
    } else {
      setTitle('');
      setDescription('');
      setDate(defaultDate || toDateKey());
      setStartTime('10:00');
      setEndTime('11:00');
      setAllDay(false);
      setType('personal');
      setColor('#A87C64');
      setCompleted(false);
    }
  }, [open, editingEvent, defaultDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      description: description.trim(),
      date,
      startTime,
      endTime,
      allDay,
      type,
      color,
      completed,
    };
    if (editingEvent) updateEvent(editingEvent.id, payload);
    else addEvent(payload);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingEvent ? 'Edit event' : 'New calendar event'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Coffee with Anna, Study block..."
            className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Category</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as EventType)}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm capitalize"
            >
              {(['work', 'study', 'personal', 'fitness', 'appointment', 'other'] as EventType[]).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} className="rounded" />
            <span>All day event</span>
          </label>
          {editingEvent && (
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={completed} onChange={(e) => setCompleted(e.target.checked)} className="rounded" />
              <span>Completed</span>
            </label>
          )}
        </div>

        {!allDay && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Start time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">End time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">Event colour</label>
          <div className="flex gap-2.5">
            {EVENT_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                title={c.label}
                onClick={() => setColor(c.value)}
                className={`h-8 w-8 rounded-full border-2 transition-transform ${
                  color === c.value ? 'scale-110 border-[var(--text-primary)]' : 'border-transparent'
                }`}
                style={{ backgroundColor: c.value }}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Notes, location, links..."
            className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm"
          />
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[var(--border-soft)]">
          {editingEvent ? (
            <button
              type="button"
              onClick={() => {
                deleteEvent(editingEvent.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-[#B24E4E] hover:bg-[#F9EAEA] transition-colors"
            >
              <Trash2 size={14} /> Delete event
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-6 py-2 text-sm font-medium"
            >
              {editingEvent ? 'Save event' : 'Add event'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
