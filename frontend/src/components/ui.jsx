import { useCallback, useEffect, useState } from 'react';
import api, { errorText } from '../services/api';
import { useToast } from '../context/ToastContext';

export const Loader = () => <p className="animate-pulse p-6 text-slate-500">Loading... (a sleeping server can take a minute)</p>;

// Loads data from the API, with a reload function
export function useFetch(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const toast = useToast();
  const reload = useCallback(() => api.get(url)
    .then((res) => { setData(res.data); setError(''); })
    .catch((e) => { setError(errorText(e)); toast(errorText(e), false); }), [url, toast]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload };
}

export const Stats = ({ items }) => (
  <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
    {items.map(([label, value]) => (
      <div key={label} className="card"><p className="text-sm text-slate-500">{label}</p><p className="text-3xl font-bold">{value}</p></div>
    ))}
  </div>
);

const colors = { Pending: 'bg-amber-100 text-amber-800', Approved: 'bg-green-100 text-green-800', Rejected: 'bg-red-100 text-red-800' };
const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function Table({ head, children, empty }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b text-slate-500">{head.map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
        <tbody className="[&_td]:p-2 [&_tr]:border-b">{children}</tbody>
      </table>
      {empty && <p className="p-4 text-center text-slate-500">Nothing to show yet.</p>}
    </div>
  );
}

// Pass onReview to show the manager's columns and buttons
export function LeaveTable({ leaves, onReview, busy }) {
  const head = [...(onReview ? ['Employee'] : []), 'Dates', 'Days', 'Reason', 'Status', 'Comment', ...(onReview ? ['Action'] : [])];
  return (
    <Table head={head} empty={!leaves.length}>
      {leaves.map((l) => (
        <tr key={l._id}>
          {onReview && <td>{l.employeeId?.name}<br /><span className="text-slate-500">{l.employeeId?.email}<br />Balance: {l.employeeId?.leaveBalance}</span></td>}
          <td>{date(l.startDate)} to {date(l.endDate)}</td>
          <td>{l.totalDays}</td>
          <td className="max-w-xs break-words">{l.reason}</td>
          <td><span className={`rounded-full px-2 py-1 ${colors[l.status]}`}>{l.status}</span></td>
          <td>{l.managerComment || '-'}</td>
          {onReview && (
            <td className="whitespace-nowrap">
              {l.status === 'Pending' && ['approve', 'reject'].map((action) => (
                <button key={action} disabled={busy} onClick={() => onReview(l, action)} className={`mr-2 rounded px-3 py-1 capitalize text-white disabled:opacity-50 ${action === 'approve' ? 'bg-green-600' : 'bg-red-600'}`}>{action}</button>
              ))}
            </td>
          )}
        </tr>
      ))}
    </Table>
  );
}
