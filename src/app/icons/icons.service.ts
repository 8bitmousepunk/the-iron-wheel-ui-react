import { Icon, IconPathes, IconThemeMap } from './icons.model';
import { Theme } from '../theme/theme.service';

declare const __ICON_MARKUP__: Record<string, string>;

export function iconMarkup(icon: Icon, theme: Theme): string {
  return __ICON_MARKUP__[IconPathes[IconThemeMap[icon]?.[theme] ?? icon]] ?? '';
}
