import type { ReactNode } from 'react';
import { Badge, BadgeDot } from '../components/Badge.tsx';
import { Button } from '../components/Button.tsx';
import { Card } from '../components/Card.tsx';
import { classes } from '../components/classes.ts';
import { Heading, Label, Text } from '../components/Typography.tsx';
import { appData, appIds } from '../content/apps.ts';
import { useContent } from '../content/context.ts';
import { beltcrewPresentation, links, linkText } from '../content/links.ts';
import { type SectionId, sectionHref } from '../content/sections.ts';
import type { SectionHeading } from '../content/types.ts';
import { appPath } from '../routes.ts';
import styles from './Pages.module.css';

type SectionProps = {
  /** Anchor of the navigation. Sections outside the navigation take another identifier. */
  id: SectionId | 'processo' | 'stack';
  heading: SectionHeading;
  /** Index and title beside the content on wide screens. */
  split?: boolean;
  /** Content under the title, in the column of the heading. */
  aside?: ReactNode;
  children: ReactNode;
};

function Section({ id, heading, split, aside, children }: SectionProps) {
  const titleId = `${id}-titulo`;
  return (
    // Focusable by script and by the anchor only: the focus follows the chosen item.
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={classes(styles.section, split && styles.split)}
    >
      <div className={styles.heading}>
        <Label tone="primary">{heading.index}</Label>
        <Heading level={2} size="headline-lg" id={titleId}>
          {heading.title}
        </Heading>
        {aside}
      </div>
      <div className={styles.content}>{children}</div>
    </section>
  );
}

function Hero() {
  const { home, lang } = useContent();
  const [before, after] = home.heading.split(home.highlight);
  return (
    <div className={styles.hero}>
      <p className={styles.eyebrow}>
        <BadgeDot />
        <Label>{home.eyebrow}</Label>
      </p>
      <Heading level={1} size="display">
        {before}
        <em>{home.highlight}</em>
        {after}
      </Heading>
      <Text size="body-lg" tone="muted">
        {home.intro}
      </Text>
      <div className={styles.actions}>
        <Button href={sectionHref(lang, 'apps')}>{home.appsCta}</Button>
        <Button variant="secondary" href={sectionHref(lang, 'contato')}>
          {home.contactCta}
        </Button>
      </div>
      <ul className={styles.metrics} aria-label={home.metricsLabel}>
        {home.metrics.map((metric) => (
          <li key={metric.value}>
            <strong className={styles.metricValue}>{metric.value}</strong>
            <span className={styles.muted}>{metric.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AppCards() {
  const { apps, home, lang } = useContent();
  return (
    <ul className={styles.cards}>
      {appIds.map((appId) => {
        const app = apps[appId];
        const preview = app.screenshots[0];
        return (
          <li key={appId}>
            <Card
              app={appId}
              footer={
                <>
                  <Button
                    variant="secondary"
                    href={appPath(lang, appId)}
                    aria-label={home.apps.detailsName(app.heading)}
                  >
                    {home.apps.detailsLabel}
                  </Button>
                  <Button
                    href={appData[appId].playStoreUrl}
                    icon="shop"
                    aria-label={home.apps.storeName(app.heading)}
                  >
                    {home.apps.storeLabel}
                  </Button>
                </>
              }
            >
              <div className={styles.appName}>
                {/* The name beside it says the same: the icon is decoration here. */}
                <img
                  className={styles.cardIcon}
                  src={app.icon.src}
                  width={app.icon.width}
                  height={app.icon.height}
                  alt=""
                  loading="lazy"
                />
                <div>
                  <Heading level={3} size="title-lg">
                    {app.heading}
                  </Heading>
                  <Label tone={appId}>{app.category}</Label>
                </div>
              </div>
              {preview && (
                <img
                  className={styles.preview}
                  src={preview.src}
                  width={preview.width}
                  height={preview.height}
                  alt={preview.alt}
                  loading="lazy"
                />
              )}
              <Text tone="muted">{app.summary}</Text>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

export function HomePage() {
  const { home, sections } = useContent();
  const { about, openSource, process, career, stack, contact } = home;
  const contacts = [
    { label: contact.emailLabel, href: links.email },
    { label: contact.linkedinLabel, href: links.linkedin },
    { label: contact.githubLabel, href: links.github },
  ];
  return (
    <>
      <Hero />

      <Section id="sobre" heading={about} split>
        {about.paragraphs.map((paragraph) => (
          <Text key={paragraph} size="body-lg" tone="muted">
            {paragraph}
          </Text>
        ))}
      </Section>

      <Section id="apps" heading={home.apps}>
        <AppCards />
      </Section>

      <Section
        id="opensource"
        heading={{ index: openSource.index, title: openSource.title }}
        split
        aside={
          <div className={styles.badges}>
            {openSource.badges.map((badge) => (
              <Badge key={badge}>{badge}</Badge>
            ))}
          </div>
        }
      >
        {openSource.paragraphs.map((paragraph) => (
          <Text key={paragraph} size="body-lg" tone="muted">
            {paragraph}
          </Text>
        ))}
        <div className={styles.panel}>
          <Label>{openSource.flowLabel}</Label>
          <ol className={styles.flow}>
            {openSource.flow.map((role, index) => (
              <li key={role}>
                <span className={styles.number} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {role}
              </li>
            ))}
          </ol>
          <p className={styles.note}>{openSource.flowNote}</p>
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" href={links.beltcrew} icon="arrow_outward">
            {openSource.cta}
          </Button>
          <Button
            variant="secondary"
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
      </Section>

      <Section id="processo" heading={process}>
        <ol className={styles.steps}>
          {process.steps.map((step, index) => (
            <li key={step.title}>
              <Card>
                <span className={styles.number} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Heading level={3} size="title-md">
                  {step.title}
                </Heading>
                <Text tone="muted">{step.text}</Text>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="trajetoria" heading={career}>
        <Text size="body-lg" tone="muted">
          {career.intro}
        </Text>
        <ol className={styles.timeline}>
          {career.roles.map((job) => (
            <li key={job.company}>
              <Label>{job.period}</Label>
              <div>
                <Heading level={3} size="title-lg">
                  {job.company}
                </Heading>
                <p className={styles.role}>{job.role}</p>
                <Text tone="muted">{job.description}</Text>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="stack" heading={stack} split>
        <Text size="body-lg" tone="muted">
          {stack.intro}
        </Text>
        <ul className={styles.tags} aria-label={stack.listLabel}>
          {stack.items.map((item) => (
            <li key={item}>
              <Badge>{item}</Badge>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="contato" heading={{ index: contact.index, title: contact.title }}>
        <Text size="body-lg" tone="muted">
          {contact.text}
        </Text>
        <ul className={styles.contacts} aria-label={sections.contato}>
          {contacts.map(({ label, href }) => (
            <li key={href}>
              <Card href={href}>
                <Label tone="primary">{label}</Label>
                <span className={styles.address}>{linkText(href)}</span>
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
