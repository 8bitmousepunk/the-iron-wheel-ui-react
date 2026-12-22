import { Icon } from '../../icon/Icon';
import { Icon as IconName } from '../../icons';
import './skill-level.css';
export function SkillLevel({
  title,
  level,
  onSelect,
  specification,
}: {
  title: string;
  level: number;
  onSelect?: (index: number) => void;
  specification?: string;
}) {
  return (
    <div className="skil-level-wrapper" title={specification}>
      <div className="title">{title}</div>
      <div className="level" aria-label={`${title}: ${level} of 5`}>
        {Array.from({ length: 5 }, (_, index) => {
          const icon = <Icon name={index < level ? IconName.PointFilled : IconName.PointEmpty} />;
          return onSelect ? (
            <button
              type="button"
              key={index}
              className="point editable icon-control"
              aria-label={`${title} ${index + 1}`}
              onClick={() => onSelect(index)}
            >
              {icon}
            </button>
          ) : (
            <div key={index} className="point">
              {icon}
            </div>
          );
        })}
      </div>
    </div>
  );
}
