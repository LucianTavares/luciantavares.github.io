import { useEffect, useRef, useState } from 'react';
import { Button, IconButton } from '../components/Button.tsx';
import { Icon } from '../components/Icon.tsx';
import { Heading, Label } from '../components/Typography.tsx';
import { useContent } from '../content/context.ts';
import { beltcrewPresentation } from '../content/links.ts';
import { slideSize, slides } from '../content/slides.ts';
import styles from './SlideDeck.module.css';

/** The presentation on the page: a native scroller, which swipes and takes the arrow keys. */
export function SlideDeck() {
  const { openSource } = useContent().home;
  const { deck } = openSource;
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const last = slides.length - 1;
  // Without the script the buttons would do nothing: they only appear once it runs.
  const [scripted, setScripted] = useState(false);
  useEffect(() => setScripted(true), []);

  const show = (index: number) => {
    const target = Math.min(Math.max(index, 0), last);
    const element = track.current;
    element?.scrollTo?.({ left: target * element.clientWidth });
    setCurrent(target);
  };
  const follow = () => {
    const element = track.current;
    if (element?.clientWidth) setCurrent(Math.round(element.scrollLeft / element.clientWidth));
  };

  return (
    <div className={styles.deck}>
      <div className={styles.bar}>
        <Heading level={3} size="title-lg">
          {deck.title}
        </Heading>
        <Label>{deck.note}</Label>
      </div>
      <ul
        ref={track}
        className={styles.track}
        onScroll={follow}
        aria-label={deck.title}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroller must be reachable by keyboard.
        tabIndex={0}
      >
        {slides.map(({ src, text }) => (
          <li key={src}>
            <img
              src={src}
              width={slideSize.width}
              height={slideSize.height}
              alt={text}
              lang="pt-BR"
              loading="lazy"
            />
          </li>
        ))}
      </ul>
      <progress
        className={styles.progress}
        value={current + 1}
        max={slides.length}
        aria-hidden="true"
      />
      <div className={styles.bar}>
        {scripted && (
          <div className={styles.controls}>
            <IconButton label={deck.previous} onClick={() => show(current - 1)} disabled={!current}>
              <Icon name="arrow_back" />
            </IconButton>
            <span className={styles.position} aria-live="polite">
              {deck.position(current + 1, slides.length)}
            </span>
            <IconButton
              label={deck.next}
              onClick={() => show(current + 1)}
              disabled={current === last}
            >
              <Icon name="arrow_back" className={styles.forward} />
            </IconButton>
          </div>
        )}
        <div className={styles.controls}>
          <Button
            href={beltcrewPresentation}
            icon="picture_as_pdf"
            target="_blank"
            rel="noreferrer"
          >
            {openSource.presentationCta}
          </Button>
          <Button variant="secondary" href={beltcrewPresentation} download>
            {openSource.downloadCta}
          </Button>
        </div>
      </div>
    </div>
  );
}
