import type { IconName } from 'snappy-icons';

export interface Release {
  version: string;
  sections: { title: 'New' | 'Updated' | 'Removed'; text: string; icons?: IconName[] }[];
}

export const releases: Release[] = [
  {
    version: 'v0.1.1',
    sections: [
      {
        title: 'New',
        text: 'Added shorter paths for importing single icons, such as snappy-icons/react-native/chevron-right.',
      },
    ],
  },
  {
    version: 'v0.1.0',
    sections: [
      {
        title: 'New',
        text: 'Added four spline charts, a dashed square with a plus sign, playing cards, a crown and a sunset.',
        icons: [
          'spline-chart-up', 'spline-chart-up-2', 'spline-chart-down', 'spline-chart-down-2',
          'square-dashed-plus', 'cards', 'crown', 'sunset',
        ],
      },
      {
        title: 'Updated',
        text: 'Gave the big arrows and game controller more room for thicker strokes. ' +
          'Centered the second lightbulb and adjusted the seams on the soccer ball. ' +
          'Refined the typing dots, mouse outline and sweat drop.',
        icons: [
          'arrow-big-down', 'arrow-big-left', 'arrow-big-right', 'arrow-big-up',
          'game-controller', 'lightbulb-2', 'soccer', 'chat-active', 'mouse-2', 'sweat',
        ],
      },
      {
        title: 'Removed',
        text: 'Removed the Apple, Dribbble, Facebook, Figma, Framer, GitHub, Google, ' +
          'Instagram, LinkedIn, Slack, Twitter and YouTube logos.',
      },
    ],
  },
  {
    version: 'v0.0.21',
    sections: [
      {
        title: 'New',
        text: 'Added a few devices and an egg.',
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
