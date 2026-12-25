import { useCopy } from './useCopy';

const platforms = [
  { name: 'React', command: 'npm install snappy-icons', path: 'snappy-icons/react' },
  { name: 'Expo', command: 'npx expo install snappy-icons react-native-svg', path: 'snappy-icons/react-native' },
];

export const Install = () => {
  const { copyButton, status } = useCopy();
  return (
    <section className='prose'>
      <h1>Install</h1>
      {platforms.map(({ name, command, path }) => (
        <section key={name}>
          <h2>{name}</h2>
          <div className='command'>
            <pre><code>{command}</code></pre>
            {copyButton(command, `${name} install command`)}
          </div>
          <p>Import icons from <code>{path}</code>.</p>
        </section>
      ))}
      {status}
    </section>
  );
};
