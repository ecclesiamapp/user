import { type BaseEmailResult, DEFAULT_FROM_EMAIL, escapeHtml, resend } from '@/utils/resend';

export const DEFAULT_SAAS_ADMIN_URL = 'https://ecclesiamapp.com.br';

/**
 * Resolve a URL base do painel SaaS para links de login e convite administrativo.
 * Nunca retorna o domínio público da paróquia (pois `/admin` e `/login` são bloqueados lá pelo proxy).
 */
export function resolveSaasAdminBaseUrl(
  requestOrigin?: string | null,
  configuredSaasUrl: string | undefined = process.env.NEXT_PUBLIC_SAAS_URL
): string {
  const configured = configuredSaasUrl?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }

  const origin = (requestOrigin || '').trim().replace(/\/+$/, '');
  if (
    origin &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  ) {
    return origin;
  }

  return DEFAULT_SAAS_ADMIN_URL;
}

export interface SendUserInviteEmailParams {
  to: string;
  recipientName: string;
  roleLabel: string;
  parishName: string;
  loginUrl: string;
  actionLink?: string | null;
  communityName?: string | null;
}

/**
 * Envia e-mail transacional white-label de convite e primeiro acesso para colaboradores da paróquia.
 */
export async function sendUserInviteEmail({
  to,
  recipientName,
  roleLabel,
  parishName,
  loginUrl,
  actionLink,
  communityName,
}: SendUserInviteEmailParams): Promise<BaseEmailResult> {
  const safeName = escapeHtml(recipientName);
  const safeRole = escapeHtml(roleLabel);
  const safeParish = escapeHtml(parishName || 'Secretaria Paroquial');
  const safeEmail = escapeHtml(to);
  const safeLoginUrl = escapeHtml(loginUrl);
  const safeActionLink = escapeHtml(actionLink || loginUrl);
  const safeCommunity = communityName ? escapeHtml(communityName) : null;

  const fromAddressMatch = DEFAULT_FROM_EMAIL.match(/<([^>]+)>/);
  const sanitizedParishSender = (parishName || 'Secretaria Paroquial').replace(/[<>"]/g, '').trim();
  const fromHeader = fromAddressMatch
    ? `${sanitizedParishSender} <${fromAddressMatch[1]}>`
    : DEFAULT_FROM_EMAIL;

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Convite de Acesso — ${safeParish}</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#F6F1EA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#2D1B1A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E8DFD3;box-shadow:0 8px 24px rgba(45,27,26,0.06);">
    <tr>
      <td style="background:linear-gradient(135deg,#6E1418 0%,#8B1E22 100%);padding:32px 28px;text-align:center;">
        <div style="display:inline-block;padding:5px 14px;border-radius:999px;background-color:rgba(200,164,99,0.18);border:1px solid rgba(200,164,99,0.45);color:#F3DFB8;font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:12px;">
          Convite de Acesso Pastoral
        </div>
        <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;color:#FFFFFF;">
          Paz e Bem, ${safeName}!
        </h1>
        <p style="margin:8px 0 0;font-size:13px;color:#F3E6E0;">
          ${safeParish}
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#4A3533;">
          Seu acesso administrativo foi habilitado para colaborar na gestão pastoral e paroquial. Confira abaixo os detalhes da sua credencial:
        </p>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F2;border:1px solid #EBE2D6;border-radius:12px;margin-bottom:22px;">
          <tr>
            <td style="padding:12px 16px;border-bottom:1px solid #EBE2D6;font-size:13px;color:#6E5755;width:38%;">Perfil / Cargo:</td>
            <td style="padding:12px 16px;border-bottom:1px solid #EBE2D6;font-size:13px;font-weight:700;color:#2D1B1A;">${safeRole}</td>
          </tr>
          ${
            safeCommunity
              ? `<tr>
            <td style="padding:12px 16px;border-bottom:1px solid #EBE2D6;font-size:13px;color:#6E5755;">Comunidade:</td>
            <td style="padding:12px 16px;border-bottom:1px solid #EBE2D6;font-size:13px;font-weight:700;color:#2D1B1A;">${safeCommunity}</td>
          </tr>`
              : ''
          }
          <tr>
            <td style="padding:12px 16px;border-bottom:1px solid #EBE2D6;font-size:13px;color:#6E5755;">E-mail de Login:</td>
            <td style="padding:12px 16px;border-bottom:1px solid #EBE2D6;font-size:13px;font-weight:700;color:#2D1B1A;">${safeEmail}</td>
          </tr>
          <tr>
            <td style="padding:12px 16px;font-size:13px;color:#6E5755;">Portal de Acesso:</td>
            <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#8B1E22;word-break:break-all;">${safeLoginUrl}</td>
          </tr>
        </table>

        <div style="text-align:center;margin:26px 0;">
          <a href="${safeActionLink}" style="display:inline-block;padding:13px 28px;border-radius:12px;background-color:#8B1E22;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;">
            Acessar Painel e Definir Senha
          </a>
        </div>

        <div style="padding:14px 16px;border-radius:12px;background-color:#FDF8EE;border:1px solid #EBD7B0;font-size:12px;line-height:1.55;color:#6D5224;">
          <strong>Segurança:</strong> Este link é pessoal e possui validade limitada. Caso o link expire, acesse <strong>${safeLoginUrl}</strong> e clique em <em>"Link Mágico"</em> ou <em>"Esqueci minha senha"</em> usando o e-mail cadastrado.
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 28px;background-color:#FAF7F2;border-top:1px solid #EBE2D6;text-align:center;font-size:12px;color:#7D6664;">
        Deus abençoe sua missão pastoral!<br>
        <strong>${safeParish}</strong>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  if (!resend) {
    console.info(`[RESEND MOCK] Convite de acesso enviado para ${to} (${roleLabel})`);
    return { success: true, simulated: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: fromHeader,
      to: [to],
      subject: `Convite de Acesso ao Painel — ${parishName || 'Secretaria Paroquial'}`,
      html,
    });

    if (error) {
      console.error('[RESEND INVITE ERROR]', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro ao enviar e-mail de convite.';
    console.error('[RESEND INVITE EXCEPTION]', err);
    return { success: false, error: message };
  }
}
