import { Snappy } from 'snappy-icons/react';
import { releases } from './releases';

export const Changelog = () => (
  <section className='prose'>
    <h1>Changelog</h1>
    {releases.map((release) => (
      <article key={release.version}>
        <h2>{release.version}</h2>
        {release.sections.map((section) => (
          <div key={section.title}>
            <h3>{section.title}</h3>
            {section.text && <p>{section.text}</p>}
            {section.icons && (
              <div className='icon-row'>
                {section.icons.map((name) => (
                  <span key={name} title={name}>
                    <Snappy name={name} />
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </article>
    ))}
  </section>
);
