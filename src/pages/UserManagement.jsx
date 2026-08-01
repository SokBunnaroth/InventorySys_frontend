import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ShieldCheck, Users2, Mail, Search, Pencil, Trash2 } from "lucide-react";
import { PageHeader, Card, Badge, Button, TabGroup, DataTable, Modal, FormField, inputClass } from "../components/ui";

const initialUsers = [
  { name: "Marcus Chen", username: "mchen", employeeId: "EMP-0882", role: "Operations Manager", status: "Active", email: "m.chen@kinetic-inv.com" },
  { name: "Sarah Jenkins", username: "sjenkins", employeeId: "EMP-1142", role: "Warehouse Supervisor", status: "Active", email: "s.jenkins@kinetic-inv.com" },
  { name: "Robert Vance", username: "rvance", employeeId: "EMP-0921", role: "Logistics Specialist", status: "Inactive", email: "r.vance@kinetic-inv.com" },
  { name: "Elena Rodriguez", username: "erodriguez", employeeId: "EMP-2051", role: "Admin Access", status: "Active", email: "e.rod@kinetic-inv.com" },
];

const initialRoles = [
  { name: "Super Admin", desc: "Full system access, including billing and security.", users: 3 },
  { name: "Warehouse Manager", desc: "Manage inventory, stock levels, and warehouse staff.", users: 12, description: "Manages real-time inventory tracking, warehouse logistics, staff scheduling, and stock reconciliation.", activeUsers: 42, clearance: "Level 3" },
  { name: "Inventory Specialist", desc: "Create and update product listings and SKU data.", users: 45 },
  { name: "Read-Only Viewer", desc: "View reports and data without modification rights.", users: 88 },
];

const PERMISSION_GROUPS = [
  {
    title: "Data Access & Analysis",
    permissions: [
      { key: "view_inventory", label: "View all global inventory data." },
      { key: "update_stock", label: "Update stock levels & counts." },
      { key: "export_report", label: "Download table reports." },
      { key: "delete_record", label: "Permanent destructive actions." },
    ],
  },
  {
    title: "Team & Workforce Management",
    permissions: [
      { key: "create_user", label: "Create new user accounts." },
      { key: "edit_role", label: "Modify permission boundaries." },
      { key: "reset_password", label: "Trigger security credentials." },
    ],
  },
  {
    title: "Enterprise System Config",
    permissions: [
      { key: "view_logs", label: "Audit trail visualization." },
      { key: "api_access", label: "Integration token generation." },
    ],
  },
];

/* ============================================================
   TEAM MEMBERS TAB — getAllUser / filterUser / getUserById
   ============================================================ */
function UserDetailModal({ user, onClose }) {
  if (!user) return null;
  return (
    <Modal title={user.name} subtitle={`Username: ${user.username}`} onClose={onClose} footer={<Button onClick={onClose} className="w-full">Close</Button>}>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-12 h-12 rounded-full bg-gray-200" />
        <div>
          <p className="text-sm font-semibold text-gray-800">{user.employeeId}</p>
          <Badge tone={user.status === "Active" ? "success" : "neutral"}>{user.status}</Badge>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm border-b border-gray-100 pb-2">
          <span className="text-gray-500 flex items-center gap-2"><ShieldCheck size={14} /> Role</span>
          <span className="font-semibold text-gray-800">{user.role}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500 flex items-center gap-2"><Mail size={14} /> Email</span>
          <span className="font-semibold text-gray-800">{user.email}</span>
        </div>
      </div>
    </Modal>
  );
}

function AddUserModal({ roles, onClose, onSave }) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");

  const handleSave = () => {
    if (!name.trim() || !username.trim()) return;
    onSave({
      name, username, email, role,
      employeeId: `EMP-${Math.floor(Math.random() * 9000 + 1000)}`,
      status: "Active",
    });
    onClose();
  };

  return (
    <Modal
      title="Create New User"
      subtitle="Allow administrators to create new user accounts with login credentials and assigned roles."
      onClose={onClose}
      footer={<>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave}>Create User</Button>
      </>}
    >
      <div className="space-y-4">
        <FormField label="Full Name">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Username">
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Email Address">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Assigned Role">
          <select value={role} onChange={(e) => setRole(e.target.value)} className={`${inputClass} text-gray-600`}>
            <option value="">Select Role</option>
            {roles.map((r) => <option key={r.name}>{r.name}</option>)}
          </select>
        </FormField>
      </div>
    </Modal>
  );
}

