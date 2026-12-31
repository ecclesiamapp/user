import { type BaseEmailResult, DEFAULT_FROM_EMAIL, escapeHtml, resend } from '@/utils/resend';

export interface SendAuthLinkEmailParams {
  to: string;
  mode: 'magic' | 'reset';
  actionLink: string;
  parishName: string;
  recipientName?: string | null;
  logoUrl?: string | null;
  primaryColor?: string | null;
}

function resolveSafeHexColor(color?: string | null): string {
  const trimmed = (color || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : '#8B1E22';
}

function resolveSafeLogoUrl(url?: string | null): string | null {
  const trimmed = (url || '').trim();
  return /^https?:\/\/.+/.test(trimmed) ? trimmed : null;
}

/**
 * Envia e-mail transacional white-label em português para Link Mágico ou Redefinição de Senha,
 * substituindo o template padrão em inglês do Supabase Auth.
 */
export async function sendAuthLinkEmail({
  to,
  mode,
  actionLink,
  parishName,
  recipientName,
  logoUrl,
  primaryColor,
}: SendAuthLinkEmailParams): Promise<BaseEmailResult> {
  const safeParish = escapeHtml(parishName || 'Secretaria Paroquial');
  const safeActionLink = escapeHtml(actionLink);
  const safeRecipient = recipientName ? escapeHtml(recipientName) : null;
  const brandColor = resolveSafeHexColor(primaryColor);
  const safeLogo = resolveSafeLogoUrl(logoUrl);

  const isReset = mode === 'reset';
  const badgeText = isReset ? 'Segurança da Conta' : 'Acesso ao Painel';
  const heading = isReset ? 'Redefinição de Senha' : 'Seu Link de Acesso';
  const greeting = safeRecipient ? `Paz e Bem, ${safeRecipient}!` : 'Paz e Bem!';
  const intro = isReset
    ? 'Recebemos uma solicitação para redefinir a senha da sua conta administrativa. Clique no botão abaixo para cadastrar uma nova senha:'
    : 'Você solicitou um link de acesso rápido ao painel administrativo. Clique no botão abaixo para entrar com segurança:';
  const ctaLabel = isReset ? 'Definir Nova Senha' : 'Entrar no Painel';
  const subject = isReset
    ? `Redefinição de senha — ${parishName || 'Secretaria Paroquial'}`
    : `Seu link de acesso — ${parishName || 'Secretaria Paroquial'}`;

  const logoBlock = safeLogo
    ? `<div style="margin-bottom:14px;"><img src="${escapeHtml(safeLogo)}" alt="${safeParish}" width="56" height="56" style="width:56px;height:56px;object-fit:contain;border-radius:12px;background-color:rgba(255,255,255,0.92);padding:4px;" /></div>`
    : '';

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#F6F1EA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#2D1B1A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E8DFD3;box-shadow:0 8px 24px rgba(45,27,26,0.06);">
    <tr>
      <td style="background-color:${brandColor};padding:30px 26px;text-align:center;">
        ${logoBlock}
        <div style="display:inline-block;padding:5px 14px;border-radius:999px;background-color:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.35);color:#FFF7E8;font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:10px;">
          ${escapeHtml(badgeText)}
        </div>
        <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;color:#FFFFFF;">
          ${escapeHtml(heading)}
        </h1>
        <p style="margin:6px 0 0;font-size:13px;color:rgba(255,255,255,0.9);">
          ${safeParish}
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 26px;">
        <p style="margin:0 0 12px;font-size:15px;font-weight:600;color:#2D1B1A;">
          ${greeting}
        </p>
        <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#4A3533;">
          ${escapeHtml(intro)}
        </p>

        <div style="text-align:center;margin:24px 0;">
          <a href="${safeActionLink}" style="display:inline-block;padding:14px 28px;border-radius:12px;background-color:${brandColor};color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;">
            ${escapeHtml(ctaLabel)}
          </a>
        </div>

        <div style="padding:14px 16px;border-radius:12px;background-color:#FDF8EE;border:1px solid #EBD7B0;font-size:12px;line-height:1.55;color:#6D5224;">
          <strong>Aviso de segurança:</strong> Este link é pessoal, de uso único e expira em breve. Se você não fez esta solicitação, pode ignorar este e-mail com segurança.
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 26px;background-color:#FAF7F2;border-top:1px solid #EBE2D6;text-align:center;font-size:12px;color:#7D6664;">
        <strong>${safeParish}</strong>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const fromAddressMatch = DEFAULT_FROM_EMAIL.match(/<([^>]+)>/);
  const sanitizedSender = (parishName || 'Secretaria Paroquial').replace(/[<>"]/g, '').trim();
  const fromHeader = fromAddressMatch
    ? `${sanitizedSender} <${fromAddressMatch[1]}>`
    : DEFAULT_FROM_EMAIL;

  if (!resend) {
    console.info(`[RESEND MOCK] E-mail de ${mode} gerado para ${to} (${parishName})`);
    return { success: true, simulated: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: fromHeader,
      to: [to],
      subject,
      html,
    });

    if (error) {
      console.error('[RESEND AUTH LINK ERROR]', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro ao enviar e-mail de acesso.';
    console.error('[RESEND AUTH LINK EXCEPTION]', err);
    return { success: false, error: message };
  }
}
