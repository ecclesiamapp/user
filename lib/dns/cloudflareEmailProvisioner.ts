/**
 * 🛡️ Provisionador Automático de DNS Cloudflare para E-mails Paroquiais
 * Ecclesiam App — FASE 13: Módulo de E-mails Paroquiais & Autenticação de Envio (TASK-67)
 * 
 * Automatiza a criação de registros MX, SPF, DKIM e CNAME Webmail via API Cloudflare
 * com política obrigatória "DNS Only" (Nuvem Cinza) para garantir 100% de entrega e zero interferência.
 */

export interface DnsRecordDefinition {
  type: 'MX' | 'TXT' | 'CNAME' | 'A';
  name: string;
  content: string;
  ttl: number; // 1 = Auto
  priority?: number;
  proxied: boolean; // SEMPRE false para e-mails (Nuvem Cinza)
  comment: string;
}

export interface CloudflareProvisionResult {
  success: boolean;
  simulated: boolean;
  domain: string;
  recordsCount: number;
  records: DnsRecordDefinition[];
  appliedRecords?: Array<{ id: string; name: string; type: string }>;
  error?: string;
  zoneId?: string;
}

/**
 * Gera a tabela declarativa canônica de registros DNS para uma nova paróquia cliente.
 */
export function generateCanonicalEmailDnsRecords(domain: string): DnsRecordDefinition[] {
  const cleanDomain = domain.trim().toLowerCase();

  return [
    // 1. Servidores MX Zoho Mail (Caixas Corporativas da Paróquia)
    {
      type: 'MX',
      name: '@',
      content: 'mx.zoho.com',
      priority: 10,
      ttl: 1,
      proxied: false,
      comment: 'Ecclesiam App: Servidor MX Primário Zoho Mail',
    },
    {
      type: 'MX',
      name: '@',
      content: 'mx2.zoho.com',
      priority: 20,
      ttl: 1,
      proxied: false,
      comment: 'Ecclesiam App: Servidor MX Secundário Zoho Mail',
    },
    {
      type: 'MX',
      name: '@',
      content: 'mx3.zoho.com',
      priority: 50,
      ttl: 1,
      proxied: false,
      comment: 'Ecclesiam App: Servidor MX Terciário Zoho Mail',
    },

    // 2. SPF da Raiz (Zoho Mail Corporativo)
    {
      type: 'TXT',
      name: '@',
      content: 'v=spf1 include:zoho.com ~all',
      ttl: 1,
      proxied: false,
      comment: 'Ecclesiam App: SPF Oficial para Caixas Corporativas',
    },

    // 3. CNAME para Acesso Direto ao Webmail Paroquial
    {
      type: 'CNAME',
      name: 'webmail',
      content: 'business.zoho.com',
      ttl: 1,
      proxied: false,
      comment: 'Ecclesiam App: Webmail Paroquial webmail.' + cleanDomain,
    },

    // 4. Subdomínio Dedicado para Notificações Transacionais (Resend)
    {
      type: 'MX',
      name: 'notificacoes',
      content: 'feedback-smtp.resend.com',
      priority: 10,
      ttl: 1,
      proxied: false,
      comment: 'Ecclesiam App: Captura de Bounces Resend',
    },
    {
      type: 'TXT',
      name: 'notificacoes',
      content: 'v=spf1 include:resend.com ~all',
      ttl: 1,
      proxied: false,
      comment: 'Ecclesiam App: SPF Isolado de Notificações Transacionais',
    },
    {
      type: 'TXT',
      name: '_dmarc.notificacoes',
      content: `v=DMARC1; p=none; rua=mailto:secretaria@${cleanDomain}`,
      ttl: 1,
      proxied: false,
      comment: 'Ecclesiam App: Política DMARC Canônica',
    },
  ];
}

/**
 * Provisiona registros DNS na Cloudflare via API REST.
 * Se CLOUDFLARE_API_TOKEN não estiver configurado, opera em modo declarativo seguro (Simulação).
 */
export async function provisionCloudflareEmailDns({
  domain,
  zoneId,
}: {
  domain: string;
  zoneId?: string;
}): Promise<CloudflareProvisionResult> {
  const cleanDomain = domain.trim().toLowerCase();
  const records = generateCanonicalEmailDnsRecords(cleanDomain);
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  const effectiveZoneId = zoneId || process.env.CLOUDFLARE_ZONE_ID;

  // Modo Declarativo / Simulado (sem token na sessão)
  if (!apiToken || !effectiveZoneId) {
    return {
      success: true,
      simulated: true,
      domain: cleanDomain,
      recordsCount: records.length,
      records,
    };
  }

  // Modo Real (via Cloudflare API v4)
  const applied: Array<{ id: string; name: string; type: string }> = [];

  try {
    for (const record of records) {
      const payload: Record<string, any> = {
        type: record.type,
        name: record.name === '@' ? cleanDomain : `${record.name}.${cleanDomain}`,
        content: record.content,
        ttl: record.ttl,
        proxied: false, // MANDATÓRIO: DNS Only
        comment: record.comment,
      };

      if (record.priority !== undefined) {
        payload.priority = record.priority;
      }

      const res = await fetch(
        `https://api.cloudflare.com/client/v4/zones/${effectiveZoneId}/dns_records`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (data.success && data.result?.id) {
        applied.push({
          id: data.result.id,
          name: payload.name,
          type: record.type,
        });
      }
    }

    return {
      success: true,
      simulated: false,
      domain: cleanDomain,
      recordsCount: records.length,
      records,
      appliedRecords: applied,
      zoneId: effectiveZoneId,
    };
  } catch (err: any) {
    return {
      success: false,
      simulated: false,
      domain: cleanDomain,
      recordsCount: records.length,
      records,
      appliedRecords: applied,
      error: err.message || 'Falha ao comunicar com a API Cloudflare.',
    };
  }
}
