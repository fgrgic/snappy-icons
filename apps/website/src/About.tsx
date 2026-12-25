import { countLabel } from './catalogue';

export const About = () => (
  <section className='prose'>
    <h1>About</h1>
    <p>
      Snappy Icons is a collection of {countLabel} open source icons designed on
      a 24x24 grid for React and React Native.
    </p>
    <p>
      The pack is developed and maintained by{' '}
      <a href='https://github.com/fgrgic'>@fgrgic</a>.
    </p>
    <p>
      Want a specific icon? <a href='mailto:snappy@grgi.ch'>Let me know.</a>
    </p>
    <p>
      To make the icons come faster, you can buy me{' '}
      <a href='https://www.buymeacoffee.com/Grga'>some fuel</a>.
    </p>
  </section>
);
