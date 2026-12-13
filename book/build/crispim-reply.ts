import type { CrispimMailAssets } from '#build/crispim-mail-assets';
import type { KitPage } from '#build/crispim-mail-page';
import { colorPoseUrl } from '#build/crispim-mail-assets';
import {
  cutFrameHtml,
  promptHtml,
  signatureHtml,
  writingBlankHtml,
} from '#build/crispim-mail-page';
import { copyHtml, escapeHtml } from '#build/html-text';
import { starShapesSvg } from '#build/shared-sheets';
import { SpriteName } from '#drawing/sprites/sprite';
import { bookCopy } from '#source/copy';

const GOOD_DEED_EXTRA_LINE_COUNT = 2;
const replyCast = [
  { className: 'reply-pose-top', name: SpriteName.ALGODAO_JUGGLING },
  { className: 'reply-pose-friend', name: SpriteName.RUBI_SITTING },
  { className: 'reply-pose-crispim', name: SpriteName.CRISPIM_WALKING_WITH_SACK },
] as const;
const replyStars = [
  { column: 14, radius: 3.2, row: 16 },
  { column: 170, radius: 2.6, row: 14 },
  { column: 9, radius: 1.8, row: 96 },
  { column: 176, radius: 2, row: 110 },
  { column: 10, radius: 2.4, row: 178 },
  { column: 175, radius: 1.6, row: 190 },
] as const;
export const replyPoses = replyCast.map(({ name }) => name);

export function crispimReplyPages(assets: CrispimMailAssets): ReadonlyArray<KitPage> {
  const [topPose, ...bottomPoses] = replyCast.map(
    ({ className, name }) =>
      `<img alt="" class="${className}" src="${colorPoseUrl(assets, name)}">`,
  );
  const crispimMailReplyKickerHtml = escapeHtml(bookCopy.text.crispimMailReplyKicker);
  const crispimMailReplyGreetingHtml = copyHtml(bookCopy.text.crispimMailReplyGreeting, {
    name: writingBlankHtml,
  });
  const crispimMailReplyOpeningHtml = escapeHtml(bookCopy.text.crispimMailReplyOpening);
  const crispimMailReplyWishHtml = escapeHtml(bookCopy.text.crispimMailReplyWish);
  const crispimMailReplyClosingHtml = escapeHtml(bookCopy.text.crispimMailReplyClosing);
  const goodDeedPrompt = promptHtml(
    bookCopy.text.crispimMailReplyGoodDeed,
    GOOD_DEED_EXTRA_LINE_COUNT,
  );
  const friendsPrompt = promptHtml(bookCopy.text.crispimMailReplyFriends, 0);
  const backdrop = `<svg class="piece-backdrop" viewBox="0 0 184 248" xmlns="http://www.w3.org/2000/svg">${starShapesSvg(replyStars, 'piece-star')}</svg>`;
  const top = `<div class="reply-top"><div class="reply-heading"><p class="kit-kicker">${crispimMailReplyKickerHtml}</p><h1 class="reply-greeting">${crispimMailReplyGreetingHtml}</h1></div>${topPose ?? ''}</div>`;
  const body = `<div class="reply-body"><p class="reply-text">${crispimMailReplyOpeningHtml}</p>${goodDeedPrompt}${friendsPrompt}<p class="reply-text">${crispimMailReplyWishHtml}</p></div>`;
  const bottom = `<div class="reply-bottom"><div class="reply-signoff"><p class="reply-text">${crispimMailReplyClosingHtml}</p>${signatureHtml()}</div><div class="reply-cast">${bottomPoses.join('')}</div></div>`;
  return [
    {
      content: cutFrameHtml(
        `<div class="reply">${backdrop}<div class="reply-content">${top}${body}${bottom}</div></div>`,
      ),
      title: bookCopy.text.crispimMailReplyPageTitle,
    },
  ];
}
