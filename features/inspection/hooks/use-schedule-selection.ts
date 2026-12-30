import { useState } from 'react';
import { todayInVietnam } from '../schedule-month';
import type { InspectionSchedule } from '../types/inspection.types';

type Entry = { schedule: InspectionSchedule; selected: boolean };

type State = {
  scope: string;
  source?: InspectionSchedule[];
  entries: Map<string, Entry>;
};

export function useScheduleSelection(
  scope: string,
  schedules: InspectionSchedule[] | undefined,
) {
  const [currentMonth] = useState(() => todayInVietnam().slice(0, 7));
  const [state, setState] = useState<State>({ scope, entries: new Map() });

  if (state.scope !== scope || state.source !== schedules) {
    const entries = new Map(state.scope === scope ? state.entries : []);
    for (const schedule of schedules ?? [])
      entries.set(schedule.id, {
        schedule,
        selected:
          entries.get(schedule.id)?.selected ??
          Boolean(schedule.inspectionDay?.startsWith(currentMonth)),
      });
    setState({ scope, source: schedules, entries });
  }

  const selected = [...state.entries.values()].filter(
    (entry) => entry.selected,
  );

  return {
    currentMonth,
    selectAll(schedules: InspectionSchedule[]) {
      setState((current) => {
        const entries = new Map(current.entries);
        for (const schedule of schedules)
          entries.set(schedule.id, { schedule, selected: true });
        return { ...current, entries };
      });
    },
    selectedIds: selected.map((entry) => entry.schedule.id),
    selectedSchedules: selected.map((entry) => entry.schedule),
    changeSelection(ids: string[]) {
      const next = new Set(ids);
      setState((current) => ({
        ...current,
        entries: new Map(
          [...current.entries].map(([id, entry]) => [
            id,
            { ...entry, selected: next.has(id) },
          ]),
        ),
      }));
    },
  };
}
