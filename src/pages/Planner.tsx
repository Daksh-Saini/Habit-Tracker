import React, { useState } from 'react';
import { addDays, subDays } from 'date-fns';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MoreHorizontal,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { useMeadowStore } from '../store/useMeadowStore';
import type { TaskItem, TaskPriority } from '../types';
import { formatReadableDate, formatTimeDisplay, fromDateKey, timeToMinutes, toDateKey } from '../utils/date';

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  high: 'bg-[#F6E4E1] text-[#A44A3F]',
  medium: 'bg-[#F5EEDB] text-[#8A6D2D]',
  low: 'bg-[#E6EFE7] text-[#4C7354]',
};

export const PlannerPage: React.FC = () => {
  const tasks = useMeadowStore((s) => s.tasks);
  const events = useMeadowStore((s) => s.events);
  const reflections = useMeadowStore((s) => s.reflections);
  const settings = useMeadowStore((s) => s.settings);
  const addTask = useMeadowStore((s) => s.addTask);
  const updateTask = useMeadowStore((s) => s.updateTask);
  const toggleTaskComplete = useMeadowStore((s) => s.toggleTaskComplete);
  const toggleTaskTopThree = useMeadowStore((s) => s.toggleTaskTopThree);
  const deleteTask = useMeadowStore((s) => s.deleteTask);
  const setReflection = useMeadowStore((s) => s.setReflection);

  const [dateKey, setDateKey] = useState(toDateKey());
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [startTime, setStartTime] = useState('');
  const [description, setDescription] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState<TaskPriority>('medium');
  const [editDueDate, setEditDueDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const openEditTask = (t: TaskItem) => {
    setEditingTask(t);
    setEditTitle(t.title);
    setEditPriority(t.priority);
    setEditDueDate(t.dueDate);
    setEditTime(t.startTime || '');
    setEditDesc(t.description || '');
  };

  const dayTasks = tasks.filter((t) => t.dueDate === dateKey);
  const filteredTasks = dayTasks.filter((t) => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });
  const topThree = dayTasks
    .filter((t) => t.isTopThree)
    .sort((a, b) => (a.topThreeOrder ?? 99) - (b.topThreeOrder ?? 99))
    .slice(0, 3);

  const dayEvents = events.filter((e) => e.date === dateKey && !e.allDay);
  const eventTitleSet = new Set(dayEvents.map((e) => e.title.trim().toLowerCase()));
  const timeline = [
    ...dayEvents.map((e) => ({
      id: `ev-${e.id}`,
      time: e.startTime,
      title: e.title,
      meta: `${formatTimeDisplay(e.startTime, settings.timeFormat)} – ${formatTimeDisplay(e.endTime, settings.timeFormat)}`,
      color: e.color,
      completed: e.completed,
      kind: 'event' as const,
    })),
    ...dayTasks
      .filter((t) => t.startTime && !eventTitleSet.has(t.title.trim().toLowerCase()))
      .map((t) => ({
        id: `tk-${t.id}`,
        time: t.startTime!,
        title: t.title,
        meta: `${formatTimeDisplay(t.startTime!, settings.timeFormat)} · Task`,
        color: '#8C623F',
        completed: t.completed,
        kind: 'task' as const,
      })),
  ].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));

  const refl = reflections[dateKey] || { gratitude: '', highlight: '', notes: '' };
  const completedCount = dayTasks.filter((t) => t.completed).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueDate: dateKey,
      startTime: startTime || undefined,
      completed: false,
      isTopThree: topThree.length < 3 && priority === 'high',
      topThreeOrder: topThree.length < 3 ? topThree.length + 1 : undefined,
    });
    setTitle('');
    setDescription('');
    setStartTime('');
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
            Daily Planner
          </p>
          <h1 className="font-display text-[44px] sm:text-[52px] leading-none text-[var(--text-primary)] mt-1">
            {formatReadableDate(dateKey)}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] tabular-nums">
            {completedCount} of {dayTasks.length} tasks done · {timeline.length} time blocks
          </p>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setDateKey(toDateKey(subDays(fromDateKey(dateKey), 1)))}
            aria-label="Previous day"
            className="h-8 w-8 rounded-full hover:bg-[var(--bg-card-muted)] flex items-center justify-center"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => setDateKey(toDateKey())}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-full hover:bg-[var(--bg-card-muted)]"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setDateKey(toDateKey(addDays(fromDateKey(dateKey), 1)))}
            aria-label="Next day"
            className="h-8 w-8 rounded-full hover:bg-[var(--bg-card-muted)] flex items-center justify-center"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Top 3 + Add Task + Task List */}
        <div className="lg:col-span-7 space-y-5">
          {/* Top 3 Priorities */}
          <section className="meadow-card p-5 sm:p-6">
            <h2 className="font-display text-[30px] leading-none mb-3">Priorities (Top 3)</h2>
            <div className="space-y-2">
              {topThree.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)] py-3">
                  Star any task below to pin it as one of your Top 3 priorities.
                </p>
              ) : (
                topThree.map((t, i) => (
                  <div
                    key={t.id}
                    className={`rounded-2xl px-4 py-3 flex items-center gap-3 transition-colors ${
                      i === 0 && !t.completed
                        ? 'bg-[var(--accent-walnut)] text-[#FCF9F4]'
                        : 'bg-[var(--bg-card-alt)] text-[var(--text-primary)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskComplete(t.id)}
                      className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 border ${
                        t.completed
                          ? 'bg-[var(--accent-walnut)] border-[var(--accent-walnut)] text-white'
                          : i === 0
                            ? 'border-white/50 text-white'
                            : 'border-[var(--border-medium)]'
                      }`}
                    >
                      {t.completed && <Check size={13} />}
                    </button>
                    <span className={`flex-1 text-sm font-medium ${t.completed ? 'line-through opacity-60' : ''}`}>
                      {t.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleTaskTopThree(t.id)}
                      title="Unpin from Top 3"
                      className="opacity-70 hover:opacity-100"
                    >
                      <Star size={14} className="fill-current" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Add Task Composer */}
          <section className="meadow-card p-5 sm:p-6">
            <h2 className="font-display text-[30px] leading-none mb-4">Tasks &amp; reminders</h2>
            <form onSubmit={handleAdd} className="space-y-2.5 mb-5">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Write a task for today..."
                  className="flex-1 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent-walnut)]"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-5 py-2.5 text-sm font-medium inline-flex items-center justify-center gap-1.5"
                >
                  <Plus size={15} /> Add
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="rounded-full border border-[var(--border-soft)] bg-[var(--bg-card-alt)] px-3 py-1.5 text-xs"
                >
                  <option value="high">High priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="low">Low priority</option>
                </select>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  aria-label="Optional start time"
                  className="rounded-full border border-[var(--border-soft)] bg-[var(--bg-card-alt)] px-3 py-1.5 text-xs"
                />
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional note..."
                  className="flex-1 min-w-[160px] rounded-full border border-[var(--border-soft)] bg-[var(--bg-card-alt)] px-3.5 py-1.5 text-xs"
                />
              </div>
            </form>

            {/* Filter tabs */}
            <div className="flex items-center gap-1.5 mb-3">
              {(['all', 'pending', 'completed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    filter === tab
                      ? 'bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-card-muted)]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {filteredTasks.length === 0 ? (
                <div className="rounded-2xl bg-[var(--bg-card-alt)] py-8 text-center text-sm text-[var(--text-muted)]">
                  Quiet list for now — enjoy the breathing room.
                </div>
              ) : (
                filteredTasks.map((t) => (
                  <div
                    key={t.id}
                    className="group relative flex items-start gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card-alt)]/65 px-4 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskComplete(t.id)}
                      className={`mt-0.5 h-5 w-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        t.completed
                          ? 'bg-[var(--accent-walnut)] border-[var(--accent-walnut)] text-white'
                          : 'border-[var(--border-medium)] hover:border-[var(--accent-walnut)]'
                      }`}
                    >
                      {t.completed && <Check size={12} strokeWidth={2.8} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditTask(t)}
                      className="flex-1 min-w-0 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-sm font-medium ${t.completed ? 'line-through text-[var(--text-muted)]' : ''}`}>
                          {t.title}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${PRIORITY_BADGE[t.priority]}`}>
                          {t.priority}
                        </span>
                        {t.startTime && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] tabular-nums">
                            <Clock size={11} />
                            {formatTimeDisplay(t.startTime, settings.timeFormat)}
                          </span>
                        )}
                      </div>
                      {t.description && (
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">{t.description}</p>
                      )}
                    </button>
                    <div className="relative flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleTaskTopThree(t.id)}
                        title={t.isTopThree ? 'Unpin from Top 3' : 'Pin to Top 3'}
                        className={`p-1.5 rounded-full hover:bg-black/5 ${
                          t.isTopThree ? 'text-[#C88E38]' : 'text-[var(--text-muted)] opacity-55 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity'
                        }`}
                      >
                        <Star size={14} className={t.isTopThree ? 'fill-current' : ''} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMenuOpenId((id) => (id === t.id ? null : t.id))}
                        aria-label={`Options for ${t.title}`}
                        className="p-1.5 rounded-full text-[var(--text-muted)] opacity-55 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 hover:bg-black/5 transition-all"
                      >
                        <MoreHorizontal size={15} />
                      </button>
                      {menuOpenId === t.id && (
                        <div
                          className="absolute right-0 top-8 z-20 w-36 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] shadow-[var(--shadow-float)] py-1.5 text-xs font-medium"
                          onMouseLeave={() => setMenuOpenId(null)}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpenId(null);
                              openEditTask(t);
                            }}
                            className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[var(--bg-card-muted)]"
                          >
                            <Pencil size={13} /> Edit task
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpenId(null);
                              deleteTask(t.id);
                            }}
                            className="w-full px-3 py-1.5 flex items-center gap-2 text-[#B24E4E] hover:bg-[#F9EAEA]"
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right: Time-Blocked Timeline & Daily Reflection */}
        <div className="lg:col-span-5 space-y-5">
          <section className="meadow-card p-5 sm:p-6">
            <h2 className="font-display text-[30px] leading-none mb-4">Time-blocked day</h2>
            {timeline.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-6 text-center">
                No time-blocked items yet. Add a start time to a task or event.
              </p>
            ) : (
              <div className="relative pl-4 border-l border-[var(--border-medium)] space-y-3.5">
                {timeline.map((item) => (
                  <div key={item.id} className="relative">
                    <span
                      className="absolute -left-[21px] top-3 h-2.5 w-2.5 rounded-full ring-4 ring-[var(--bg-card)]"
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="rounded-2xl p-3.5 bg-[var(--bg-card-alt)] border border-[var(--border-soft)]">
                      <div className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                        {item.meta}
                      </div>
                      <div className={`text-sm font-semibold mt-0.5 ${item.completed ? 'line-through opacity-55' : ''}`}>
                        {item.title}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="meadow-card p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-[30px] leading-none">Daily reflection</h2>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Grateful for today
              </label>
              <textarea
                rows={2}
                value={refl.gratitude}
                onChange={(e) => setReflection(dateKey, { gratitude: e.target.value })}
                placeholder="Small moments that brought warmth..."
                className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-walnut)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Today&apos;s highlight
              </label>
              <textarea
                rows={2}
                value={refl.highlight}
                onChange={(e) => setReflection(dateKey, { highlight: e.target.value })}
                placeholder="One thing worth remembering..."
                className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-walnut)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Freeform notes
              </label>
              <textarea
                rows={3}
                value={refl.notes}
                onChange={(e) => setReflection(dateKey, { notes: e.target.value })}
                placeholder="Thoughts, ideas, reminders for tomorrow..."
                className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-walnut)]"
              />
            </div>
          </section>
        </div>
      </div>

      {/* Task Edit & Delete Modal */}
      <Modal
        open={!!editingTask}
        onClose={() => setEditingTask(null)}
        title="Edit task"
      >
        {editingTask && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editTitle.trim()) return;
              updateTask(editingTask.id, {
                title: editTitle.trim(),
                priority: editPriority,
                dueDate: editDueDate || dateKey,
                startTime: editTime || undefined,
                description: editDesc.trim() || undefined,
              });
              setEditingTask(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Task title
              </label>
              <input
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Priority
                </label>
                <select
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
                  className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3 py-2.5 text-sm"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Due date
                </label>
                <input
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Start time
                </label>
                <input
                  type="time"
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3 py-2.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Notes
              </label>
              <textarea
                rows={2}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm"
              />
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[var(--border-soft)]">
              <button
                type="button"
                onClick={() => {
                  deleteTask(editingTask.id);
                  setEditingTask(null);
                }}
                className="inline-flex items-center gap-1.5 text-sm text-[#B24E4E] hover:underline"
              >
                <Trash2 size={14} /> Delete
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="rounded-full px-5 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-6 py-2 text-sm font-medium"
                >
                  Save task
                </button>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
