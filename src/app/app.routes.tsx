import { Routes, Route, Navigate } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import { Login } from './login/Login';
import { Main } from './main/Main';
import { CharacterLayout } from './character-layout/CharacterLayout';
import { CharacterSheet } from './character-sheet/CharacterSheet';
import { CharacterInventory } from './character-inventory/CharacterInventory';
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireAuth />}>
        <Route index element={<Main />} />
        <Route path=":id" element={<CharacterLayout />}>
          <Route index element={<CharacterSheet />} />
          <Route path="inventory" element={<CharacterInventory />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
