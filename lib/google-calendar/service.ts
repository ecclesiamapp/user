import { createAdminClient } from '@/utils/supabase/admin';
import { decryptToken, encryptToken } from './crypto';

const GOOGLE_OAUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v2/userinfo';
const GOOGLE_CALENDAR_API = 'https://www.googleapis.com/calendar/v3';

export interface GoogleCalendarSummary {
  id: string;
  summary: string;
  primary?: boolean;
  accessRole?: string;
}

export interface BusyInterval {
  start: string;
  end: string;
}

interface CalendarConnectionRow {
  id: string;
  parish_id: string;
  clergy_id: string;
  google_email: string | null;
  calendar_id: string;
  calendar_summary: string | null;
  access_token_encrypted: string | null;
  refresh_token_encrypted: string | null;
  token_expires_at: string | null;
  sync_enabled: boolean;
}

export function isGoogleCalendarConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function getGoogleRedirectUri(origin: string): string {
  return `${origin.replace(/\/$/, '')}/api/auth/google-calendar/callback`;
}

export function buildGoogleAuthUrl(params: { origin: string; state: string }): string {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error('GOOGLE_CLIENT_ID não configurado no servidor.');
  }

  const url = new URL(GOOGLE_OAUTH_URL);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', getGoogleRedirectUri(params.origin));
  url.searchParams.set('response_type', 'code');
  url.searchParams.set(
    'scope',
    [
      'https://www.googleapis.com/auth/calendar.events',
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/userinfo.email',
    ].join(' ')
  );
  url.searchParams.set('access_type', 'offline');
  url.searchParams.set('prompt', 'consent');
  url.searchParams.set('state', params.state);

  return url.toString();
}

export async function exchangeCodeForTokens(params: { code: string; redirectUri: string }) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error('Credenciais OAuth do Google não configuradas.');
  }

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code: params.code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: params.redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  const json = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    error_description?: string;
    error?: string;
  };

  if (!res.ok || !json.access_token) {
    throw new Error(json.error_description || json.error || 'Falha ao obter token do Google.');
  }

  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token || null,
    expiresAt: new Date(Date.now() + (json.expires_in || 3600) * 1000).toISOString(),
  };
}

export async function fetchGoogleUserEmail(accessToken: string): Promise<string | null> {
  const res = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { email?: string };
  return json.email || null;
}

async function getValidAccessToken(row: CalendarConnectionRow): Promise<string | null> {
  if (!row.access_token_encrypted && !row.refresh_token_encrypted) return null;

  const expiresMs = row.token_expires_at ? new Date(row.token_expires_at).getTime() : 0;
  const isStillValid = row.access_token_encrypted && expiresMs > Date.now() + 60_000;
  if (isStillValid && row.access_token_encrypted) {
    try {
      return decryptToken(row.access_token_encrypted);
    } catch {
      // Continua para tentar refresh
    }
  }

  if (!row.refresh_token_encrypted) return null;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  const refreshToken = decryptToken(row.refresh_token_encrypted);
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  const json = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!res.ok || !json.access_token) return null;

  const nextExpiresAt = new Date(Date.now() + (json.expires_in || 3600) * 1000).toISOString();
  const supabase = createAdminClient();
  await supabase
    .from('clergy_google_calendars')
    .update({
      access_token_encrypted: encryptToken(json.access_token),
      token_expires_at: nextExpiresAt,
      updated_at: new Date().toISOString(),
    })
    .eq('id', row.id);

  return json.access_token;
}

