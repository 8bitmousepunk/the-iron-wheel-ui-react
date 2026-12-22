import { FormEvent, useState } from 'react';
import { useNavigate, Navigate } from 'react-router';
import { Header } from '../header/Header';
import { Icon } from '../icon/Icon';
import { Icon as IconName } from '../icons';
import { authService } from '../auth/auth.service';
import { useAppSelector } from '../store';
import './login.css';
export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const status = useAppSelector((state) => state.auth.status);
  const navigate = useNavigate();
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError(false);
    try {
      await authService.login(email, password);
      navigate('/', { replace: true });
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }
  if (status === 'signed-in') return <Navigate to="/" replace />;
  return (
    <div className="login-wrapper">
      <div className="header-wrapper">
        <Header />
      </div>
      <div className="form-wrapper">
        <h2 className="login-header">Welcome to Morgan City</h2>
        <form className={`login-form${error ? ' error' : ''}`} onSubmit={submit}>
          <div className="form-control">
            <input
              type="email"
              placeholder="email"
              aria-label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-control">
            <input
              type={visible ? 'text' : 'password'}
              placeholder="password"
              aria-label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="show-password"
              aria-label={visible ? 'Hide password' : 'Show password'}
              onClick={() => setVisible(!visible)}
            >
              <Icon name={visible ? IconName.EyeOpened : IconName.EyeClosed} />
            </button>
          </div>
          <div className="error-container">
            {error && (
              <div role="alert" className="error-message">
                Incorrect email or password
              </div>
            )}
          </div>
          <button className="form-submit" disabled={pending}>
            {pending ? 'Signing in…' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
