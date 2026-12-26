![Snappy Icons](https://github.com/fgrgic/snappy-icons/blob/main/assets/cover/cover.png?raw=true)

# Snappy Icons

Snappy Icons is a collection of more than 350 open source icons for React and React Native.
The icons are designed on a 24x24 grid.
Browse them on [snappyicons.com](https://snappyicons.com).

## Installation

React:

```sh
npm install snappy-icons
```

Expo:

```sh
npx expo install snappy-icons react-native-svg
```

In a bare React Native app, install both packages with npm and run `pod install`.

## Usage

```tsx
import { ChevronRight } from 'snappy-icons/react';

const Next = () => <ChevronRight size={24} strokeWidth={2} />;
```

Use `snappy-icons/react-native` for the same exports in React Native.

Component names are the icon names in PascalCase, so `bar-chart-2` is `BarChart2`. Rename icons that clash with other
imports: `import { Image as ImageIcon } from 'snappy-icons/react'`.

### Props

| Prop              | Description                                            | Default                                  |
| ----------------- | ------------------------------------------------------ | ---------------------------------------- |
| **`size`**        | Width and height of the icon.                          | `24`                                     |
| **`color`**       | Color of outlines and filled details.                  | `currentColor` on web, `#000` on native  |
| **`strokeWidth`** | Outline width. It stays the same at every icon `size`. | `2`                                      |

Other props go to the root `svg` on web and `Svg` on native. On web, refs need React 19.

### Direct imports

Web production builds drop unused icons. Metro keeps every icon from the main
entry by default, so import single files in React Native to keep the bundle small:

```tsx
import { ChevronRight } from 'snappy-icons/react-native/chevron-right';
```

Use `snappy-icons/react/chevron-right` on web.

### Dynamic names

`Snappy` picks an icon by its kebab-case name:

```tsx
import { Snappy } from 'snappy-icons/react';
import type { IconName } from 'snappy-icons';

const Icon = ({ name }: { name: IconName }) => (
  <Snappy name={name} color='tomato' />
);
```

Unknown names render `question-circle`. `Snappy` adds every icon to your bundle:
about 130 KB minified, or 32 KB gzipped, on web. Import icons by component when
you know them up front.

### Names and keywords

The root entry has no React code. Use it to build search or pickers:

```ts
import { iconMetadata, iconNames } from 'snappy-icons';

iconNames; // ['snap', 'arrow-big-down', ...]
iconMetadata.snap; // { keywords: ['snappy', ...], description: 'Fingers snapping' }
```

### SVG files

Raw files are at `snappy-icons/svg/<name>.svg`, such as `snappy-icons/svg/chevron-right.svg`.

## Migrate from react-native-snappy

Install `snappy-icons`, then update the imports:

| react-native-snappy             | snappy-icons                                             |
| ------------------------------- | -------------------------------------------------------- |
| `import Snappy from`            | `import { Snappy } from 'snappy-icons/react-native'`     |
| `snappyNameArray`               | `iconNames` from `snappy-icons`                          |
| `SnappyIconNames`               | `IconName` from `snappy-icons`                           |
| `allSvgIcons[name].keywords`    | `iconMetadata[name].keywords` from `snappy-icons`        |
| `allSvgIcons[name].description` | `iconMetadata[name].description` from `snappy-icons`     |
| `allSvgIcons[name].svg`         | `<Snappy name={name} />`, or the raw SVG file            |
| `IconConfig`                    | `IconMetadata` from `snappy-icons`, without `svg`        |

Breaking changes:

- The package omits brand logos. Replace imports of `apple`, `dribbble`,
  `facebook`, `figma`, `framer`, `github`, `google`, `instagram`, `linkedin`,
  `slack`, `twitter` and `youtube` with your own assets.
- Some icons have new names: `law` is `scale`, `design` is `pen-tool`,
  `vaccine` is `syringe` and `cross` is `medical-cross`.
- The package has no default export.
- Icons render `Svg` without a wrapping `View`.
- The unused `filled` and `containerStyle` props are gone.
- The package ships ES modules and needs a bundler that supports package `exports`.

`react-native-snappy` stays on npm for existing apps.

## Development

Run these commands from the repo root with Bun 1.4.4.

```sh
bun install --frozen-lockfile
bun run build
bun run expo
```

### Website

Run `bun run dev:website` to start Vite or `bun run build:website` to build
`apps/website/dist`. Both commands build the local icon package first.
Restart the dev server after changing the package.

### Import a Figma export

Point the command at the folder containing the category folders. Preview the
changes first. Importing overwrites matching SVGs and keeps missing icons.

```sh
bun run import:icons ~/Downloads/snappy-icons --dry-run
bun run import:icons ~/Downloads/snappy-icons
bun run build
```

The importer skips the top-level `logo/` folder and saves each remaining SVG
by filename. For example,
`arrow/arrow-down.svg` becomes `icons/arrow-down.svg` with
`iconMetadata['arrow-down'].category` set to `arrow`. The first folder sets the
category. Files at the export root keep their existing category.

The importer preserves keywords, descriptions and catalogue order. It appends
new icons to `packages/snappy-icons/metadata.json` with an empty `keywords`
array for you to fill in. It rejects duplicate filenames, conflicting component names and
unsupported SVGs before writing files. Use the SVG format below.

### Add an icon

1. Add a kebab-case file such as `packages/snappy-icons/icons/new-icon.svg`.
   Use `viewBox="0 0 24 24"` and `fill="none"` on the root. Use self-closing
   `path`, `circle`, `ellipse` or `rect` elements directly inside it. Use black
   strokes with round caps and joins, or black fills for solid details.
   Flatten groups and remove styles, masks and gradients.
2. Add `"new-icon": {}` to `packages/snappy-icons/metadata.json`.
   Key order sets the public icon order. Add optional `keywords` (an array
   of strings) and `description` (a string) inside the object.
3. Run these commands from the repo root, then reload Expo.

```sh
bun run build
bun run test
```

### Checks

- `bun run typecheck` checks the library, Expo app and website after a build.
- `bun run lint` checks the library and website.
- `bun run test` runs the library and website tests.
