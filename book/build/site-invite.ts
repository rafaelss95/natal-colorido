import type { PrintedSource } from '#source/printed-link';
import { escapeHtml } from '#build/html-text';
import { qrCodeSvg } from '#build/qr-code';
import { PRINTED_ADDRESS, printedLink } from '#source/printed-link';

export function siteInviteHtml({ lead, source, text }: SiteInvite): string {
  const link = printedLink(source);
  return `<a class="site-invite" href="${escapeHtml(link)}">${qrCodeSvg(link)}<span class="site-invite-text"><span class="site-invite-lead">${escapeHtml(lead)}</span><span>${escapeHtml(text)}</span><span class="site-invite-address">${escapeHtml(PRINTED_ADDRESS)}</span></span></a>`;
}

export function siteLineHtml(source: PrintedSource): string {
  return `<p class="site-line"><a href="${escapeHtml(printedLink(source))}">${escapeHtml(PRINTED_ADDRESS)}</a></p>`;
}

type SiteInvite = { lead: string; source: PrintedSource; text: string };
