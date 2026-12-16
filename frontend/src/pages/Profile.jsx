import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, refresh } = useAuth();
  useEffect(() => { refresh().catch(() => {}); }, []);
  const rows = [['Name', user.name], ['Email', user.email], ['Role', user.role],
    ...(user.role === 'EMPLOYEE' ? [['Leave balance', user.leaveBalance]] : []),
    ['Joined', new Date(user.createdAt).toLocaleDateString('en-IN')]];
  return (
    <div className="card max-w-md">
      <h2 className="mb-4 text-2xl font-bold">Profile</h2>
      {rows.map(([k, v]) => <p key={k} className="flex justify-between gap-4 border-b py-2"><span className="text-slate-500">{k}</span><b className="break-all">{v}</b></p>)}
    </div>
  );
}
