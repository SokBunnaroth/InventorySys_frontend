import React, { useState } from "react";
import { X, Plus, ShieldCheck, Users2, RefreshCw } from "lucide-react";

const initialUsers = [
  { name: "Marcus Chen", sku: "INV-0882", role: "Operations Manager", status: "Active", email: "m.chen@kinetic-inv.com" },
  { name: "Sarah Jenkins", sku: "INV-1142", role: "Warehouse Supervisor", status: "Active", email: "s.jenkins@kinetic-inv.com" },
  { name: "Robert Vance", sku: "INV-0921", role: "Logistics Specialist", status: "Inactive", email: "r.vance@kinetic-inv.com" },
];

const initialRoles = [
  { name: "Super Admin", desc: "Full system access, including billing and security.", users: 3 },
  { name: "Warehouse Manager", desc: "Manage inventory, stock levels, and warehouse staff.", users: 12 },
  { name: "Inventory Specialist", desc: "Create and update product listings and SKU data.", users: 45 },
];

function CreateRoleModal({ role, onClose, onSave }) {
  const isEdit = !!role;
  const [roleName, setRoleName] = useState(role?.name || "");
  const [description, setDescription] = useState(role?.desc || "");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        <h3 className="text-lg font-bold text-gray-900">{isEdit ? "Edit Role" : "Create New Role"}</h3>
        <p className="text-sm text-gray-500 mt-1">Define access permissions for warehouse staff.</p>
        <div className="mt-5 space-y-4">
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Role Name</label>
            <input type="text" value={roleName} onChange={(e) => setRoleName(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5" />
          </div>
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 resize-none" />
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Permissions</p>
            {["Read Inventory", "Write Inventory", "Manage Users", "Export Reports"].map((p) => (
              <label key={p} className="flex items-center gap-2 text-sm text-gray-600">
                <input type="checkbox" />{p}
              </label>
            ))}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-5 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={() => { onSave({ name: roleName, desc: description }); onClose(); }} className="px-5 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800">
            {isEdit ? "Update Role" : "Save Role"}
          </button>
        </div>
      </div>
    </div>
  );
}

function UserDetailModal({ user, onClose }) {
  if (!user) return null;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        <h3 className="text-lg font-bold text-gray-900">{user.name}</h3>
        <p className="text-xs text-gray-400 mt-1">{user.sku}</p>
        <div className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between border-b border-gray-100 pb-2"><span className="text-gray-500">Role</span><span className="font-semibold">{user.role}</span></div>
          <div className="flex justify-between border-b border-gray-100 pb-2"><span className="text-gray-500">Email</span><span className="font-semibold">{user.email}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Status</span><span className={`text-[11px] font-semibold px-2 py-1 rounded ${user.status === "Active" ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-500"}`}>{user.status}</span></div>
        </div>
        <button onClick={onClose} className="w-full mt-6 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800">Close</button>
      </div>
    </div>
  );
}

export default function UserManagement() {
  const [activeTab, setActiveTab] = useState("members");
  const [selectedUser, setSelectedUser] = useState(null);
  const [roleModal, setRoleModal] = useState(null);
  const [roles] = useState(initialRoles);

  return (
    <>
      <div>
        <h2 className="text-xl font-bold text-gray-900">User Management</h2>
        <p className="text-sm text-gray-500">Manage team members, roles, and access permissions.</p>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => setActiveTab("members")} className={`px-4 py-2 rounded-md text-sm font-semibold ${activeTab === "members" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Team Members</button>
        <button onClick={() => setActiveTab("roles")} className={`px-4 py-2 rounded-md text-sm font-semibold ${activeTab === "roles" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Role Manager</button>
      </div>

      {activeTab === "members" && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead>
                  <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
                    <th className="text-left font-semibold px-5 py-3">User</th>
                    <th className="text-left font-semibold px-5 py-3">Role</th>
                    <th className="text-left font-semibold px-5 py-3">Status</th>
                    <th className="text-left font-semibold px-5 py-3">Email</th>
                    <th className="text-left font-semibold px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {initialUsers.map((u) => (
                    <tr key={u.sku} className="border-b border-gray-100 last:border-0">
                      <td className="px-5 py-3"><span className="font-semibold text-gray-800">{u.name}</span><br /><span className="text-xs text-gray-400">SKU: {u.sku}</span></td>
                      <td className="px-5 py-3 text-gray-600">{u.role}</td>
                      <td className="px-5 py-3"><span className={`text-[11px] font-semibold px-2 py-1 rounded ${u.status === "Active" ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-500"}`}>{u.status}</span></td>
                      <td className="px-5 py-3 text-gray-500">{u.email}</td>
                      <td className="px-5 py-3"><button onClick={() => setSelectedUser(u)} className="text-xs font-semibold text-blue-900 hover:underline">View Details</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white rounded-lg border border-gray-200 p-5">
              <ShieldCheck className="text-blue-900 mb-2" size={22} />
              <p className="text-sm font-semibold text-gray-800">Audit Log</p>
              <p className="text-xs text-gray-500 mt-1">Review the last 24 hours of login attempts.</p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-5">
              <Users2 className="text-blue-900 mb-2" size={22} />
              <p className="text-sm font-semibold text-gray-800">Role Manager</p>
              <p className="text-xs text-gray-500 mt-1">Define custom permission sets.</p>
              <button onClick={() => setActiveTab("roles")} className="text-xs font-semibold text-blue-900 hover:underline mt-2">Edit Roles</button>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-5">
              <RefreshCw className="text-blue-900 mb-2" size={22} />
              <p className="text-sm font-semibold text-gray-800">Team Sync</p>
              <p className="text-xs text-gray-500 mt-1">Synchronize with external HR systems.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "roles" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="text-lg font-bold text-gray-900">Role Manager</h3>
            <button onClick={() => setRoleModal("create")} className="flex items-center gap-2 bg-blue-900 text-white text-sm font-semibold px-4 py-2.5 rounded-md hover:bg-blue-800">
              <Plus size={16} />Create New Role
            </button>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
                  <th className="text-left font-semibold px-5 py-3">Role Name</th>
                  <th className="text-left font-semibold px-5 py-3">Description</th>
                  <th className="text-left font-semibold px-5 py-3">Users</th>
                  <th className="text-left font-semibold px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((r) => (
                  <tr key={r.name} className="border-b border-gray-100 last:border-0">
                    <td className="px-5 py-3 font-semibold text-gray-800 whitespace-nowrap">{r.name}</td>
                    <td className="px-5 py-3 text-gray-500">{r.desc}</td>
                    <td className="px-5 py-3 text-gray-700 font-semibold">{r.users}</td>
                    <td className="px-5 py-3"><button onClick={() => setRoleModal(r)} className="text-xs font-semibold text-blue-900 hover:underline">Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedUser && <UserDetailModal user={selectedUser} onClose={() => setSelectedUser(null)} />}
      {roleModal && <CreateRoleModal role={roleModal === "create" ? null : roleModal} onClose={() => setRoleModal(null)} onSave={(d) => console.log("Saved role:", d)} />}
    </>
  );
}