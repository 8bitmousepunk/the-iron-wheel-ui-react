import { useAppDispatch } from '../../store';
import { editSheet } from '../../character-layout/character-visit.slice';
import { Character } from '../../characters/characters.model';
import { Icon } from '../../icon/Icon';
import { Icon as IconName } from '../../icons';
import './stats-additional.css';
export function StatsAdditional({ character }: { character: Character }) {
  const dispatch = useAppDispatch();
  return (
    <div className="stats-additional-wrapper">
      <ul className="stats-list">
        {(['size', 'speed', 'defense', 'initiative'] as const).map((field) => (
          <li key={field} className="stats-item">
            <div className="label">{field[0].toUpperCase() + field.slice(1)}</div>
            <div className="value">{character[field]}</div>
          </li>
        ))}
        <li className="stats-item">
          <div className="label">Armor</div>
          <div className="value value-armor">
            {(['melee', 'ranged'] as const).map((field) => (
              <span key={field} className="armor">
                <span className="armor-icon">
                  <Icon name={field === 'melee' ? IconName.Melee : IconName.Ranged} />
                </span>
                <span className="armor-value">{character.armor[field]}</span>
                <span className="armor-controls">
                  <button
                    type="button"
                    className="armor-control icon-control effect-pulse"
                    aria-label={`Increase ${field} armor`}
                    onClick={() => dispatch(editSheet({ kind: 'armor', field, delta: 1 }))}
                  >
                    <Icon name={IconName.Increase} />
                  </button>
                  <button
                    type="button"
                    className="armor-control icon-control effect-pulse"
                    aria-label={`Decrease ${field} armor`}
                    onClick={() => dispatch(editSheet({ kind: 'armor', field, delta: -1 }))}
                  >
                    <Icon name={IconName.Decrease} />
                  </button>
                </span>
              </span>
            ))}
          </div>
        </li>
        <li className="stats-item">
          <div className="label">Beats</div>
          <div className="value">
            <div className="beats">
              {Array.from({ length: 5 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className="beat-icon icon-control"
                  aria-label={`Beat ${i + 1}`}
                  onClick={() => dispatch(editSheet({ kind: 'beats', index: i }))}
                >
                  <Icon name={i < character.beats ? IconName.PointFilled : IconName.PointEmpty} />
                </button>
              ))}
            </div>
          </div>
          {character.beats === 5 && (
            <button
              type="button"
              className="raise"
              aria-label="Convert five beats to one experience"
              onClick={() => dispatch(editSheet({ kind: 'convert' }))}
            >
              <Icon name={IconName.Raise} />
            </button>
          )}
        </li>
        <li className="stats-item">
          <div className="label">Experience</div>
          <div className="value">{character.experience}</div>
        </li>
      </ul>
    </div>
  );
}
