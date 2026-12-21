const SECONDS_PER_MINUTE_COUNT = 60;
const TIME_PART_LENGTH = 2;

export function videoCaptionText(caption: string, lengthInSeconds: number): string {
  return `WEBVTT\n\n00:00.000 --> ${clockText(lengthInSeconds)}\n${caption}\n`;
}

function clockText(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE_COUNT);
  const seconds = totalSeconds % SECONDS_PER_MINUTE_COUNT;
  return `${String(minutes).padStart(TIME_PART_LENGTH, '0')}:${String(seconds).padStart(TIME_PART_LENGTH, '0')}.000`;
}
