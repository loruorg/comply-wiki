/**
 * sRGB equivalents of the OKLCH tokens in global.css, for contexts that cannot
 * parse OKLCH: satori (OG images) and the favicon. The CSS remains the source
 * of truth for the browser; these are its resolved values.
 *
 * Measured contrast against the paper ground:
 *   ink 17.4:1 · ink-2 7.8:1 · ink-3 6.4:1
 *   sec-attest 8.2:1 · sec-privacy 7.5:1 · sec-sector 7.9:1 · sec-framework 8.7:1
 *   warning 7.3:1 · caution 7.1:1 · note 7.1:1
 * ink-faint is 2.4:1. It is used ONLY for the dot leaders, which are decorative
 * and carry no information. It must never be used for text; two regressions that
 * did exactly that were caught in the publish audit.
 */
export const HEX = {
  paper: '#fafafb',
  card: '#ffffff',
  sunk: '#f3f4f6',
  ink: '#13161c',
  ink2: '#4c5057',
  ink3: '#595c63',
  inkFaint: '#a2a5aa',
  rule: '#dee0e3',
  rule2: '#cacccf',
  attest: '#234993',
  privacy: '#005f32',
  sector: '#8c3100',
  framework: '#663083',
  warning: '#ac0311',
  caution: '#824700',
  note: '#405870',
} as const;

export const SECTION_HEX = {
  attest: HEX.attest,
  privacy: HEX.privacy,
  sector: HEX.sector,
  framework: HEX.framework,
} as const;
