import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Plus, ShieldCheck, Users2, RefreshCw, Mail } from "lucide-react";

const initialUsers = [
  { name: "Marcus Chen", sku: "INV-0882", role: "Operations Manager", status: "Active", email: "m.chen@kinetic-inv.com" },
  { name: "Sarah Jenkins", sku: "INV-1142", role: "Warehouse Supervisor", status: "Active", email: "s.jenkins@kinetic-inv.com" },
  { name: "Robert Vance", sku: "INV-0921", role: "Logistics Specialist", status: "Inactive", email: "r.vance@kinetic-inv.com" },
  { name: "Elena Rodriguez", sku: "INV-2051", role: "Admin Access", status: "Active", email: "e.rod@kinetic-inv.com" },
];

const initialRoles = [
  { name: "Super Admin", desc: "Full system access, including billing and security.", users: 3 },
  { name: "Warehouse Manager", desc: "Manage inventory, stock levels, and warehouse staff.", users: 12, description: "Manages real-time inventory tracking, warehouse logistics, staff scheduling, and high-level stock reconciliation across all registered zones.", activeUsers: 42, clearance: "Level 3" },
  { name: "Inventory Specialist", desc: "Create and update product listings and SKU data.", users: 45 },
  { name: "Read-Only Viewer", desc: "View reports and data without modification rights.", users: 88 },
];

const PERMISSION_GROUPS = [
  {
    title: "Data Access & Analysis",
    permissions: [
      { key: "READ_ALL", label: "View all global inventory data." },
      { key: "WRITE_INVENTORY", label: "Update stock levels & counts." },
      { key: "EXPORT_CSV", label: "Download table reports." },
      { key: "DELETE_RECORDS", label: "Permanent destructive actions." },
    ],
  },
  {
    title: "Team & Workforce Management",
    permissions: [
      { key: "INVITE_USER", label: "Send email invites to staff." },
      { key: "EDIT_ROLE", label: "Modify permission boundaries." },
      { key: "RESET_PASSWORD", label: "Trigger security credentials." },
    ],
  },
  {
    title: "Enterprise System Config",
    permissions: [
      { key: "VIEW_LOGS", label: "Audit trail visualization." },
      { key: "API_ACCESS", label: "Integration token generation." },
    ],
  },
];

