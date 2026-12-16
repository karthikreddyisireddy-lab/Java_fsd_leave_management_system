import { Loader, LeaveTable, Stats, Table, useFetch } from '../components/ui';
import { useAuth } from '../context/AuthContext';

const count = (leaves, status) => leaves.filter((l) => l.status === status).length;

export function EmployeeDashboard() {
  const { user } = useAuth();
  const leaves = useFetch('/leaves/my-leaves');
  const balance = useFetch('/leaves/balance');
  if (leaves.error || balance.error) return <p>{leaves.error || balance.error}</p>;
  if (!leaves.data || !balance.data) return <Loader />;
  const list = leaves.data.leaves;
  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">Welcome, {user.name}</h2>
      <Stats items={[['Leave balance', balance.data.leaveBalance], ...['Pending', 'Approved', 'Rejected'].map((s) => [s, count(list, s)])]} />
      <h3 className="mb-2 font-semibold">Recent requests</h3>
      <LeaveTable leaves={list.slice(0, 5)} />
    </>
  );
}

export function ManagerDashboard() {
  const leaves = useFetch('/leaves/all');
  const people = useFetch('/leaves/employees');
  if (leaves.error || people.error) return <p>{leaves.error || people.error}</p>;
  if (!leaves.data || !people.data) return <Loader />;
  const list = leaves.data.leaves;
  const employees = people.data.employees;
  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">Manager Dashboard</h2>
      <Stats items={[['Employees', employees.length], ...['Pending', 'Approved', 'Rejected'].map((s) => [s, count(list, s)])]} />
      <h3 className="mb-2 font-semibold">Employees and balances</h3>
      <Table head={['Name', 'Email', 'Leave balance']} empty={!employees.length}>
        {employees.map((e) => <tr key={e._id}><td>{e.name}</td><td>{e.email}</td><td>{e.leaveBalance}</td></tr>)}
      </Table>
    </>
  );
}
