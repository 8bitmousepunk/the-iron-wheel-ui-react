import { useEffect } from 'react';
import { Link } from 'react-router';
import { Header } from '../header/Header';
import { ThemeButton } from '../theme-button/ThemeButton';
import { loadRoster } from '../characters/roster.slice';
import { characterPortraitUrl } from '../characters/character-portrait';
import { useAppDispatch, useAppSelector } from '../store';
import './main.css';
export function Main() {
  const dispatch = useAppDispatch();
  const { status, records } = useAppSelector((state) => state.roster);
  useEffect(() => {
    const request = dispatch(loadRoster());
    return () => request.abort();
  }, [dispatch]);
  return (
    <div className="main-wrapper">
      <div className="header-wrapper">
        <Header />
        <div className="theme-button">
          <ThemeButton />
        </div>
      </div>
      {status === 'loading' ? (
        <p className="roster-status" role="status">
          Loading characters…
        </p>
      ) : status === 'failed' ? (
        <div className="roster-status">
          <p role="alert">Could not load the roster.</p>
          <button type="button" onClick={() => dispatch(loadRoster())}>
            Retry
          </button>
        </div>
      ) : records.length ? (
        <ul className="characters-list">
          {records.map((character) => (
            <li className="character-item" key={character.id}>
              <Link to={`/${encodeURIComponent(character.id)}`}>
                {character.imageUrl && (
                  <div className="character-image">
                    <img
                      src={characterPortraitUrl(character.imageUrl)}
                      alt=""
                      onError={(event) => {
                        event.currentTarget.hidden = true;
                      }}
                    />
                  </div>
                )}
                <div className="character-info">
                  <div className="character-name">
                    <span>{character.name}</span>
                  </div>
                  <div className="player-name">{character.playerName}</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="roster-status" role="status">
          There are no characters.
        </p>
      )}
    </div>
  );
}