/* ---------- Team Members Table ---------- */
function TeamMembersTable({ onViewDetails }) {
  return (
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
                <td className="px-5 py-3">
                  <span className="font-semibold text-gray-800">{u.name}</span>
                  <br />
                  <span className="text-xs text-gray-400">SKU: {u.sku}</span>
                </td>
                <td className="px-5 py-3 text-gray-600">{u.role}</td>
                <td className="px-5 py-3">
                  <span
                    className={`text-[11px] font-semibold px-2 py-1 rounded ${
                      u.status === "Active" ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-gray-500">{u.email}</td>
                <td className="px-5 py-3">
                  <button onClick={() => onViewDetails(u)} className="text-xs font-semibold text-blue-900 hover:underline">
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-5 py-3 border-t border-gray-200 flex items-center justify-between">
        <p className="text-xs text-gray-500">Showing 1 to 4 of 48 team members</p>
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              className={`w-7 h-7 rounded text-xs font-semibold ${
                n === 1 ? "bg-blue-900 text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Quick Action Cards ---------- */
function QuickActionsPanel({ onOpenRoleManager, onOpenAuditLog }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-2">Security</p>
        <div className="flex items-start gap-3">
          <ShieldCheck className="text-blue-900 shrink-0" size={22} />
          <div>
            <p className="text-sm font-semibold text-gray-800">Audit Log</p>
            <p className="text-xs text-gray-500 mt-1">
              Review the last 24 hours of login attempts and role modifications.
            </p>
            <button onClick={onOpenAuditLog} className="text-xs font-semibold text-blue-900 hover:underline mt-2">
              View Log
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-2">Structure</p>
        <div className="flex items-start gap-3">
          <Users2 className="text-blue-900 shrink-0" size={22} />
          <div>
            <p className="text-sm font-semibold text-gray-800">Role Manager</p>
            <p className="text-xs text-gray-500 mt-1">
              Define custom permission sets for new warehouse zones.
            </p>
            <button onClick={onOpenRoleManager} className="text-xs font-semibold text-blue-900 hover:underline mt-2">
              Edit Roles
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-2">API</p>
        <div className="flex items-start gap-3">
          <RefreshCw className="text-blue-900 shrink-0" size={22} />
          <div>
            <p className="text-sm font-semibold text-gray-800">Team Sync</p>
            <p className="text-xs text-gray-500 mt-1">
              Synchronize directory data with external HR and LDAP systems.
            </p>
            <button className="text-xs font-semibold text-blue-900 hover:underline mt-2">Integrations</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Permissions Overview (legend panel) ---------- */
function PermissionsOverview() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5 w-full lg:w-72 shrink-0">
      <h4 className="text-sm font-semibold text-gray-800 mb-4">Permissions Overview</h4>
      <div className="space-y-5">
        {PERMISSION_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">{group.title}</p>
            <div className="flex flex-wrap gap-1.5">
              {group.permissions.map((p) => (
                <span
                  key={p.key}
                  title={p.label}
                  className="text-[10px] font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded"
                >
                  {p.key}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Role Manager Panel ---------- */
function RoleManagerPanel({ roles, onCreateRole, onEditRole }) {
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedRole, setSelectedRole] = useState("");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Role Manager</h3>
          <p className="text-sm text-gray-500">Define custom permission sets for new warehouse zones.</p>
        </div>
        <button
          onClick={onCreateRole}
          className="flex items-center gap-2 bg-blue-900 text-white text-sm font-semibold px-4 py-2.5 rounded-md hover:bg-blue-800"
        >
          <Plus size={16} />
          Create New Role
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[
          { label: "Total Roles", value: "12", note: "+2 since last month" },
          { label: "Assigned Users", value: "148", note: "98% of workforce" },
          { label: "Pending Access", value: "5", note: "Needs immediate review" },
          { label: "Audit Compliance", value: "A+", note: "Last check: 2h ago" },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-lg border border-gray-200 p-5">
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">{card.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">{card.value}</p>
            <p className="text-xs text-gray-400 mt-1">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden flex-1 min-w-0">
          <div className="px-5 py-4 border-b border-gray-200">
            <h4 className="text-sm font-semibold text-gray-800">System Roles</h4>
          </div>
          <div className="overflow-x-auto">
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
                    <td className="px-5 py-3">
                      <button onClick={() => onEditRole(r)} className="text-xs font-semibold text-blue-900 hover:underline mr-3">
                        Edit
                      </button>
                      <button className="text-xs font-semibold text-red-500 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <PermissionsOverview />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <h4 className="text-sm font-semibold text-gray-800">Assign Role to User</h4>
        <p className="text-xs text-gray-500 mt-1">Quickly bind existing users to specific functional roles.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          <select
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600"
          >
            <option value="">Select User(s)</option>
            <option>Marcus Chen (INV-0082)</option>
            <option>Sarah Jenkins (INV-1142)</option>
          </select>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600"
          >
            <option value="">Assign Role</option>
            {roles.map((r) => (
              <option key={r.name}>{r.name}</option>
            ))}
          </select>
          <button className="bg-blue-900 text-white text-sm font-semibold px-4 py-2.5 rounded-md hover:bg-blue-800">
            Assign
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Create / Edit Role Modal ---------- */
function RoleEditorModal({ role, onClose, onSave }) {
  const isEdit = !!role;
  const [roleName, setRoleName] = useState(role?.name || "");
  const [description, setDescription] = useState(role?.description || role?.desc || "");
  const [permissions, setPermissions] = useState(new Set(role?.permissions || []));

  const togglePermission = (key) => {
    setPermissions((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const selectAll = () => {
    const all = PERMISSION_GROUPS.flatMap((g) => g.permissions.map((p) => p.key));
    setPermissions(new Set(all));
  };
  const clearAll = () => setPermissions(new Set());

  const handleSave = () => {
    onSave?.({ name: roleName, desc: description, permissions: Array.from(permissions) });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl w-full max-w-4xl p-6 relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-gray-400">User Management &gt; {isEdit ? "Edit Role" : "Create Role"}</p>
            <h3 className="text-lg font-bold text-gray-900 mt-1">{isEdit ? "Update Role" : "Create New Role"}</h3>
            <p className="text-sm text-gray-500 mt-1">
              Configure global permissions and operational boundaries for this system role.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800"
            >
              {isEdit ? "Update Role" : "Save Role"}
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
          <div>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wide mb-3">Role Details</p>
            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Role Name</label>
                <input
                  type="text"
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                  Internal Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                    Current Active Users
                  </p>
                  <p className="text-lg font-bold text-gray-800 mt-1">{role?.activeUsers ?? role?.users ?? 0}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                    Security Clearance
                  </p>
                  <p className="text-lg font-bold text-gray-800 mt-1">{role?.clearance || "Level 3"}</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Configure Permissions</p>
              <div className="flex gap-2 text-xs font-semibold">
                <button onClick={selectAll} className="text-blue-900 hover:underline">Select All</button>
                <span className="text-gray-300">|</span>
                <button onClick={clearAll} className="text-gray-500 hover:underline">Clear</button>
              </div>
            </div>

            <div className="space-y-5">
              {PERMISSION_GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">{group.title}</p>
                  <div className="space-y-2">
                    {group.permissions.map((perm) => (
                      <label
                        key={perm.key}
                        className="flex items-start gap-3 p-2.5 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50"
                      >
                        <input
                          type="checkbox"
                          checked={permissions.has(perm.key)}
                          onChange={() => togglePermission(perm.key)}
                          className="mt-0.5"
                        />
                        <div>
                          <p className="text-xs font-semibold text-gray-800">{perm.key}</p>
                          <p className="text-xs text-gray-400">{perm.label}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- User Detail Modal ---------- */
function UserDetailModal({ user, onClose }) {
  if (!user) return null;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gray-200" />
          <div>
            <h3 className="text-lg font-bold text-gray-900">{user.name}</h3>
            <p className="text-xs text-gray-400">SKU: {user.sku}</p>
          </div>
        </div>
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between text-sm border-b border-gray-100 pb-2">
            <span className="text-gray-500 flex items-center gap-2">
              <ShieldCheck size={14} /> Role
            </span>
            <span className="font-semibold text-gray-800">{user.role}</span>
          </div>
          <div className="flex items-center justify-between text-sm border-b border-gray-100 pb-2">
            <span className="text-gray-500 flex items-center gap-2">
              <Mail size={14} /> Email
            </span>
            <span className="font-semibold text-gray-800">{user.email}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Status</span>
            <span
              className={`text-[11px] font-semibold px-2 py-1 rounded ${
                user.status === "Active" ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-500"
              }`}
            >
              {user.status}
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-full mt-6 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800"
        >
          Close
        </button>
      </div>
    </div>
  );
}

/* ---------- Main Page ---------- */
export default function UserManagement() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("members");
  const [roles] = useState(initialRoles);
  const [selectedUser, setSelectedUser] = useState(null);
  const [roleModal, setRoleModal] = useState(null); // null | "create" | roleObject

  return (
    <>
      <div>
        <h2 className="text-xl font-bold text-gray-900">User Management</h2>
        <p className="text-sm text-gray-500">Manage team members, roles, and access permissions.</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveTab("members")}
          className={`px-4 py-2 rounded-md text-sm font-semibold ${
            activeTab === "members" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"
          }`}
        >
          Team Members
        </button>
        <button
          onClick={() => setActiveTab("roles")}
          className={`px-4 py-2 rounded-md text-sm font-semibold ${
            activeTab === "roles" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"
          }`}
        >
          Role Manager
        </button>
      </div>

      {activeTab === "members" && (
        <div className="space-y-6">
          <TeamMembersTable onViewDetails={setSelectedUser} />
          <QuickActionsPanel
            onOpenRoleManager={() => setActiveTab("roles")}
            onOpenAuditLog={() => navigate("/reports?tab=audit")}
          />
        </div>
      )}

      {activeTab === "roles" && (
        <RoleManagerPanel roles={roles} onCreateRole={() => setRoleModal("create")} onEditRole={(role) => setRoleModal(role)} />
      )}

      {selectedUser && <UserDetailModal user={selectedUser} onClose={() => setSelectedUser(null)} />}

      {roleModal && (
        <RoleEditorModal
          role={roleModal === "create" ? null : roleModal}
          onClose={() => setRoleModal(null)}
          onSave={(data) => console.log("Saved role:", data)}
        />
      )}
    </>
  );
}