function TeamMembersTab({ users, setUsers, roles, onOpenRoleManager, onOpenAuditLog }) {
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showAddUser, setShowAddUser] = useState(false);

  const filtered = users.filter(
    (u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.username.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: "name", label: "User", render: (u) => <span><span className="font-semibold text-gray-800">{u.name}</span><br /><span className="text-xs text-gray-400">@{u.username}</span></span> },
    { key: "role", label: "Role" },
    { key: "status", label: "Status", render: (u) => <Badge tone={u.status === "Active" ? "success" : "neutral"}>{u.status}</Badge> },
    { key: "email", label: "Email" },
    { key: "actions", label: "Actions", render: (u) => <button onClick={() => setSelectedUser(u)} className="text-xs font-semibold text-blue-900 hover:underline">View Details</button> },
  ];

  return (
    <div className="space-y-6">
      <div className="relative w-full sm:w-72">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or username..."
          className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5"
        />
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="username"
        emptyText="No users found."
        footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {users.length} team members</p>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Card>
          <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-2">Security</p>
          <div className="flex items-start gap-3">
            <ShieldCheck className="text-blue-900 shrink-0" size={22} />
            <div>
              <p className="text-sm font-semibold text-gray-800">Audit Log</p>
              <p className="text-xs text-gray-500 mt-1">Review recent login attempts and role modifications.</p>
              <button onClick={onOpenAuditLog} className="text-xs font-semibold text-blue-900 hover:underline mt-2">View Log</button>
            </div>
          </div>
        </Card>
        <Card>
          <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-2">Structure</p>
          <div className="flex items-start gap-3">
            <Users2 className="text-blue-900 shrink-0" size={22} />
            <div>
              <p className="text-sm font-semibold text-gray-800">Role Manager</p>
              <p className="text-xs text-gray-500 mt-1">Define permission sets and assign roles to users.</p>
              <button onClick={onOpenRoleManager} className="text-xs font-semibold text-blue-900 hover:underline mt-2">Manage Roles</button>
            </div>
          </div>
        </Card>
      </div>

      {selectedUser && <UserDetailModal user={selectedUser} onClose={() => setSelectedUser(null)} />}
      {showAddUser && (
        <AddUserModal roles={roles} onClose={() => setShowAddUser(false)} onSave={(u) => setUsers((prev) => [...prev, u])} />
      )}
    </div>
  );
}

/* ============================================================
   ROLE MANAGER TAB — createRole / updateRole / deleteRole /
   assignRoleToUser / viewAllPermission
   ============================================================ */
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

  const selectAll = () => setPermissions(new Set(PERMISSION_GROUPS.flatMap((g) => g.permissions.map((p) => p.key))));
  const clearAll = () => setPermissions(new Set());

  const handleSave = () => {
    onSave({ name: roleName, desc: description, permissions: Array.from(permissions) });
    onClose();
  };

  return (
    <Modal
      title={isEdit ? "Update Role" : "Create New Role"}
      subtitle="Configure permissions and operational boundaries for this system role."
      onClose={onClose}
      maxWidth="max-w-3xl"
      footer={<>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave}>{isEdit ? "Update Role" : "Save Role"}</Button>
      </>}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <FormField label="Role Name">
            <input type="text" value={roleName} onChange={(e) => setRoleName(e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Description">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className={`${inputClass} resize-none`} />
          </FormField>
          {isEdit && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Active Users</p>
                <p className="text-lg font-bold text-gray-800 mt-1">{role?.activeUsers ?? role?.users ?? 0}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Clearance</p>
                <p className="text-lg font-bold text-gray-800 mt-1">{role?.clearance || "Level 3"}</p>
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Permissions</p>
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
                    <label key={perm.key} className="flex items-start gap-3 p-2.5 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50">
                      <input type="checkbox" checked={permissions.has(perm.key)} onChange={() => togglePermission(perm.key)} className="mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-gray-800">{perm.key}()</p>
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
    </Modal>
  );
}

function AssignRolePanel({ users, roles, onAssign }) {
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedRole, setSelectedRole] = useState("");

  const handleAssign = () => {
    if (!selectedUser || !selectedRole) return;
    onAssign(selectedUser, selectedRole);
    setSelectedUser("");
    setSelectedRole("");
  };

  return (
    <Card>
      <h4 className="text-sm font-semibold text-gray-800">Assign Role to User</h4>
      <p className="text-xs text-gray-500 mt-1">Link a role to one or more users.</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
        <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)} className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
          <option value="">Select User</option>
          {users.map((u) => <option key={u.username} value={u.username}>{u.name}</option>)}
        </select>
        <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)} className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
          <option value="">Select Role</option>
          {roles.map((r) => <option key={r.name}>{r.name}</option>)}
        </select>
        <Button onClick={handleAssign}>Assign</Button>
      </div>
    </Card>
  );
}

