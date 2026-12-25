import { type CSSProperties, useDeferredValue, useEffect, useRef, useState } from 'react';
import { useCopy } from './useCopy';
import { iconMetadata } from 'snappy-icons';
import { Snappy, X, type IconName } from 'snappy-icons/react';
import { isHexColor, searchIcons } from './catalogue';
import { downloadSvg, reactSnippet, toSvg, type IconStyle } from './svg';

interface SliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
}

const Slider = ({ label, min, max, step, value, onChange }: SliderProps) => {
  const progress = (value - min) / (max - min);
  return (
    <label>
      {label} {value}
      <input
        type='range'
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--progress': `${progress * 100}%` } as CSSProperties}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    </label>
  );
};

export const Home = ({ defaultColor }: { defaultColor: string }) => {
  const [query, setQuery] = useState('');
  const [size, setSize] = useState(24);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [digits, setDigits] = useState('');
  const [selected, setSelected] = useState<IconName | null>(null);

  const deferredQuery = useDeferredValue(query);
  const names = searchIcons(deferredQuery);
  const hex = '#' + digits;
  const color = isHexColor(hex) ? hex : defaultColor;
  const style: IconStyle = { size, strokeWidth, color };

  const trigger = useRef<HTMLButtonElement>(null);
  const actions = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!selected) return;
    actions.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected]);

  function close() {
    setSelected(null);
    const target = trigger.current?.isConnected ? trigger.current : search.current;
    target?.focus();
  }

  return (
    <>
      <h1>Customize</h1>
      <div className='controls'>
        <div>
          Color
          <span className='color'>
            <input
              type='color'
              aria-label='Pick color'
              value={color.length === 4 ? '#' + color.slice(1).split('').map(c => c + c).join('') : color}
              onChange={(e) => setDigits(e.target.value.slice(1))}
            />
            <label className='hex'>
              <span aria-hidden='true'>#</span>
              <input
                aria-label='Hex color'
                value={digits}
                placeholder={defaultColor.slice(1)}
                aria-invalid={digits !== '' && !isHexColor(hex)}
                onChange={(e) => setDigits(e.target.value.trim().replace(/^#+/, ''))}
              />
            </label>
          </span>
        </div>
        <Slider label='Size' min={12} max={64} value={size} onChange={setSize} />
        <Slider
          label='Stroke'
          min={0.5}
          max={4}
          step={0.5}
          value={strokeWidth}
          onChange={setStrokeWidth}
        />
      </div>

      <div className='search'>
        <label htmlFor='icon-search'>Search</label>
        <input
          id='icon-search'
          ref={search}
          type='search'
          value={query}
          placeholder='E.g. device'
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            className='plain'
            aria-label='Clear search'
            onClick={() => {
              setQuery('');
              search.current?.focus();
            }}
          >
            <X size={20} />
          </button>
        )}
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
              title={name}
              aria-label={name}
              onClick={(event) => {
                trigger.current = event.currentTarget;
                if (selected === name) actions.current?.focus({ preventScroll: true });
                setSelected(name);
              }}
            >
              <Snappy name={name} {...style} />
            </button>
          </li>
        ))}
      </ul>

      {selected && (
        <IconDetail key={selected} selected={selected} style={style} actions={actions} close={close} />
      )}
    </>
  );
};

interface IconDetailProps {
  selected: IconName;
  style: IconStyle;
  actions: React.RefObject<HTMLButtonElement | null>;
  close: () => void;
}

const IconDetail = ({ selected, style, actions, close }: IconDetailProps) => {
  const { size, color, strokeWidth } = style;
  const { copy, copyButton, status } = useCopy();

  return (
    <>
      <aside className='detail' aria-label={`${selected} actions`}>
        <div className='preview' aria-hidden='true'>
          <Snappy
            name={selected}
            size={120}
            color={color}
            strokeWidth={strokeWidth * 24 / size}
          />
        </div>
        <div className='info'>
          <div className='icon-name'>
            <strong>{selected}</strong>
            {copyButton(selected, 'icon name', actions)}
          </div>
          <div className='keywords'>{iconMetadata[selected].keywords?.join(' · ')}</div>
          <div className='actions'>
            <button onClick={() => copy(toSvg(selected, style), 'SVG')}>
              Copy SVG
            </button>
            <button onClick={() => downloadSvg(selected, style)}>Download SVG</button>
            <button onClick={() => copy(reactSnippet(selected, 'react', style), 'React snippet')}>
              Copy React
            </button>
            <button
              onClick={() => copy(reactSnippet(selected, 'react-native', style), 'React Native snippet')}
            >
              Copy React Native
            </button>
          </div>
        </div>
        <button className='plain close' onClick={close} aria-label='Close'>
          <X />
        </button>
      </aside>
      {status}
    </>
  );
};
