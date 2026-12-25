import { renderToStaticMarkup } from 'react-dom/server';
import { Snappy, type IconName } from 'snappy-icons/react';

export interface IconStyle {
  size: number;
  strokeWidth: number;
  color: string;
}

export const toSvg = (name: IconName, { size, strokeWidth, color }: IconStyle) =>
  renderToStaticMarkup(
    <Snappy name={name} size={size} strokeWidth={strokeWidth} color={color} />,
  );

export const downloadSvg = (name: IconName, style: IconStyle) => {
  const url = URL.createObjectURL(
    new Blob([toSvg(name, style)], { type: 'image/svg+xml' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name}.svg`;
  link.click();
  URL.revokeObjectURL(url);
};

const pascal = (name: string) =>
  name.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());

export const reactSnippet = (
  name: IconName,
  platform: 'react' | 'react-native',
  { size, strokeWidth, color }: IconStyle,
) =>
  `import { ${pascal(name)} } from 'snappy-icons/${platform}';\n\n<${pascal(name)} size={${size}} strokeWidth={${strokeWidth}} color="${color}" />`;
