import { useEffect, useLayoutEffect } from 'react';
import { AppRoutes } from './app.routes';
import { authService } from './auth/auth.service';
import { resolved } from './auth/auth.slice';
import { useAppDispatch, useAppSelector } from './store';
import { applyTheme } from './theme/theme.service';
import './app.css';
export function App() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.theme.value);
  useEffect(() => authService.observe((uid) => dispatch(resolved(uid))), [dispatch]);
  useLayoutEffect(() => applyTheme(theme), [theme]);
  return (
    <div className="app-content">
      <AppRoutes />
    </div>
  );
}
