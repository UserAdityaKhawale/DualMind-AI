export const COLOR_THEMES = [
  { id: 'monochrome', label: 'Monochrome', icon: 'contrast' },
  { id: 'ocean', label: 'Ocean', icon: 'water' },
  { id: 'forest', label: 'Forest', icon: 'forest' },
  { id: 'violet', label: 'Violet', icon: 'flare' },
];

export function nextColorTheme(currentTheme) {
  const currentIndex = COLOR_THEMES.findIndex((theme) => theme.id === currentTheme);
  return COLOR_THEMES[(currentIndex + 1) % COLOR_THEMES.length];
}