function RoleManagerTab({ roles, setRoles, users, setUsers }) {
  const [roleModal, setRoleModal] = useState(null); // null | "create" | roleObject

  const columns = [
    { key: "name", label: "Role Name", render: (r) => <span className="font-semibold text-gray-800 whitespace-nowrap">{r.name}</span> },
    { key: "desc", label: "Description" },
    { key: "users", label: "Users" },
    {
      key: "actions", label: "Actions",
      render: (r) => (
        // <div className="flex items-center gap-3">
        //   <button onClick={() => setRoleModal(r)} className="text-xs font-semibold text-blue-900 hover:underline"title>Edit</button>
        //   <button onClick={() => setRoles((prev) => prev.filter((x) => x.name !== r.name))} className="text-xs font-semibold text-red-500 hover:underline">Delete</button>
        // </div>
          <div className="flex items-center gap-3">
          <button onClick={() => setRoleModal(r)} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
          <button onClick={() => setRoles((prev) => prev.filter((x) => x.name !== r.name))} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  const handleSaveRole = (data) => {
    setRoles((prev) => {
      const exists = prev.some((r) => r.name === roleModal?.name && roleModal !== "create");
      return exists ? prev.map((r) => (r.name === roleModal.name ? { ...r, ...data } : r)) : [...prev, { users: 0, ...data }];
    });
  };

  const handleAssignRole = (username, roleName) => {
    setUsers((prev) => prev.map((u) => (u.username === username ? { ...u, role: roleName } : u)));
  };

  const statCards = [
    { label: "Total Roles", value: roles.length },
    { label: "Assigned Users", value: users.length },
    { label: "Pending Access", value: 0 },
    { label: "Audit Compliance", value: "A+" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Role Manager</h3>
          <p className="text-sm text-gray-500">Create, update, and assign role-based access permissions.</p>
        </div>
        <Button icon={Plus} onClick={() => setRoleModal("create")}>Create New Role</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((c) => (
          <Card key={c.label}>
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">{c.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">{c.value}</p>
          </Card>
        ))}
      </div>

      <DataTable columns={columns} rows={roles} rowKey="name" emptyText="No roles found." />

      <AssignRolePanel users={users} roles={roles} onAssign={handleAssignRole} />

      {roleModal && (
        <RoleEditorModal role={roleModal === "create" ? null : roleModal} onClose={() => setRoleModal(null)} onSave={handleSaveRole} />
      )}
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function UserManagement() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("members");
  const [users, setUsers] = useState(initialUsers);
  const [roles, setRoles] = useState(initialRoles);

  const tabs = [
    { key: "members", label: "Team Members" },
    { key: "roles", label: "Role Manager" },
  ];

  return (
    <>
      <PageHeader title="User Management" subtitle="Manage team members, roles, and access permissions." />

      <TabGroup tabs={tabs} active={activeTab} onChange={setActiveTab} />

      {activeTab === "members" && (
        <TeamMembersTab
          users={users}
          setUsers={setUsers}
          roles={roles}
          onOpenRoleManager={() => setActiveTab("roles")}
          onOpenAuditLog={() => navigate("/reports?tab=audit")}
        />
      )}

      {activeTab === "roles" && (
        <RoleManagerTab roles={roles} setRoles={setRoles} users={users} setUsers={setUsers} />
      )}
    </>
  );
}