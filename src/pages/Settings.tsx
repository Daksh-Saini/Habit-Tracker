import React, { useRef, useState } from 'react';
import {
  Download,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { AvatarBadge } from '../components/common/AvatarBadge';
import { useMeadowStore } from '../store/useMeadowStore';
import type { DashboardWidgetsConfig, TimeOfDay } from '../types';

const WIDGET_LABELS: { key: keyof DashboardWidgetsConfig; label: string }[] = [
  { key: 'habits', label: 'Habits grid' },
  { key: 'water', label: 'Drink water glass' },
  { key: 'mood', label: 'Mood & energy' },
  { key: 'topThree', label: 'Top 3 today' },
  { key: 'schedule', label: "Today's schedule arc" },
  { key: 'library', label: 'Library bookshelf' },
  { key: 'sleep', label: 'Sleep moon dial' },
  { key: 'orchard', label: 'Orchard growth tree' },
  { key: 'breathe', label: 'Breathe lotus' },
  { key: 'balance', label: 'Life balance rings' },
  { key: 'consistency', label: '37-week heatmap' },
];

export const SettingsPage: React.FC = () => {
  const settings = useMeadowStore((s) => s.settings);
  const hasDemoData = useMeadowStore((s) => s.hasDemoData);
  const updateSettings = useMeadowStore((s) => s.updateSettings);
  const toggleWidget = useMeadowStore((s) => s.toggleWidget);
  const setWaterGoal = useMeadowStore((s) => s.setWaterGoal);
  const resetDemoData = useMeadowStore((s) => s.resetDemoData);
  const clearAllData = useMeadowStore((s) => s.clearAllData);
  const exportDataJson = useMeadowStore((s) => s.exportDataJson);
  const importDataJson = useMeadowStore((s) => s.importDataJson);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleExport = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meadow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importDataJson(text);
    setImportStatus(res.message);
    e.target.value = '';
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSettings({ avatarType: 'upload', avatarDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5 pb-6 max-w-4xl">
      <div className="pt-1">
        <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
          Preferences &amp; Data
        </p>
        <h1 className="font-display text-[48px] sm:text-[54px] leading-none mt-1">
          Settings
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Local-first workspace: everything stays privately inside your browser storage.
        </p>
      </div>

      {/* Profile Section */}
      <section className="meadow-card p-6 space-y-5">
        <h2 className="font-display text-3xl leading-none">Personal profile</h2>
        <div className="flex flex-wrap items-center gap-5">
          <AvatarBadge size={68} />
          <div className="flex-1 min-w-[200px] space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Display name
              </label>
              <input
                value={settings.displayName}
                onChange={(e) => updateSettings({ displayName: e.target.value })}
                className="w-full max-w-xs rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(['illustrated', 'initials'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateSettings({ avatarType: mode })}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize ${
                    settings.avatarType === mode
                      ? 'bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)]'
                      : 'bg-[var(--bg-card-alt)] text-[var(--text-secondary)]'
                  }`}
                >
                  {mode} portrait
                </button>
              ))}
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium bg-[var(--bg-card-alt)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)]"
              >
                Upload photo
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Appearance & Atmosphere */}
      <section className="meadow-card p-6 space-y-5">
        <h2 className="font-display text-3xl leading-none">Appearance</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
              Botanical theme
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={`flex-1 rounded-2xl border p-3 text-sm font-medium inline-flex items-center justify-center gap-2 ${
                  settings.theme === 'light'
                    ? 'border-[var(--accent-walnut)] bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-card-alt)]'
                }`}
              >
                <Sun size={16} /> Light Ivory
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`flex-1 rounded-2xl border p-3 text-sm font-medium inline-flex items-center justify-center gap-2 ${
                  settings.theme === 'dark'
                    ? 'border-[var(--accent-walnut)] bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-card-alt)]'
                }`}
              >
                <Moon size={16} /> Dark Moss
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
              Landscape atmosphere
            </label>
            <select
              value={settings.timeOfDayOverride}
              onChange={(e) =>
                updateSettings({ timeOfDayOverride: e.target.value as 'auto' | TimeOfDay })
              }
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-3 text-sm"
            >
              <option value="auto">Auto (follow local time)</option>
              <option value="dawn">Dawn sunrise</option>
              <option value="morning">Sunlit morning</option>
              <option value="afternoon">Golden afternoon</option>
              <option value="night">Starlit night</option>
            </select>
          </div>
        </div>
      </section>

      {/* Targets & Formatting */}
      <section className="meadow-card p-6 space-y-4">
        <h2 className="font-display text-3xl leading-none">Daily targets &amp; format</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Water goal (glasses)
            </label>
            <input
              type="number"
              min={1}
              max={24}
              value={settings.waterGoal}
              onChange={(e) => setWaterGoal(Number(e.target.value))}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Yearly reading goal
            </label>
            <input
              type="number"
              min={1}
              max={200}
              value={settings.yearlyReadingGoal}
              onChange={(e) =>
                updateSettings({ yearlyReadingGoal: Math.max(1, Number(e.target.value)) })
              }
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Week starts on
            </label>
            <select
              value={settings.weekStart}
              onChange={(e) =>
                updateSettings({ weekStart: e.target.value as 'monday' | 'sunday' })
              }
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2 text-sm"
            >
              <option value="monday">Monday</option>
              <option value="sunday">Sunday</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Time format
            </label>
            <select
              value={settings.timeFormat}
              onChange={(e) =>
                updateSettings({ timeFormat: e.target.value as '12h' | '24h' })
              }
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2 text-sm"
            >
              <option value="12h">12-hour (9:30 am)</option>
              <option value="24h">24-hour (09:30)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Dashboard Widget Customizer */}
      <section className="meadow-card p-6 space-y-4">
        <div>
          <h2 className="font-display text-3xl leading-none">Dashboard widgets</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Toggle which cards appear on your main dashboard.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {WIDGET_LABELS.map((w) => {
            const on = settings.widgets[w.key];
            return (
              <button
                key={w.key}
                type="button"
                onClick={() => toggleWidget(w.key)}
                className={`flex items-center justify-between rounded-2xl border px-4 py-2.5 text-sm transition-colors ${
                  on
                    ? 'border-[#7FA186] bg-[#EAF2EB] dark:bg-[#2A3A2D] text-[var(--text-primary)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-card-alt)] text-[var(--text-muted)]'
                }`}
              >
                <span>{w.label}</span>
                <span
                  className={`h-5 w-9 rounded-full p-0.5 transition-colors flex ${
                    on ? 'bg-[#5B8065] justify-end' : 'bg-black/15 justify-start'
                  }`}
                >
                  <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Notifications */}
      <section className="meadow-card p-6 space-y-3">
        <h2 className="font-display text-3xl leading-none mb-2">Gentle nudges</h2>
        {(
          [
            ['habitReminders', 'Daily habit reminders'],
            ['hydrationNudges', 'Afternoon hydration nudge'],
            ['bedtimeReminder', 'Evening wind-down cue'],
            ['weeklySummary', 'Weekly growth reflection summary'],
          ] as const
        ).map(([k, label]) => (
          <label
            key={k}
            className="flex items-center justify-between rounded-2xl bg-[var(--bg-card-alt)] px-4 py-3 cursor-pointer text-sm"
          >
            <span>{label}</span>
            <input
              type="checkbox"
              checked={settings.notifications[k]}
              onChange={(e) =>
                updateSettings({
                  notifications: { ...settings.notifications, [k]: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[#8C623F]"
            />
          </label>
        ))}
      </section>

      {/* Data Persistence & Reset */}
      <section className="meadow-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-3xl leading-none">Data &amp; backups</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {hasDemoData
                ? 'Includes sample demo records. Your own changes are preserved until reset.'
                : 'Showing only your personal Meadow workspace stored in this browser.'}
            </p>
          </div>
          {hasDemoData && (
            <span className="rounded-full bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)] px-3 py-1 text-[11px] font-semibold">
              Demo data active
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2"
          >
            <Download size={15} /> Export JSON backup
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-full border border-[var(--border-medium)] bg-[var(--bg-card-alt)] hover:bg-[var(--bg-card-muted)] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2"
          >
            <Upload size={15} /> Import backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Load sample demo data? Current records will be replaced.')) {
                resetDemoData();
              }
            }}
            className="rounded-full border border-[var(--border-medium)] bg-[var(--bg-card-alt)] hover:bg-[var(--bg-card-muted)] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2"
          >
            <RotateCcw size={15} /> Load demo data
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Remove ALL stored data including your name and restart from the welcome screen?')) {
                clearAllData();
              }
            }}
            className="rounded-full border border-[#D9A7A7] bg-[#FBF0F0] text-[#9E3F3F] hover:bg-[#F7E0E0] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2"
          >
            <Trash2 size={15} /> Clear all data &amp; restart
          </button>
        </div>
        {importStatus && <p className="text-xs text-[var(--accent-forest)] font-medium">{importStatus}</p>}
      </section>
    </div>
  );
};
