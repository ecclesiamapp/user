import { createClient } from '@/utils/supabase/client';
import type { ParishionerSession } from '@/types/parishioner';
import type { PastoralAppointment, MassIntention } from '@/types';
import { CATEDRAL_PARISH_ID } from './brand';

const SESSION_STORAGE_KEY = 'ecclesiam_parishioner_session';

/**
 * Lê a sessão do paroquiano armazenada no navegador (LocalStorage)
 */
export function getStoredParishionerSession(): ParishionerSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ParishionerSession;
  } catch {
    return null;
  }
}

/**
 * Salva a sessão do paroquiano no navegador
 */
export function setStoredParishionerSession(session: ParishionerSession): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch (err) {
    console.error('Erro ao salvar sessão do paroquiano:', err);
  }
}

/**
 * Limpa a sessão do paroquiano (Logout)
 */
export function clearStoredParishionerSession(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (err) {
    console.error('Erro ao limpar sessão:', err);
  }
}

/**
 * Salva a Comunidade Eclesial de Base (CEB) favorita do fiel
 */
export function updateFavoriteCommunity(
  communityId: string,
  communityName: string
): ParishionerSession | null {
  const current = getStoredParishionerSession();
  if (!current) return null;

  const updated: ParishionerSession = {
    ...current,
    favorite_community_id: communityId,
    favorite_community_name: communityName,
  };

  setStoredParishionerSession(updated);
  return updated;
}

import { sanitizePostgrestFilterToken } from '@/lib/security/postgrest';

export { sanitizePostgrestFilterToken };

/**
 * Busca agendamentos pastorais com os padres vinculados ao telefone ou protocolo do fiel
 */
export async function fetchParishionerAppointments(
  phone: string,
  protocol?: string | null
): Promise<PastoralAppointment[]> {
  try {
    const cleanPhone = phone.replace(/\D/g, '');
    const safeProtocol = protocol ? sanitizePostgrestFilterToken(protocol) : '';

    if (cleanPhone.length < 10 && safeProtocol.length < 6) {
      return [];
    }

    const supabase = createClient();

    // 1. Tentar via RPC Segura (RLS Hardening)
    const { data: rpcData, error: rpcError } = await supabase.rpc(
      'lookup_parishioner_appointments',
      {
        p_parish_id: CATEDRAL_PARISH_ID,
        p_phone: cleanPhone,
        p_protocol: protocol || null,
      }
    );

    if (!rpcError && rpcData) {
      return rpcData as PastoralAppointment[];
    }

    // 2. Fallback de compatibilidade direta
    let query = supabase
      .from('pastoral_appointments')
      .select('*, clergy:clergy_id(*), community:community_id(*)')
      .eq('parish_id', CATEDRAL_PARISH_ID);

    if (safeProtocol) {
      query = query.or(`parishioner_phone.ilike.%${cleanPhone}%,id.eq.${safeProtocol}`);
    } else if (cleanPhone) {
      query = query.ilike('parishioner_phone', `%${cleanPhone.slice(-8)}%`);
    }

    const { data, error } = await query.order('appointment_date', { ascending: true });

    if (error || !data) {
      return [];
    }

    return data as PastoralAppointment[];
  } catch (err) {
    console.error('Erro ao buscar agendamentos do fiel:', err);
    return [];
  }
}

/**
 * Busca intenções de Santa Missa (Púlpito A4) vinculadas ao telefone ou protocolo do fiel
 */
export async function fetchParishionerIntentions(
  phone: string,
  protocol?: string | null
): Promise<MassIntention[]> {
  try {
    const cleanPhone = phone.replace(/\D/g, '');
    const safeProtocol = protocol ? sanitizePostgrestFilterToken(protocol) : '';

    if (cleanPhone.length < 10 && safeProtocol.length < 6) {
      return [];
    }

    const supabase = createClient();

    // 1. Tentar via RPC Segura (RLS Hardening)
    const { data: rpcData, error: rpcError } = await supabase.rpc(
      'lookup_parishioner_intentions',
      {
        p_parish_id: CATEDRAL_PARISH_ID,
        p_phone: cleanPhone,
        p_protocol: protocol || null,
      }
    );

    if (!rpcError && rpcData) {
      return rpcData as MassIntention[];
    }

    // 2. Fallback de compatibilidade direta
    let query = supabase
      .from('mass_intentions')
      .select('*')
      .eq('parish_id', CATEDRAL_PARISH_ID);

    if (safeProtocol) {
      query = query.or(`contact_phone.ilike.%${cleanPhone}%,protocol_code.ilike.%${safeProtocol}%`);
    } else if (cleanPhone) {
      query = query.ilike('contact_phone', `%${cleanPhone.slice(-8)}%`);
    }

    const { data, error } = await query.order('celebration_date', { ascending: false });

    if (error || !data) {
      return [];
    }

    return data as MassIntention[];
  } catch (err) {
    console.error('Erro ao buscar intenções do fiel:', err);
    return [];
  }
}

/**
 * Cancela previamente um agendamento pastoral com o sacerdote
 */
export async function cancelParishionerAppointment(
  appointmentId: string,
  parishionerPhone?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const cleanPhone = (parishionerPhone || '').replace(/\D/g, '');
    if (!appointmentId || cleanPhone.length < 10) {
      return {
        success: false,
        error: 'Informe o telefone com DDD cadastrado no agendamento para confirmar o cancelamento.',
      };
    }

    const supabase = createClient();
    const { data: rpcData, error: rpcError } = await supabase.rpc(
      'cancel_parishioner_appointment',
      {
        p_appointment_id: appointmentId,
        p_phone: cleanPhone,
      }
    );

    if (rpcError) {
      return { success: false, error: rpcError.message };
    }

    if (rpcData !== true) {
      return {
        success: false,
        error: 'Não foi possível localizar ou validar a titularidade deste agendamento.',
      };
    }

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Falha na conexão';
    return { success: false, error: msg };
  }
}

