import type { IconName } from 'snappy-icons';

export interface Release {
  version: string;
  sections: { title: 'New' | 'Updated' | 'Renamed' | 'Removed'; text?: string; icons?: IconName[] }[];
}

export const releases: Release[] = [
  {
    version: 'v0.2.0',
    sections: [
      {
        title: 'New',
        icons: [
          'building', 'calendar-days', 'flame', 'headset', 'robot-message', 'share-2',
          'sunrise', 'wand', 'wand-sparkles',
        ],
      },
      {
        title: 'Updated',
        text: 'Redrew the sunset, moon and brain, and polished a few details.',
        icons: ['sunset', 'moon', 'brain', 'droplet', 'layout-list', 'user-check'],
      },
      {
        title: 'Renamed',
        text: 'law is now scale, design is pen-tool, vaccine is syringe and cross is medical-cross. The old names no longer work, and Snappy shows question-circle for them.',
      },
    ],
  },
  {
    version: 'v0.1.2',
    sections: [
      {
        title: 'New',
        icons: [
          'club', 'diamond', 'spade', 'playing-card', 'playing-cards', 'playing-cards-2',
          'dice-1', 'dice-2', 'dice-3', 'dice-4', 'dice-5', 'dice-6', 'dices',
          'layout-grid', 'layout-grid-circles', 'layout-grid-plus', 'layout-grid-circles-plus',
          'layout-dashboard', 'layout-dashboard-2', 'layout-dashboard-3', 'layout-list', 'layout-shapes',
          'sliders', 'sliders-2', 'palette', 'swatches-fan', 'ball-bounce-lines', 'ball-speed-lines',
          'rotate', 'rotate-2', 'sparkle', 'sparkles', 'droplet', 'lens', 'tag', 'robot',
          'loading-2', 'game-controller-2',
        ],
      },
      {
        title: 'Updated',
        text: 'Redrew the refresh arrows, polished a few details and added card game keywords to the heart.',
        icons: ['refresh', 'refresh-2', 'smartphone', 'shopping-cart', 'heart'],
      },
      {
        title: 'Removed',
        text: 'Removed cards. Use playing-cards, which has the same artwork.',
      },
    ],
  },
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
        icons: [
          'spline-chart-up', 'spline-chart-up-2', 'spline-chart-down', 'spline-chart-down-2',
          'square-dashed-plus', 'playing-cards', 'crown', 'sunset',
        ],
      },
      {
        title: 'Updated',
        text: 'Made room for thicker strokes and polished a few shapes.',
        icons: [
          'arrow-big-down', 'arrow-big-left', 'arrow-big-right', 'arrow-big-up',
          'game-controller', 'lightbulb-2', 'soccer', 'chat-active', 'mouse-2', 'sweat',
        ],
      },
      {
        title: 'Removed',
        text: 'Removed brand logos, such as GitHub and Figma.',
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
        text: 'Matched smartphones to newer models and polished a few inconsistencies.',
        icons: ['smartphone', 'smartphones', 'vibrate', 'soccer-2', 'golf'],
      },
    ],
  },
  {
    version: 'v0.0.20',
    sections: [{ title: 'New', text: 'Just a pac-man icon.', icons: ['pac-man'] }],
  },
];
