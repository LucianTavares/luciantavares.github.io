// Pages of the BeltCrew presentation (public/beltcrew/), rendered to WebP at 1600x900. Rebuild
// them whenever the PDF changes.
import slide01 from '../assets/beltcrew/slide-01.webp';
import slide02 from '../assets/beltcrew/slide-02.webp';
import slide03 from '../assets/beltcrew/slide-03.webp';
import slide04 from '../assets/beltcrew/slide-04.webp';
import slide05 from '../assets/beltcrew/slide-05.webp';
import slide06 from '../assets/beltcrew/slide-06.webp';
import slide07 from '../assets/beltcrew/slide-07.webp';
import slide08 from '../assets/beltcrew/slide-08.webp';
import slide09 from '../assets/beltcrew/slide-09.webp';
import slide10 from '../assets/beltcrew/slide-10.webp';
import slide11 from '../assets/beltcrew/slide-11.webp';
import slide12 from '../assets/beltcrew/slide-12.webp';
import slide13 from '../assets/beltcrew/slide-13.webp';
import slide14 from '../assets/beltcrew/slide-14.webp';

export const slideSize = { width: 1600, height: 900 } as const;

export const slides: readonly string[] = [
  slide01,
  slide02,
  slide03,
  slide04,
  slide05,
  slide06,
  slide07,
  slide08,
  slide09,
  slide10,
  slide11,
  slide12,
  slide13,
  slide14,
];
