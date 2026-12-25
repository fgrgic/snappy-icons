import type { IconName } from 'snappy-icons';

export interface Release {
  version: string;
  sections: { title: 'New' | 'Updated'; text: string; icons: IconName[] }[];
}

export const releases: Release[] = [
  {
    version: 'v0.0.21',
    sections: [
      {
        title: 'New',
        text: 'Also added a few devices and an egg.',
        icons: ['airpods-pro-case', 'headphones-2', 'mouse-2', 'keyboard', 'egg'],
      },
      {
        title: 'Updated',
        text: 'Updated smartphone to be more up to date with silhouettes of newer smartphones. Also polished a few inconsistencies.',
        icons: ['smartphone', 'smartphones', 'vibrate', 'soccer-2', 'golf'],
      },
    ],
  },
  {
    version: 'v0.0.20',
    sections: [{ title: 'New', text: 'Just a pac-man icon.', icons: ['pac-man'] }],
  },
];
