export class ChannelCountError extends Error {
  constructor(channelCount: number) {
    super(`Sharp cannot read an image with ${String(channelCount)} channels.`);
    this.name = 'ChannelCountError';
  }
}
