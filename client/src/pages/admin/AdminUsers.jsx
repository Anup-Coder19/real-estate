import { useState } from 'react';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import * as adminApi from '../../api/admin.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { ErrorState } from '../../components/common/EmptyState.jsx';
import { Input, Select } from '../../components/common/Field.jsx';
import { formatDate } from '../../utils/format.js';

export default function AdminUsers() {
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebounce(q, 400);
  const { data, meta, loading, error, reload } = useFetch(
    () => adminApi.users({ q: search || undefined, role: role || undefined, page, limit: 20 }),
    [search, role, page]
  );

  const toggle = async (u) => {
    try {
      await adminApi.setUserStatus(u._id, !u.isActive);
      toast.success(u.isActive ? 'User deactivated' : 'User activated');
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Users" />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
        <Input aria-label="Search users" placeholder="Search by name or email" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <Select aria-label="Role" placeholder="All roles" options={['seeker', 'landlord', 'agent', 'admin']} value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} />
      </div>

      {loading && !data && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <div className="overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-paper">
              <tr><th className="p-3">Name</th><th className="p-3">Role</th><th className="p-3">Joined</th><th className="p-3">Status</th><th className="p-3" /></tr>
            </thead>
            <tbody>
              {data.users.map((u) => (
                <tr key={u._id} className="border-b border-line last:border-0">
                  <td className="p-3"><p className="font-semibold">{u.name}</p><p className="text-muted">{u.email}</p></td>
                  <td className="p-3 capitalize">{u.role}</td>
                  <td className="p-3">{formatDate(u.createdAt)}</td>
                  <td className="p-3">{u.isActive ? 'Active' : <span className="font-semibold text-danger">Deactivated</span>}</td>
                  <td className="p-3 text-right">
                    {u.role !== 'admin' && <Button size="sm" variant={u.isActive ? 'secondary' : 'primary'} onClick={() => toggle(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
    </div>
  );
}
