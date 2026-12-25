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

Edit icons in `packages/react-native-snappy/src`. Run `bun run build` again
and reload Expo.

- `bun run typecheck` checks the library and Expo app after a build.
- `bun run lint` checks the library.
- `bun run test` runs the library's Bun tests.