export async function listCalendarsForClergy(params: {
  parishId: string;
  clergyId: string;
}): Promise<GoogleCalendarSummary[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('clergy_google_calendars')
    .select('*')
    .eq('parish_id', params.parishId)
    .eq('clergy_id', params.clergyId)
    .maybeSingle();

  if (!data) return [];
  const accessToken = await getValidAccessToken(data as CalendarConnectionRow);
  if (!accessToken) return [];

  const res = await fetch(`${GOOGLE_CALENDAR_API}/users/me/calendarList`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return [];

  const json = (await res.json()) as {
    items?: Array<{ id: string; summary?: string; primary?: boolean; accessRole?: string }>;
  };

  return (json.items || [])
    .filter((c) => c.accessRole === 'owner' || c.accessRole === 'writer')
    .map((c) => ({
      id: c.id,
      summary: c.summary || c.id,
      primary: Boolean(c.primary),
      accessRole: c.accessRole,
    }));
}

/**
 * Consulta horários ocupados (FreeBusy) sem expor títulos privados de compromissos.
 */
export async function getClergyBusySlots(params: {
  parishId: string;
  clergyId: string;
  dateStr: string;
}): Promise<BusyInterval[]> {
  if (!isGoogleCalendarConfigured()) return [];

  const supabase = createAdminClient();
  const { data } = await supabase
    .from('clergy_google_calendars')
    .select('*')
    .eq('parish_id', params.parishId)
    .eq('clergy_id', params.clergyId)
    .eq('sync_enabled', true)
    .maybeSingle();

  if (!data) return [];
  const row = data as CalendarConnectionRow;
  const accessToken = await getValidAccessToken(row);
  if (!accessToken) return [];

  const timeMin = `${params.dateStr}T00:00:00-03:00`;
  const timeMax = `${params.dateStr}T23:59:59-03:00`;
  const calendarId = row.calendar_id || 'primary';

  const res = await fetch(`${GOOGLE_CALENDAR_API}/freeBusy`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      timeMin,
      timeMax,
      timeZone: 'America/Sao_Paulo',
      items: [{ id: calendarId }],
    }),
  });

  if (!res.ok) return [];
  const json = (await res.json()) as {
    calendars?: Record<string, { busy?: BusyInterval[] }>;
  };

  return json.calendars?.[calendarId]?.busy || [];
}

/**
 * Cria evento no Google Calendar do padre ao registrar agendamento pastoral.
 */
export async function createGoogleCalendarEvent(params: {
  parishId: string;
  clergyId: string;
  summary: string;
  description: string;
  dateStr: string;
  timeStr: string;
  durationMinutes?: number;
}): Promise<string | null> {
  if (!isGoogleCalendarConfigured()) return null;

  const supabase = createAdminClient();
  const { data } = await supabase
    .from('clergy_google_calendars')
    .select('*')
    .eq('parish_id', params.parishId)
    .eq('clergy_id', params.clergyId)
    .eq('sync_enabled', true)
    .maybeSingle();

  if (!data) return null;
  const row = data as CalendarConnectionRow;
  const accessToken = await getValidAccessToken(row);
  if (!accessToken) return null;

  const duration = params.durationMinutes || 30;
  const startIso = `${params.dateStr}T${params.timeStr}:00-03:00`;
  const endDate = new Date(new Date(startIso).getTime() + duration * 60_000);
  const endIso = endDate.toISOString();

  const calendarId = encodeURIComponent(row.calendar_id || 'primary');
  const res = await fetch(`${GOOGLE_CALENDAR_API}/calendars/${calendarId}/events`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      summary: params.summary,
      description: params.description,
      start: { dateTime: startIso, timeZone: 'America/Sao_Paulo' },
      end: { dateTime: endIso, timeZone: 'America/Sao_Paulo' },
    }),
  });

  if (!res.ok) return null;
  const created = (await res.json()) as { id?: string };

  if (created.id) {
    await supabase
      .from('clergy_google_calendars')
      .update({ last_synced_at: new Date().toISOString() })
      .eq('id', row.id);
  }

  return created.id || null;
}

/**
 * Remove evento do Google Calendar quando o agendamento é cancelado na secretaria.
 */
export async function deleteGoogleCalendarEvent(params: {
  parishId: string;
  clergyId: string;
  eventId: string;
}): Promise<boolean> {
  if (!isGoogleCalendarConfigured() || !params.eventId) return false;

  const supabase = createAdminClient();
  const { data } = await supabase
    .from('clergy_google_calendars')
    .select('*')
    .eq('parish_id', params.parishId)
    .eq('clergy_id', params.clergyId)
    .maybeSingle();

  if (!data) return false;
  const row = data as CalendarConnectionRow;
  const accessToken = await getValidAccessToken(row);
  if (!accessToken) return false;

  const calendarId = encodeURIComponent(row.calendar_id || 'primary');
  const res = await fetch(
    `${GOOGLE_CALENDAR_API}/calendars/${calendarId}/events/${encodeURIComponent(params.eventId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  return res.ok || res.status === 404 || res.status === 410;
}
