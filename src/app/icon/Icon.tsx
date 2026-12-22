import { Icon as IconName, iconMarkup } from '../icons';
import { useAppSelector } from '../store';
import './icon.css';
export function Icon({ name }: { name: IconName }) {
  const theme = useAppSelector((state) => state.theme.value);
  return (
    <span
      className="icon"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: iconMarkup(name, theme) }}
    />
  );
}
