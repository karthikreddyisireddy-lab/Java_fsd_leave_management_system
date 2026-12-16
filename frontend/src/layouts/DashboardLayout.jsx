import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = {
  EMPLOYEE: [['/', 'Dashboard'], ['/apply', 'Apply Leave'], ['/my-leaves', 'My Leaves'], ['/profile', 'Profile']],
  MANAGER: [['/', 'Dashboard'], ['/all-leaves', 'All Leave Requests'], ['/profile', 'Profile']]
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-slate-900 p-4 text-white md:w-60">
        <h1 className="mb-4 text-lg font-bold">Leave Manager</h1>
        <nav className="flex flex-wrap gap-2 md:flex-col">
          {links[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `rounded-lg px-3 py-2 ${isActive ? 'bg-indigo-600' : 'hover:bg-slate-700'}`}>{label}</NavLink>
          ))}
          <button onClick={logout} className="rounded-lg px-3 py-2 text-left text-red-300 hover:bg-slate-700">Logout</button>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8"><Outlet /></main>
    </div>
  );
}
