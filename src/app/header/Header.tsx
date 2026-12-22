import { Icon } from '../icon/Icon';
import { Icon as IconName } from '../icons';
import './header.css';
export function Header() {
  return (
    <header className="brand-header">
      <div className="header-icon">
        <Icon name={IconName.ChroniclesOfDarkness} />
      </div>
    </header>
  );
}
