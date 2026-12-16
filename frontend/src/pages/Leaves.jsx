import { useState } from 'react';
import { Loader, LeaveTable, useFetch } from '../components/ui';
import { useToast } from '../context/ToastContext';
import api, { errorText } from '../services/api';

export function MyLeaves() {
  const { data, error, reload } = useFetch('/leaves/my-leaves');
  if (error) return <p>{error}</p>;
  if (!data) return <Loader />;
  return (
    <>
      <div className="mb-4 flex justify-between"><h2 className="text-2xl font-bold">My Leave Requests</h2><button className="btn" onClick={reload}>Refresh</button></div>
      <LeaveTable leaves={data.leaves} />
    </>
  );
}

export function AllLeaves() {
  const { data, error, reload } = useFetch('/leaves/all');
  const [filter, setFilter] = useState('All'); // "All" is also the full history
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  if (error) return <p>{error}</p>;
  if (!data) return <Loader />;

  const review = async (leave, action) => {
    if (!window.confirm(`Are you sure you want to ${action} ${leave.employeeId?.name}'s request for ${leave.totalDays} day(s)?`)) return;
    const managerComment = window.prompt('Comment (optional)') || '';
    setBusy(true);
    try {
      await api.patch(`/leaves/${leave._id}/${action}`, { managerComment });
      toast(`Request ${action === 'approve' ? 'approved' : 'rejected'}`);
    } catch (err) { toast(errorText(err), false); }
    await reload();
    setBusy(false);
  };

  return (
    <>
      <div className="mb-4 flex justify-between gap-2">
        <h2 className="text-2xl font-bold">All Leave Requests</h2>
        <select aria-label="Filter by status" className="rounded-lg border bg-white p-2" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {['All', 'Pending', 'Approved', 'Rejected'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <LeaveTable leaves={data.leaves.filter((l) => filter === 'All' || l.status === filter)} onReview={review} busy={busy} />
    </>
  );
}
