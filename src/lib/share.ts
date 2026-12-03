import { MEMORIAL, WHATSAPP_URL, pageUrl, shareText } from '../data/memorial';

export function openWhatsApp() {
  window.open(WHATSAPP_URL(), '_blank', 'noopener');
}

export async function copyLink(): Promise<boolean> {
  const url = pageUrl();
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    /* fallback नीचे */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/** native share sheet (mobile) — उपलब्ध न हो तो WhatsApp */
export async function shareNative(): Promise<'shared' | 'whatsapp' | 'cancelled'> {
  const data = { title: `विनम्र श्रद्धांजलि — ${MEMORIAL.name}`, text: shareText(''), url: pageUrl() };
  if (navigator.share) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return 'cancelled';
    }
  }
  openWhatsApp();
  return 'whatsapp';
}
