import { useAppDispatch } from '../store';
import { toggleTheme } from '../theme/theme.slice';
import { Icon } from '../icon/Icon';
import { Icon as IconName } from '../icons';
import './theme-button.css';
export function ThemeButton() {
  const dispatch = useAppDispatch();
  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Switch theme"
      onClick={() => dispatch(toggleTheme())}
    >
      <Icon name={IconName.Light} />
    </button>
  );
}
