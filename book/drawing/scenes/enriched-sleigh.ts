import type { PageText } from '#drawing/kit/save-drawing';
import type { SpriteSource } from '#drawing/sprites/sprite';
import { enrichedLayers, enrichedPage } from '#drawing/kit/enriched-page';
import { bunny } from '#drawing/parts/animals';
import { character } from '#drawing/parts/character';
import { ground, pine } from '#drawing/parts/landscape';
import { reins } from '#drawing/parts/reins';
import { moon, skySprinkle } from '#drawing/parts/sky';
import { SpriteName } from '#drawing/sprites/sprite';

const pines = [
  { baseY: 872, centerX: 52, height: 190, width: 96 },
  { baseY: 886, centerX: 150, height: 120, width: 70 },
  { baseY: 884, centerX: 590, height: 130, width: 74 },
  { baseY: 872, centerX: 676, height: 200, width: 100 },
] as const;
const skyPoints = [
  [56, 60],
  [210, 40],
  [380, 70],
  [520, 36],
  [36, 330],
  [684, 300],
  [690, 520],
  [30, 560],
] as const;
const originalRubiArea =
  'M116 381.5L110 391.5L109 404L114 417.5L121 425.5L108.5 426L100.5 431L97 438.5L97 450.5L103.5 468L119.5 481L115.5 490L106.5 494L101 500L100.5 526.5L106 538.5L116 547.5L130.5 554L151.5 555L150 570L135 589L136 597.5L144 608L139.5 613L120 616.5L105.5 627L89.5 656.5L85 669.5L82.5 694.5L87 709.5L91 714.5L98 718L115.5 716.5L109 735.5L112 748L124 756L132.5 757.5L142.5 756L152 751.5L161.5 739.5L163.5 727L177.5 698.5L187 690L209.5 679.5L222.5 670L241 672L271 666.5L279 673.5L300 681.5L314 706L327 720.5L336 725L346 726L354 723L360.5 714.5L362 705.5L370 718L383 727.5L395.5 729L406 724.5L414 712L414 701L411 692.5L386.5 667.5L372 647L351 633.5L347.5 619L358.5 616L352 616.5L346.5 612.5L339.5 588.5L357.5 575L355.5 569L350.5 564L347.5 553.5L342 547L332 543L290 560.5L282.5 558L266 560L265.5 548.5L236.5 553L221 541L220 528.5L226 514.5L228 501L246 495.5L257.5 484.5L263.5 472L264.5 460L257 449.5L274 441L282.5 428L282.5 419L277.5 412L263 410L264.5 388L256 369L248.5 364L235 364L227 373.5L227 388.5L217 385.5L206.5 390L203 396.5L203 405.5L212.5 423.5L197 439L185.5 435L170 434.5L166.5 425.5L166.5 420L186 409L194.5 396L192 383.5L179 379L182.5 371.5L183 363.5L178.5 355L167 352.5L154 357.5L146 366L137 383L127.5 378.5Z';
const reinsPath =
  'M229 561C243 560 256 559.4 266 557.6C300.9 551 331.9 535.2 360 512.8C379.2 497.5 394.1 476.4 414 462.3L423.8 455.3';
const reinsClip = 'M0 0H720V900H0ZM409 425L408 450L410 463L416 473L427 482L470 482L470 425Z';

export function drawEnrichedSleigh(sprites: SpriteSource, original: PageText): PageText {
  const { behind, front } = enrichedLayers();
  ground(behind, 812);
  for (const tree of pines) {
    pine(behind, tree);
  }
  character(behind, sprites(SpriteName.ALGODAO), { baseY: 888, centerX: 300, height: 507 * 0.3 });
  bunny(behind, { baseY: 884, centerX: 430, size: 0.42 });
  moon(front, { centerX: 648, centerY: 78, radius: 40 });
  skySprinkle(front, skyPoints, 211);
  reins(front, { clip: reinsClip, innerWidth: 8, outerWidth: 20, path: reinsPath });
  character(front, sprites(SpriteName.RUBI_02), { baseY: 700, centerX: 258, height: 320 });
  return enrichedPage({ behind, front, hiddenArea: originalRubiArea, original });
}
