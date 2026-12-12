import type { ImageMetadata } from 'astro';

export const testimonials: ReadonlyArray<Testimonial> = [];

export type Testimonial = {
  author: string;
  detail: string;
  photo: TestimonialPhoto | null;
  quote: string;
};

type TestimonialPhoto = {
  drawing: string;
  image: ImageMetadata;
};
