// config.js — every tuning number, colour and size for KAYON in one place.
export const VIEW = { width: 1280, height: 720 };
export const RUN = {
  startHp: 80, startGold: 99, energyPerTurn: 3, drawPerTurn: 5,
  floors: 12, bossFloor: 12, restHealShare: 0.3, removeCardPrice: 75,
};
export const LAKON = {
  ramayana:    { name: 'Ramayana',    color: '#e5484d', glyph: 'R' },
  mahabharata: { name: 'Mahabharata', color: '#4d9de5', glyph: 'M' },
  panji:       { name: 'Panji',       color: '#57c785', glyph: 'P' },
  none:        { name: '—',           color: '#8a8fa3', glyph: '·' },
};
export const ARCHETYPE = {
  api:      { name: 'Semangat', color: '#ff8a3d' },
  bayangan: { name: 'Kutukan',  color: '#b07fe8' },
  irama:    { name: 'Irama',    color: '#ffd23d' },
  generik:  { name: 'Umum',     color: '#c9ced6' },
};
export const RARITY = {
  awal:     { name: 'Awal',     trim: '#9aa3b2' },
  common:   { name: 'Biasa',    trim: '#d8dde6' },
  uncommon: { name: 'Langka',   trim: '#57c785' },
  rare:     { name: 'Pusaka',   trim: '#ffd23d' },
};
export const PALETTE = {
  night: '#10142e', nightDeep: '#0a0d22', kelir: '#f3e9d2', kelirShade: '#e2d3ae',
  gold: '#e8b64c', goldBright: '#ffd23d', red: '#b3232a', redBright: '#e5484d',
  ink: '#1c1a2e', panel: 'rgba(16,18,40,0.88)', panelLine: '#e8b64c',
  text: '#f6efdd', muted: '#b9b4a4', good: '#57c785', bad: '#ff6b6b',
  cardFace: '#f7efda', cardInk: '#241f33',
};
export const FONT = {
  title: 'Georgia, "Times New Roman", serif',
  body: 'Verdana, Geneva, sans-serif',
};
export function font(size, weight = 'bold', family = FONT.body) {
  return `${weight} ${size}px ${family}`;
}
