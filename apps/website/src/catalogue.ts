import { iconMetadata, iconNames, type IconName } from 'snappy-icons';

export const countLabel = `more than ${Math.floor(iconNames.length / 10) * 10}`;

const featuredIcons: IconName[] = [
  'snap', 'magnifier', 'check', 'chevron-down', 'plus', 'heart',
  'home', 'user', 'x', 'chevron-right', 'settings', 'bell',
  'menu', 'star', 'arrow-right', 'mail', 'location-pin', 'grin',
  'chevron-left', 'calendar', 'edit-2', 'camera', 'copy', 'trash',
  'download', 'chat', 'check-circle', 'chevron-up', 'clock', 'send',
  'moon', 'link', 'eye', 'shopping-cart', 'game-controller', 'sunset',
];

const remainingIcons = iconNames
  .filter(name => !featuredIcons.includes(name))
  .sort((a, b) => {
    const categoryA = iconMetadata[a].category ?? '';
    const categoryB = iconMetadata[b].category ?? '';
    return categoryA.localeCompare(categoryB, 'en') || a.localeCompare(b, 'en');
  });

const catalogue = [...featuredIcons, ...remainingIcons];

const normalize = (text: string) => text.trim().replace(/\s+/g, '-').toLowerCase();

export const searchIcons = (query: string): readonly IconName[] => {
  const q = normalize(query);
  if (!q) return catalogue;
  return iconNames.filter(
    (name) =>
      name.includes(q) ||
      iconMetadata[name].keywords?.some((keyword) => normalize(keyword).includes(q)),
  );
};

export const isHexColor = (value: string) =>
  /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
