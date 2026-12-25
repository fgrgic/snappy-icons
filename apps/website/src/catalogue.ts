import { iconMetadata, iconNames, type IconName } from 'snappy-icons';

export const countLabel = `more than ${Math.floor(iconNames.length / 10) * 10}`;

export const searchIcons = (query: string): readonly IconName[] => {
  const q = query.trim().replace(/\s+/g, '-').toLowerCase();
  if (!q) return iconNames;
  return iconNames.filter(
    (name) =>
      name.includes(q) ||
      iconMetadata[name].keywords?.some((keyword) => keyword.includes(q)),
  );
};

export const isHexColor = (value: string) =>
  /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
