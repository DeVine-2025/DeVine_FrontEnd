import { Outlet } from 'react-router-dom';
import { AdminHeader } from './admin-header';

export function AdminLayout() {
  return (
    <div>
      <AdminHeader />
      <main className="admin-content desktop-content mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
