import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorText } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ApplyLeave() {
  const [form, setForm] = useState({ startDate: '', endDate: '', reason: '' });
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const today = new Date().toLocaleDateString('en-CA');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const days = form.startDate && form.endDate ? (new Date(form.endDate) - new Date(form.startDate)) / 86400000 + 1 : 0;

  const submit = async (e) => {
    e.preventDefault();
    if (!form.reason.trim()) return toast('Enter a reason', false);
    setBusy(true);
    try {
      await api.post('/leaves/apply', form);
      toast('Leave request submitted');
      navigate('/my-leaves');
    } catch (err) { toast(errorText(err), false); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card max-w-lg space-y-4">
      <h2 className="text-2xl font-bold">Apply for Leave</h2>
      <label className="block">Start date<input type="date" required min={today} className="input" value={form.startDate} onChange={set('startDate')} /></label>
      <label className="block">End date<input type="date" required min={form.startDate || today} className="input" value={form.endDate} onChange={set('endDate')} /></label>
      <label className="block">Reason<textarea required maxLength={500} rows={3} className="input" value={form.reason} onChange={set('reason')} /></label>
      {days > 0 && <p>Total days: <b>{days}</b></p>}
      <button className="btn" disabled={busy}>{busy ? 'Submitting...' : 'Submit'}</button>
    </form>
  );
}
