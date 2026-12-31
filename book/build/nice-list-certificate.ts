import type { CrispimMailAssets } from '#build/crispim-mail-assets';
import type { KitPage } from '#build/crispim-mail-page';
import { colorPoseUrl } from '#build/crispim-mail-assets';
import { cutFrameHtml, signatureHtml } from '#build/crispim-mail-page';
import { escapeHtml } from '#build/html-text';
import { SpriteName } from '#drawing/sprites/sprite';
import { bookCopy } from '#source/copy';
import { starPath } from '#source/star-path';

const FULL_TURN_IN_DEGREES = 360;
const POINT_FRACTION_DIGIT_COUNT = 1;
const SEAL_BUMP_COUNT = 20;
const SEAL_CENTER_IN_PIXELS = 100;
const SEAL_POINT_COUNT = 160;
const SEAL_RADIUS_IN_PIXELS = 92;
const SEAL_STAR_INNER_RADIUS_IN_PIXELS = 14;
const SEAL_STAR_OUTER_RADIUS_IN_PIXELS = 32;
const SEAL_STAR_ROW_IN_PIXELS = 110;
const SEAL_WAVE_IN_PIXELS = 4;
const STRAIGHT_ANGLE_IN_DEGREES = 180;
const certificateCast = [
  { className: 'certificate-pose-side', name: SpriteName.RUBI_LEAPING },
  { className: 'certificate-pose-center', name: SpriteName.CRISPIM_RINGING_BELL },
  { className: 'certificate-pose-side', name: SpriteName.ALGODAO_STAR },
] as const;
export const certificatePoses = certificateCast.map(({ name }) => name);

export function niceListCertificatePages(assets: CrispimMailAssets): ReadonlyArray<KitPage> {
  const poses = certificateCast.map(
    ({ className, name }) =>
      `<img alt="" class="${className}" src="${colorPoseUrl(assets, name)}">`,
  );
  const crispimMailCertificateKickerHtml = escapeHtml(bookCopy.text.crispimMailCertificateKicker);
  const crispimMailCertificateTitleHtml = escapeHtml(bookCopy.text.crispimMailCertificateTitle);
  const crispimMailCertificateLeadHtml = escapeHtml(bookCopy.text.crispimMailCertificateLead);
  const crispimMailCertificateStatementHtml = escapeHtml(
    bookCopy.text.crispimMailCertificateStatement,
  );
  const crispimMailCertificateReasonHtml = escapeHtml(bookCopy.text.crispimMailCertificateReason);
  const crispimMailCertificateDateHtml = escapeHtml(bookCopy.text.crispimMailCertificateDate);
  const heading = `<div class="certificate-heading"><p class="kit-kicker">${crispimMailCertificateKickerHtml}</p><h1 class="certificate-title">${crispimMailCertificateTitleHtml}</h1></div>`;
  const body = `<div class="certificate-body"><p class="certificate-lead">${crispimMailCertificateLeadHtml}</p><span class="certificate-name" data-part="certificate-name"></span><p class="certificate-statement">${crispimMailCertificateStatementHtml}</p><p class="certificate-reason">${crispimMailCertificateReasonHtml}</p></div>`;
  const date = `<div class="certificate-date"><span class="certificate-date-line"></span><p class="certificate-label">${crispimMailCertificateDateHtml}</p></div>`;
  const bottom = `<div class="certificate-bottom">${date}${sealSvg()}${signatureHtml()}</div>`;
  return [
    {
      content: cutFrameHtml(
        `<div class="certificate" data-part="certificate"><div class="certificate-paper">${heading}<div class="certificate-cast">${poses.join('')}</div>${body}${bottom}</div></div>`,
      ),
      title: bookCopy.text.crispimMailCertificatePageTitle,
    },
  ];
}

export function sealOutlinePath(): string {
  const coordinates: string[] = [];
  for (let index = 0; index < SEAL_POINT_COUNT; index += 1) {
    const angle =
      ((index / SEAL_POINT_COUNT) * FULL_TURN_IN_DEGREES * Math.PI) / STRAIGHT_ANGLE_IN_DEGREES;
    const radius =
      SEAL_RADIUS_IN_PIXELS - SEAL_WAVE_IN_PIXELS * (1 - Math.cos(angle * SEAL_BUMP_COUNT));
    const column = SEAL_CENTER_IN_PIXELS + radius * Math.sin(angle);
    const row = SEAL_CENTER_IN_PIXELS - radius * Math.cos(angle);
    coordinates.push(
      `${column.toFixed(POINT_FRACTION_DIGIT_COUNT)} ${row.toFixed(POINT_FRACTION_DIGIT_COUNT)}`,
    );
  }
  return `M${coordinates.join(' L')} Z`;
}

function sealSvg(): string {
  const star = starPath(
    SEAL_CENTER_IN_PIXELS,
    SEAL_STAR_ROW_IN_PIXELS,
    SEAL_STAR_OUTER_RADIUS_IN_PIXELS,
    SEAL_STAR_INNER_RADIUS_IN_PIXELS,
  );
  const crispimMailCertificateSealHtml = escapeHtml(bookCopy.text.crispimMailCertificateSeal);
  return `<svg class="certificate-seal" data-part="certificate-seal" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><path class="seal-edge" d="${sealOutlinePath()}"/><circle class="seal-ring" cx="100" cy="100" r="77"/><path class="seal-arc" d="M47 100 A53 53 0 0 1 153 100" id="seal-arc"/><text class="seal-text"><textPath href="#seal-arc" startOffset="50%" text-anchor="middle">${crispimMailCertificateSealHtml}</textPath></text><path class="star" d="${star}"/></svg>`;
}
