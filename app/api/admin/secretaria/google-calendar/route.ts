import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { requireAuthenticatedAdmin } from '@/lib/security/serverAuth';
import {
  createGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
  isGoogleCalendarConfigured,
  listCalendarsForClergy,
} from '@/lib/google-calendar/service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/secretaria/google-calendar
 * Lista conexões (sem expor tokens) ou lista agendas disponíveis de um sacerdote (?clergyId=...&action=calendars).
 */
export async function GET(req: NextRequest) {
  const requestedParishId = req.nextUrl.searchParams.get('parishId')?.trim() || null;
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ['superadmin', 'paroco', 'secretaria'],
    requestedParishId,
  });
  if (!auth.ok) return auth.response;

  const parishId = requestedParishId || auth.parishId;
  if (!parishId) {
    return NextResponse.json({ error: 'Paróquia não identificada.' }, { status: 400 });
  }

  const clergyId = req.nextUrl.searchParams.get('clergyId')?.trim();
  const action = req.nextUrl.searchParams.get('action');

  if (action === 'calendars' && clergyId) {
    const calendars = await listCalendarsForClergy({ parishId, clergyId });
    return NextResponse.json({ calendars, configured: isGoogleCalendarConfigured() });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('clergy_google_calendars')
    .select('clergy_id, google_email, calendar_id, calendar_summary, sync_enabled, last_synced_at')
    .eq('parish_id', parishId);

  if (error) {
    // Tabela ainda não migrada não deve quebrar a tela do clero
    return NextResponse.json({
      connections: [],
      configured: isGoogleCalendarConfigured(),
      migrationPending: error.code === '42P01',
    });
  }

  return NextResponse.json({
    connections: data || [],
    configured: isGoogleCalendarConfigured(),
  });
}

/**
 * PATCH /api/admin/secretaria/google-calendar
 * Atualiza qual calendário Google usar ou liga/desliga a sincronização.
 */
export async function PATCH(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as {
    parishId?: string;
    clergyId?: string;
    calendarId?: string;
    calendarSummary?: string;
    syncEnabled?: boolean;
  } | null;

  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ['superadmin', 'paroco', 'secretaria'],
    requestedParishId: body?.parishId || null,
  });
  if (!auth.ok) return auth.response;

  const parishId = body?.parishId || auth.parishId;
  if (!parishId || !body?.clergyId) {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
  }

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (typeof body.calendarId === 'string' && body.calendarId.trim()) {
    updatePayload.calendar_id = body.calendarId.trim();
  }
  if (typeof body.calendarSummary === 'string') {
    updatePayload.calendar_summary = body.calendarSummary.trim();
  }
  if (typeof body.syncEnabled === 'boolean') {
    updatePayload.sync_enabled = body.syncEnabled;
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('clergy_google_calendars')
    .update(updatePayload)
    .eq('parish_id', parishId)
    .eq('clergy_id', body.clergyId);

  if (error) {
    console.error('[admin/secretaria/google-calendar PATCH]', error.message);
    return NextResponse.json({ error: 'Falha ao atualizar configuração do Google Calendar.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

/**
 * DELETE /api/admin/secretaria/google-calendar?clergyId=...&parishId=...
 */
export async function DELETE(req: NextRequest) {
  const requestedParishId = req.nextUrl.searchParams.get('parishId')?.trim() || null;
  const clergyId = req.nextUrl.searchParams.get('clergyId')?.trim();

  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ['superadmin', 'paroco', 'secretaria'],
    requestedParishId,
  });
  if (!auth.ok) return auth.response;

  const parishId = requestedParishId || auth.parishId;
  if (!parishId || !clergyId) {
    return NextResponse.json({ error: 'Parâmetros inválidos.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('clergy_google_calendars')
    .delete()
    .eq('parish_id', parishId)
    .eq('clergy_id', clergyId);

  if (error) {
    console.error('[admin/secretaria/google-calendar DELETE]', error.message);
    return NextResponse.json({ error: 'Falha ao desconectar Google Calendar.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

/**
 * POST /api/admin/secretaria/google-calendar
 * Sincroniza cancelamento ou criação manual de um agendamento no Google Calendar.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as {
    parishId?: string;
    appointmentId?: string;
    status?: string;
  } | null;

  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ['superadmin', 'paroco', 'secretaria'],
    requestedParishId: body?.parishId || null,
  });
  if (!auth.ok) return auth.response;

  const parishId = body?.parishId || auth.parishId;
  if (!parishId || !body?.appointmentId) {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: appointment } = await supabase
    .from('pastoral_appointments')
    .select('*')
    .eq('id', body.appointmentId)
    .eq('parish_id', parishId)
    .maybeSingle();

  if (!appointment || !appointment.clergy_id) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  if (body.status === 'cancelado' && appointment.google_event_id) {
    await deleteGoogleCalendarEvent({
      parishId,
      clergyId: appointment.clergy_id,
      eventId: appointment.google_event_id,
    });
    await supabase
      .from('pastoral_appointments')
      .update({ google_event_id: null })
      .eq('id', appointment.id);
    return NextResponse.json({ ok: true, deleted: true });
  }

  if (body.status === 'confirmado' && !appointment.google_event_id) {
    const eventId = await createGoogleCalendarEvent({
      parishId,
      clergyId: appointment.clergy_id,
      summary: `Atendimento Pastoral: ${appointment.parishioner_name}`,
      description: `Tipo: ${appointment.appointment_type}\nTelefone: ${appointment.parishioner_phone}\n${appointment.notes || ''}`,
      dateStr: appointment.appointment_date,
      timeStr: appointment.appointment_time,
      durationMinutes: appointment.duration_minutes || 30,
    });
    if (eventId) {
      await supabase
        .from('pastoral_appointments')
        .update({ google_event_id: eventId })
        .eq('id', appointment.id);
    }
    return NextResponse.json({ ok: true, created: Boolean(eventId) });
  }

  return NextResponse.json({ ok: true });
}
