![Snappy Icons](https://github.com/fgrgic/snappy-icons/blob/main/assets/cover/cover.png?raw=true)

# Snappy Icons

Snappy icons is a collection of more than 350 open source icons designed on a 24x24 grid.
The icons are designed as svgs and this package converts them to be compatible with `react-native-svg` package.

## Installation

1. Make sure you have `react-native-svg` installed:

```zsh
yarn add react-native-svg
```

or

```zsh
npm i react-native-svg
```

2. Add this package:

```zsh
yarn add react-native-snappy
```

or

```zsh
npm i react-native-snappy
```

## Available icons

The list of all the icons is available on the official website [snappyicons.com](https://snappyicons.com).

## Usage

Icon names are formated in kebab case. E.g. to use `chevron-right` icon use:

```ts
import Snappy from 'react-native-snappy';

const App = () => {
  return <Snappy name='chevron-right' />;
};
```

Icons can be further configured with inline props:

```ts
<Snappy name='chevron-right' strokeWidth={1} size={40} color='#FF6666' />
```

### Props

| Prop              | Description                                                          | Default  |
| ----------------- | -------------------------------------------------------------------- | -------- |
| **`size`**        | Rectangular size of the icon.                                        | `24`     |
| **`color`**       | The stroke prop refers to the color outline the icon.                | `"#000"` |
| **`strokeWidth`** | The strokeWidth prop specifies the width of the outline on the icon. | `2`      |

## Development

Run these commands from the repo root with Bun 1.4.4.

```sh
bun install --frozen-lockfile
bun run build
bun run expo
```

### Add an icon

1. Add a kebab-case file such as `packages/react-native-snappy/icons/new-icon.svg`.
   Use `viewBox="0 0 24 24"` and `fill="none"` on the root. Use self-closing
   `path`, `circle`, `ellipse` or `rect` elements directly inside it. Use black
   strokes with round caps and joins, or black fills for solid details.
   Flatten groups and remove styles, masks and gradients.
2. Add `"new-icon": {}` to `packages/react-native-snappy/metadata.json`.
   Key order sets the public icon order. Add optional `keywords` (an array
   of strings) and `description` (a string) inside the object.
3. Run these commands from the repo root, then reload Expo. Include the
   generated registry with the SVG and metadata changes.

```sh
bun run --cwd packages/react-native-snappy generate
bun run build
bun run test
```

### Checks

- `bun run typecheck` checks the library and Expo app after a build.
- `bun run lint` checks the library.
- `bun run test` runs the library's Bun tests.
