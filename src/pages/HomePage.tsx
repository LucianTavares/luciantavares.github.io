import { Heading } from '../components/Typography.tsx';
import { useContent } from '../content/context.ts';
import { sectionIds } from '../content/sections.ts';
import styles from './Pages.module.css';

export function HomePage() {
  const { home, sections } = useContent();
  return (
    <>
      <div className={styles.intro}>
        <Heading level={1} size="display">
          {home.heading}
        </Heading>
      </div>
      {sectionIds.map((id) => (
        // Focusable by script and by the anchor only: the focus follows the chosen item.
        <section
          key={id}
          id={id}
          tabIndex={-1}
          aria-labelledby={`${id}-titulo`}
          className={styles.section}
        >
          <Heading level={2} size="headline-lg" id={`${id}-titulo`}>
            {sections[id]}
          </Heading>
        </section>
      ))}
    </>
  );
}
