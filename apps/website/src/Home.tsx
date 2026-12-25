import { useDeferredValue, useEffect, useState } from 'react';
import { Snappy, type IconName } from 'snappy-icons/react';
import { countLabel, isHexColor, searchIcons } from './catalogue';
import { downloadSvg, reactSnippet, toSvg, type IconStyle } from './svg';

const useCopy = () => {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(() => setMessage(''), 2000);
    return () => clearTimeout(timeout);
  }, [message]);
  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setMessage(`Copied ${label} to clipboard`);
  };
  return [message, copy] as const;
};

export const Home = () => {
  const [query, setQuery] = useState('');
  const [size, setSize] = useState(24);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [hex, setHex] = useState('');
  const [selected, setSelected] = useState<IconName | null>(null);
  const [message, copy] = useCopy();

  const deferredQuery = useDeferredValue(query);
  const names = searchIcons(deferredQuery);
  const color = isHexColor(hex) ? hex : 'currentColor';
  const style: IconStyle = { size, strokeWidth, color };

  return (
    <>
      <section className='prose'>
        <h1>snappy icons</h1>
        <p>{countLabel} open source icons for React and React Native.</p>
        <pre>npm install snappy-icons</pre>
        <pre>npx expo install snappy-icons react-native-svg</pre>
      </section>

      <div className='controls'>
        <label>
          Search
          <input
            type='search'
            value={query}
            placeholder='Search icons'
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Color
          <input
            value={hex}
            placeholder='#ff6347'
            aria-invalid={hex !== '' && !isHexColor(hex)}
            onChange={(e) => setHex(e.target.value)}
          />
        </label>
        <label>
          Size {size}
          <input
            type='range'
            min={12}
            max={64}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          />
        </label>
        <label>
          Stroke {strokeWidth}
          <input
            type='range'
            min={1}
            max={4}
            step={0.5}
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(Number(e.target.value))}
          />
        </label>
      </div>

      {names.length === 0 && (
        <p className='empty'>No icons match "{query}".</p>
      )}
      <ul className='grid'>
        {names.map((name) => (
          <li key={name}>
            <button
              type='button'
              aria-pressed={selected === name}
              onClick={() => {
                setSelected(name);
                copy(name, `"${name}"`);
              }}
            >
              <Snappy name={name} {...style} />
              <span>{name}</span>
            </button>
          </li>
        ))}
      </ul>

      {selected && (
        <aside className='detail' aria-label={`${selected} actions`}>
          <strong>{selected}</strong>
          <button onClick={() => copy(toSvg(selected, style), 'SVG')}>
            Copy SVG
          </button>
          <button onClick={() => downloadSvg(selected, style)}>Download SVG</button>
          <button onClick={() => copy(reactSnippet(selected, 'react'), 'React snippet')}>
            Copy React
          </button>
          <button
            onClick={() => copy(reactSnippet(selected, 'react-native'), 'React Native snippet')}
          >
            Copy React Native
          </button>
          <button onClick={() => setSelected(null)} aria-label='Close'>
            Close
          </button>
        </aside>
      )}
      <div className='toast' role='status' data-shown={message !== ''}>
        {message}
      </div>
    </>
  );
};
