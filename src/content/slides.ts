// Pages of the BeltCrew presentation and their texts, both generated from its PDF by
// scripts/sync-presentation.ts. Do not edit the images or the JSON by hand.
import texts from './slide-texts.json';

export const slideSize = { width: 1600, height: 900 } as const;

const images = import.meta.glob<string>('../assets/beltcrew/slide-*.png', {
  eager: true,
  import: 'default',
});

/** In page order. The texts are in Portuguese, the only language of the presentation. */
export const slides: readonly { src: string; text: string }[] = Object.keys(images)
  .sort()
  .map((path, index) => ({ src: images[path] ?? '', text: texts[index] ?? '' }));
