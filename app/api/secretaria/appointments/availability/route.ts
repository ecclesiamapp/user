import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient, hasServiceRoleKey } from '@/utils/supabase/admin';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { getClergyBusySlots } from '@/lib/google-calendar/service';

export const dynamic = 'force-dynamic';

const CANDIDATE_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
];

/**
 * GET /api/secretaria/appointments/availability?parishId=...&date=YYYY-MM-DD&clergyId=...
 * Combina horários ocupados do banco + FreeBusy do Google Calendar (sem expor títulos privados).
 */
export async function GET(req: NextRequest) {
  const parishId = req.nextUrl.searchParams.get('parishId')?.trim();
  const dateStr = req.nextUrl.searchParams.get('date')?.trim();
  const clergyId = req.nextUrl.searchParams.get('clergyId')?.trim();

  if (!parishId || !dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return NextResponse.json({ bookedTimes: [] });
  }

  try {
    const cookieStore = await cookies();
    const supabase = hasServiceRoleKey()
      ? createAdminClient()
      : createClient(cookieStore);

    let query = supabase
      .from('pastoral_appointments')
      .select('appointment_time')
      .eq('parish_id', parishId)
      .eq('appointment_date', dateStr)
      .in('status', ['pendente', 'confirmado']);

    if (clergyId) {
      query = query.eq('clergy_id', clergyId);
    }

    const [{ data }, busyIntervals] = await Promise.all([
      query,
      clergyId
        ? getClergyBusySlots({ parishId, clergyId, dateStr }).catch(() => [])
        : Promise.resolve([]),
    ]);

    const bookedSet = new Set<string>(
      (data || []).map((item: { appointment_time: string }) => item.appointment_time)
    );

    if (busyIntervals.length > 0) {
      for (const slot of CANDIDATE_SLOTS) {
        const slotStartMs = new Date(`${dateStr}T${slot}:00-03:00`).getTime();
        const slotEndMs = slotStartMs + 30 * 60_000;

        const overlaps = busyIntervals.some((interval) => {
          const busyStart = new Date(interval.start).getTime();
          const busyEnd = new Date(interval.end).getTime();
          return slotStartMs < busyEnd && slotEndMs > busyStart;
        });

        if (overlaps) {
          bookedSet.add(slot);
        }
      }
    }

    return NextResponse.json({ bookedTimes: Array.from(bookedSet) });
  } catch (err) {
    console.warn('[appointments/availability] Falha ao consultar disponibilidade:', err);
    return NextResponse.json({ bookedTimes: [] });
  }
}
