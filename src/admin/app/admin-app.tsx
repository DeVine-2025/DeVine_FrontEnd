import { Outlet } from 'react-router-dom';
import '../styles/admin.css';

export function AdminApp() {
  return (
    <div className="admin-app min-h-[100dvh] text-[var(--ui-1000)]">
      <Outlet />
    </div>
  );
}
