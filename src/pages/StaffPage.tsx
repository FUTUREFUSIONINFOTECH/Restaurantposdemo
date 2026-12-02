import React, { useState } from 'react';
import { Pencil, Plus, UserCheck, UserX, X } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoRole, DemoStaff } from '../types/index.ts';

const ROLES: { value: DemoRole; label: string }[] = [
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'RECEPTION', label: 'Reception / Cashier' },
  { value: 'WAITER', label: 'Waiter' },
  { value: 'KITCHEN', label: 'Kitchen Staff' },
  { value: 'DELIVERY', label: 'Delivery Staff' },
];

export function StaffPage() {
  const { state, currentUser, addStaff, updateStaff, toggleStaffActive } = useDemoStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DemoStaff | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [role, setRole] = useState<DemoRole>('WAITER');
  const [departmentId, setDepartmentId] = useState<string>('');
  const [password, setPassword] = useState('demo123');

  const openAdd = () => {
    setEditing(null);
    setName('');
    setEmail('');
    setMobile('');
    setRole('WAITER');
    setDepartmentId('');
    setPassword('demo123');
    setModalOpen(true);
  };

  const openEdit = (s: DemoStaff) => {
    setEditing(s);
    setName(s.name);
    setEmail(s.email);
    setMobile(s.mobile);
    setRole(s.role);
    setDepartmentId(s.departmentId || '');
    setPassword(s.password);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateStaff(editing.id, {
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        role,
        departmentId: role === 'KITCHEN' && departmentId ? departmentId : null,
      });
    } else {
      addStaff({
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        password: password || 'demo123',
        role,
        departmentId: role === 'KITCHEN' && departmentId ? departmentId : null,
        isActive: true,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Demo Staff Management ({state.staff.length} Accounts)
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Add staff members, assign operational roles, and enable or disable demo access.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Add Staff</span>
        </button>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
              <tr>
                <th className="px-6 py-3.5">Staff Member</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Mobile</th>
                <th className="px-6 py-3.5">Demo Password</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.staff.map((member) => {
                const dept = member.departmentId
                  ? state.departments.find((d) => d.id === member.departmentId)?.name
                  : null;
                const isSelf = currentUser?.id === member.id;

                return (
                  <tr key={member.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{member.name}</p>
                      <p className="text-xs text-slate-500">{member.email}</p>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-800">{member.role}</p>
                      {dept && <p className="text-xs text-slate-500">{dept}</p>}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {member.mobile}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-600">
                      {member.password}
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          member.isActive ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {member.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(member)}
                          className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="Edit staff"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => toggleStaffActive(member.id)}
                          className={`rounded border border-slate-200 p-1.5 disabled:opacity-40 ${
                            member.isActive
                              ? 'text-red-700 hover:bg-red-50'
                              : 'text-emerald-700 hover:bg-emerald-50'
                          }`}
                          title={member.isActive ? 'Disable staff' : 'Enable staff'}
                        >
                          {member.isActive ? (
                            <UserX className="h-3.5 w-3.5" />
                          ) : (
                            <UserCheck className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                {editing ? 'Edit Staff Member' : 'Add Demo Staff Member'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Mobile</label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as DemoRole)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    {ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {role === 'KITCHEN' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Kitchen Department
                  </label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="">All Kitchen Counters</option>
                    {state.departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {!editing && (
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Demo Password
                  </label>
                  <input
                    type="text"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  {editing ? 'Save Changes' : 'Add Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
