import React from 'react';
import { BreatheWidget } from '../components/dashboard/BreatheWidget';
import { ConsistencyHeatmapWidget } from '../components/dashboard/ConsistencyHeatmapWidget';
import { DrinkWaterWidget } from '../components/dashboard/DrinkWaterWidget';
import { HabitsWidget } from '../components/dashboard/HabitsWidget';
import { HeroLandscapeBanner } from '../components/dashboard/HeroLandscapeBanner';
import { LibraryWidget } from '../components/dashboard/LibraryWidget';
import { LifeBalanceWidget } from '../components/dashboard/LifeBalanceWidget';
import { MoodWidget } from '../components/dashboard/MoodWidget';
import { OrchardWidget } from '../components/dashboard/OrchardWidget';
import { SleepWidget } from '../components/dashboard/SleepWidget';
import { TodayScheduleWidget } from '../components/dashboard/TodayScheduleWidget';
import { TopThreeWidget } from '../components/dashboard/TopThreeWidget';
import { useMeadowStore } from '../store/useMeadowStore';
import type { Book, CalendarEvent, Habit } from '../types';

interface DashboardProps {
  onAddHabit: () => void;
  onEditHabit: (habit: Habit) => void;
  onAddEvent: () => void;
  onEditEvent: (ev: CalendarEvent) => void;
  onAddBook: () => void;
  onEditBook: (book: Book) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onAddHabit,
  onEditHabit,
  onAddEvent,
  onEditEvent,
  onAddBook,
  onEditBook,
}) => {
  const widgets = useMeadowStore((s) => s.settings.widgets);

  return (
    <div className="space-y-4 sm:space-y-5 pb-4">
      {/* Row 1: Panoramic Greeting & Living Meadow */}
      <HeroLandscapeBanner />

      {/* Row 2: Habits (Left ~68%) + Drink Water & Mood (Right ~32%) */}
      {(widgets.habits || widgets.water || widgets.mood) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          {widgets.habits && (
            <div className={widgets.water || widgets.mood ? 'lg:col-span-8 flex flex-col' : 'lg:col-span-12'}>
              <HabitsWidget onAddHabit={onAddHabit} onEditHabit={onEditHabit} />
            </div>
          )}

          {(widgets.water || widgets.mood) && (
            <div className={`${widgets.habits ? 'lg:col-span-4' : 'lg:col-span-12'} flex flex-col gap-4 sm:gap-5`}>
              {widgets.water && <DrinkWaterWidget />}
              {widgets.mood && <MoodWidget />}
            </div>
          )}
        </div>
      )}

      {/* Row 3: Top 3 Today (Left ~33%) + Today's Schedule Sky Arc (Right ~67%) */}
      {(widgets.topThree || widgets.schedule) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          {widgets.topThree && (
            <div className={widgets.schedule ? 'lg:col-span-4' : 'lg:col-span-12'}>
              <TopThreeWidget />
            </div>
          )}
          {widgets.schedule && (
            <div className={widgets.topThree ? 'lg:col-span-8' : 'lg:col-span-12'}>
              <TodayScheduleWidget onAddEvent={onAddEvent} onSelectEvent={onEditEvent} />
            </div>
          )}
        </div>
      )}

      {/* Row 4: Wooden Bookshelf Library (Left ~70%) + Indigo Sleep Moon Arc (Right ~30%) */}
      {(widgets.library || widgets.sleep) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          {widgets.library && (
            <div className={widgets.sleep ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-12'}>
              <LibraryWidget onAddBook={onAddBook} onSelectBook={onEditBook} />
            </div>
          )}
          {widgets.sleep && (
            <div className={widgets.library ? 'lg:col-span-4 xl:col-span-3' : 'lg:col-span-12'}>
              <SleepWidget />
            </div>
          )}
        </div>
      )}

      {/* Row 5: Orchard (Left 3 cols) + Breathe / Life Balance / 37-week Consistency (Right 9 cols) */}
      {(widgets.orchard || widgets.breathe || widgets.balance || widgets.consistency) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          {widgets.orchard && (
            <div className={widgets.breathe || widgets.balance || widgets.consistency ? 'lg:col-span-3' : 'lg:col-span-12'}>
              <OrchardWidget />
            </div>
          )}

          {(widgets.breathe || widgets.balance || widgets.consistency) && (
            <div className={`${widgets.orchard ? 'lg:col-span-9' : 'lg:col-span-12'} flex flex-col gap-4 sm:gap-5`}>
              {(widgets.breathe || widgets.balance) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch">
                  {widgets.breathe && <BreatheWidget />}
                  {widgets.balance && <LifeBalanceWidget />}
                </div>
              )}
              {widgets.consistency && <ConsistencyHeatmapWidget weeks={37} />}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
