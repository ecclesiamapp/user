'use client';

import React, { useMemo } from 'react';
import { CalendarDays, Church } from 'lucide-react';
import { MassSchedule } from '@/types';
import { Badge } from '@/components/ui';
import { ScheduleItem } from './ScheduleItem';

export type ScheduleGroupMode = 'day' | 'community';

const DAY_ORDER: MassSchedule['day_of_week'][] = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

interface ScheduleGroupedListProps {
  schedules: MassSchedule[];
  groupBy: ScheduleGroupMode;
  onEdit: (schedule: MassSchedule) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string, currentStatus: boolean) => void;
  actionLoadingId: string | null;
}

export function ScheduleGroupedList({
  schedules,
  groupBy,
  onEdit,
  onDelete,
  onToggleActive,
  actionLoadingId,
}: ScheduleGroupedListProps) {
  const groups = useMemo(() => {
    if (groupBy === 'day') {
      const byDay = new Map<string, MassSchedule[]>();
      for (const day of DAY_ORDER) {
        byDay.set(day, []);
      }

      for (const s of schedules) {
        const list = byDay.get(s.day_of_week) || [];
        list.push(s);
        byDay.set(s.day_of_week, list);
      }

      return Array.from(byDay.entries())
        .filter(([, list]) => list.length > 0)
        .map(([day, list]) => ({
          key: day,
          label: day,
          isHeadquarters: false,
          items: [...list].sort((a, b) => a.time.localeCompare(b.time)),
        }));
    }

    const byComm = new Map<
      string,
      { label: string; isHeadquarters: boolean; items: MassSchedule[] }
    >();

    for (const s of schedules) {
      const key = s.community_id || 'sem-comunidade';
      const existing = byComm.get(key);
      if (existing) {
        existing.items.push(s);
      } else {
        byComm.set(key, {
          label: s.community?.name || 'Comunidade',
          isHeadquarters: Boolean(s.community?.is_headquarters),
          items: [s],
        });
      }
    }

    return Array.from(byComm.entries())
      .map(([key, group]) => ({
        key,
        label: group.label,
        isHeadquarters: group.isHeadquarters,
        items: [...group.items].sort((a, b) => {
          const dayDiff =
            DAY_ORDER.indexOf(a.day_of_week) - DAY_ORDER.indexOf(b.day_of_week);
          if (dayDiff !== 0) return dayDiff;
          return a.time.localeCompare(b.time);
        }),
      }))
      .sort((a, b) => {
        if (a.isHeadquarters !== b.isHeadquarters) {
          return a.isHeadquarters ? -1 : 1;
        }
        return a.label.localeCompare(b.label);
      });
  }, [schedules, groupBy]);

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div
          key={group.key}
          className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] overflow-hidden shadow-xs"
        >
          <div className="px-4 py-3 border-b border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {groupBy === 'day' ? (
                <CalendarDays className="w-4 h-4 text-[var(--primary)] shrink-0" />
              ) : (
                <Church className="w-4 h-4 text-[var(--primary)] shrink-0" />
              )}
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--dash-text-primary)] truncate">
                {group.label}
              </h2>
              {group.isHeadquarters && (
                <Badge variant="active" className="text-[11px]">
                  Sede
                </Badge>
              )}
            </div>
            <Badge variant="default">
              {group.items.length} {group.items.length === 1 ? 'horário' : 'horários'}
            </Badge>
          </div>

          <div className="divide-y divide-[var(--dash-border)]">
            {group.items.map((schedule) => (
              <ScheduleItem
                key={schedule.id}
                schedule={schedule}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleActive={onToggleActive}
                isActionLoading={actionLoadingId === schedule.id}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
