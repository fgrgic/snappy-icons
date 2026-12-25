export type Shape = readonly [
  tag: 'path' | 'circle' | 'ellipse' | 'rect',
  props: Readonly<Record<string, string>>,
];
export type Shapes = readonly Shape[];

export interface IconMetadata {
  readonly category?: string;
  readonly keywords?: readonly string[];
  readonly description?: string;
}
