export type ThemeName = "night" | "aurora" | "ember" | "ocean" | "paper";
export type ShapeName = "orbit" | "galaxy" | "atom" | "halo";

export interface Theme {
  bg: string; glow: string; particle: string; title: string;
  subtitle: string; meta: string; border: string;
}

export interface BannerOptions {
  /** Main line. */
  title?: string;
  /** Second line, italic serif. */
  subtitle?: string;
  /** Small caps line above the title. */
  eyebrow?: string;
  /** Small caps line at the bottom. */
  meta?: string;
  /** Built-in theme name, or a partial theme object merged over "night". */
  theme?: ThemeName | Partial<Theme>;
  shape?: ShapeName;
  align?: "left" | "center";
  width?: number;
  height?: number;
  /** Number of orbiting particles (max 2000). */
  particles?: number;
  /** Animation speed multiplier. */
  speed?: number;
  /** Same seed, same banner. */
  seed?: number;
  /** Corner radius in px. */
  radius?: number;
  border?: boolean;
}

export const THEMES: Record<ThemeName, Theme>;
export const SHAPES: ShapeName[];
export function render(options?: BannerOptions): string;
export function rng(seed: number): () => number;
export function escapeXml(s: unknown): string;
export default render;
