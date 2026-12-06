import type { ReactNode } from 'react';
import { Button } from '../components/Button.tsx';
import { Card } from '../components/Card.tsx';
import { Icon } from '../components/Icon.tsx';
import { Heading, Label, Text } from '../components/Typography.tsx';
import { type AppId, appData } from '../content/apps.ts';
import { useContent } from '../content/context.ts';
import { sectionHref } from '../content/sections.ts';
import type { SectionHeading, TextLink } from '../content/types.ts';
import styles from './Pages.module.css';

function Section({
  id,
  heading,
  children,
}: {
  id: string;
  heading: SectionHeading;
  children: ReactNode;
}) {
  const titleId = `${id}-titulo`;
  return (
    <section aria-labelledby={titleId} className={styles.section}>
      <div className={styles.heading}>
        <Label tone="primary">{heading.index}</Label>
        <Heading level={2} size="headline-lg" id={titleId}>
          {heading.title}
        </Heading>
      </div>
      <div className={styles.content}>{children}</div>
    </section>
  );
}

function LinkList({ links }: { links: readonly TextLink[] }) {
  return (
    <ul className={styles.linkList}>
      {links.map(({ label, href, hrefLang }) => (
        <li key={href}>
          <a href={href} hrefLang={hrefLang}>
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The single detail page of the apps (ADR 003). */
export function AppPage({ appId }: { appId: AppId }) {
  const { apps, appPage, lang } = useContent();
  const app = apps[appId];
  const { healthRelated, playStoreUrl } = appData[appId];
  return (
    <>
      <div className={styles.hero}>
        <a className={styles.back} href={sectionHref(lang, 'apps')}>
          <Icon name="arrow_back" />
          {appPage.back}
        </a>
        <img
          className={styles.icon}
          src={app.icon.src}
          width={app.icon.width}
          height={app.icon.height}
          alt={app.icon.alt}
        />
        <Label tone={appId}>{app.category}</Label>
        <Heading level={1} size="display">
          {app.heading}
        </Heading>
        <Text size="body-lg" tone="muted">
          {app.summary}
        </Text>
        <div className={styles.actions}>
          <Button href={playStoreUrl} icon="shop">
            {appPage.storeButton}
          </Button>
        </div>
        {/* Health notices come before anything else about what the app does. */}
        {healthRelated && app.warnings && (
          <aside className={styles.notice} aria-labelledby="aviso-titulo">
            <Icon name="info" className={styles.noticeIcon} />
            <div>
              <Heading level={2} size="title-md" id="aviso-titulo">
                {appPage.noticeTitle}
              </Heading>
              {app.warnings.map((warning) => (
                <Text key={warning}>{warning}</Text>
              ))}
            </div>
          </aside>
        )}
      </div>

      <Section id="galeria" heading={appPage.gallery}>
        <ul className={styles.gallery}>
          {app.screenshots.map((image) => (
            <li key={image.src}>
              <img
                className={styles.screenshot}
                src={image.src}
                width={image.width}
                height={image.height}
                alt={image.alt}
                loading="lazy"
              />
            </li>
          ))}
        </ul>
        {app.screenshotNote && <p className={styles.note}>{app.screenshotNote}</p>}
      </Section>

      <Section id="funcionalidades" heading={appPage.features}>
        <ul className={styles.features}>
          {app.features.map((feature) => (
            <li key={feature.title}>
              <Card>
                <Heading level={3} size="title-md">
                  {feature.title}
                </Heading>
                <Text tone="muted">{feature.text}</Text>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <div className={styles.section}>
        <div className={styles.content}>
          <section aria-labelledby="privacidade-titulo">
            <Heading level={2} size="title-lg" id="privacidade-titulo">
              {appPage.legalTitle}
            </Heading>
            <LinkList links={app.legalLinks} />
          </section>
          {app.credits && (
            <section aria-labelledby="creditos-titulo">
              <Heading level={2} size="title-lg" id="creditos-titulo">
                {appPage.creditsTitle}
              </Heading>
              <Text tone="muted">{app.credits.text}</Text>
              <LinkList links={app.credits.links} />
            </section>
          )}
        </div>
      </div>
    </>
  );
}
