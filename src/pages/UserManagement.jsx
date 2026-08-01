import React, { useState } from "react";
import { Plus, Search, Pencil, Trash2, AlertTriangle, ShieldCheck, Mail } from "lucide-react";
import { PageHeader, Card, Badge, Button, TabGroup, DataTable, Modal, FormField, ResultModal, inputClass, disabledInputClass } from "../components/ui";

const initialUsers = [
  { username: "m.chen", name: "Marcus Chen", email: "m.chen@kinetic-inv.com", role: "Operations Manager", status: "Active" },
  { username: "s.jenkins", name: "Sarah Jenkins", email: "s.jenkins@kinetic-inv.com", role: "Warehouse Supervisor", status: "Active" },
  { username: "r.vance", name: "Robert Vance", email: "r.vance@kinetic-inv.com", role: "Logistics Specialist", status: "Inactive" },
  { username: "e.rod", name: "Elena Rodriguez", email: "e.rod@kinetic-inv.com", role: "Admin Access", status: "Active" },
];

const initialRoles = [
  { name: "Super Admin", description: "Full system access, including billing and security.", status: "Active", users: 3 },
  { name: "Warehouse Manager", description: "Manage inventory, stock levels, and warehouse staff.", status: "Active", users: 12 },
  { name: "Inventory Specialist", description: "Create and update product listings and SKU data.", status: "Active", users: 45 },
  { name: "Read-Only Viewer", description: "View reports and data without modification rights.", status: "Inactive", users: 88 },
];

const initialPermissions = [
  { name: "CREATE_USER_ACCOUNT", module: "Authentication", functionCall: "createUser()", access: "Admin Only", description: "Allows admin to spawn new credentials and assign initial roles." },
  { name: "USER_LOGIN_GATE", module: "Authentication", functionCall: "login()", access: "Public", description: "Standard endpoint for identity verification and session creation." },
  { name: "VIEW_SYSTEM_PERMISSIONS", module: "RBAC", functionCall: "viewAllPermission()", access: "Admin Only", description: "Access to the current view; governs visibility of the system's entire API capability list." },
  { name: "UPDATE_USER_ROLE", module: "RBAC", functionCall: "assignRoleToUser()", access: "Admin Only", description: "Critical bridge function for mapping identity to capability sets." },
  { name: "GET_ALL_USERS", module: "Account States", functionCall: "getAllUser()", access: "Staff Required", description: "Display all registered users in the system." },
  { name: "FILTER_USER", module: "Account States", functionCall: "filterUser()", access: "Staff Required", description: "Search and retrieve user information by username or full name." },
];

const ACCESS_TONE = { "Admin Only": "danger", "Staff Required": "warning", Public: "success" };

/* ---------- Module tabs ---------- */
function UserManagementTabs({ active, onChange }) {
  const tabs = [
    { key: "members", label: "Team Members" },
    { key: "roles", label: "Role Manager" },
    { key: "permissions", label: "View All Permissions" },
  ];
  return <TabGroup tabs={tabs} active={active} onChange={onChange} />;
}

/* ---------- Reusable 3-field filter bar (search + 2 selects) ---------- */
function FilterBar({ search, setSearch, searchPlaceholder, filters }) {
  return (
    <Card>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={searchPlaceholder} className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
        </div>
        {filters.map((f) => (
          <select key={f.label} value={f.value} onChange={(e) => f.onChange(e.target.value)} className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
            <option value="">{f.label}</option>
            {f.options.map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
      </div>
    </Card>
  );
}

function DeleteConfirmModal({ title, name, onClose, onConfirm }) {
  return (
    <Modal
      title="Confirm Deletion"
      onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant="danger" icon={Trash2} onClick={() => { onConfirm(); onClose(); }}>{title}</Button></>}
    >
      <div className="text-center">
        <div className="w-14 h-14 rounded-full bg-red-100 mx-auto flex items-center justify-center mb-4"><AlertTriangle className="text-red-500" size={26} /></div>
        <p className="text-sm text-gray-500">Are you sure you want to delete <span className="font-semibold text-gray-800">{name}</span>? This action cannot be undone.</p>
      </div>
    </Modal>
  );
}

/* ============================================================
   TEAM MEMBERS TAB — createUser / getAllUser / filterUser
   ============================================================ */
function UserModal({ user, roles, onClose, onSave }) {
  const isEdit = !!user;
  const [name, setName] = useState(user?.name || "");
  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(user?.role || "");
  const [status, setStatus] = useState(user?.status || "Active");
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = () => {
    if (!name.trim() || !username.trim() || !role) { setModalStatus("error"); return; }
    onSave({ ...user, name, username, email, role, status });
    setModalStatus("success");
  };

  const handleCloseResult = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) onClose();
  };

  return (
    <>
      <Modal
        title={isEdit ? "Edit User" : "Create User Account"}
        subtitle={isEdit ? `Username: ${user.username}` : "Allow administrators to create new user accounts with login credentials and assigned roles."}
        onClose={onClose}
        footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSave}>{isEdit ? "Save Changes" : "Create User"}</Button></>}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Full Name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} /></FormField>
            <FormField label="Username">
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} disabled={isEdit} className={isEdit ? disabledInputClass : inputClass} />
            </FormField>
          </div>
          <FormField label="Email Address"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></FormField>
          {!isEdit && (
            <FormField label="Password"><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Set initial login credentials" className={inputClass} /></FormField>
          )}
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Assigned Role">
              <select value={role} onChange={(e) => setRole(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option value="">Select Role</option>
                {roles.map((r) => <option key={r.name}>{r.name}</option>)}
              </select>
            </FormField>
            <FormField label="Status">
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option>Active</option><option>Inactive</option>
              </select>
            </FormField>
          </div>
        </div>
      </Modal>
      <ResultModal status={modalStatus} title="User Saved" successMessage={isEdit ? "The user has been updated." : "The new user account has been created."} errorMessage="Please fill in name, username, and role before saving." onClose={handleCloseResult} />
    </>
  );
}

function UserDetailModal({ user, onClose }) {
  return (
    <Modal title={user.name} subtitle={`@${user.username}`} onClose={onClose} footer={<Button className="w-full" onClick={onClose}>Close</Button>}>
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm border-b border-gray-100 pb-2"><span className="text-gray-500 flex items-center gap-2"><ShieldCheck size={14} /> Role</span><span className="font-semibold text-gray-800">{user.role}</span></div>
        <div className="flex items-center justify-between text-sm border-b border-gray-100 pb-2"><span className="text-gray-500 flex items-center gap-2"><Mail size={14} /> Email</span><span className="font-semibold text-gray-800">{user.email}</span></div>
        <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Status</span><Badge tone={user.status === "Active" ? "success" : "neutral"}>{user.status}</Badge></div>
      </div>
    </Modal>
  );
}

function MembersTab() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [userModal, setUserModal] = useState(null);
  const [detailUser, setDetailUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);

  const filtered = users.filter((u) =>
    (u.name.toLowerCase().includes(search.toLowerCase()) || u.username.toLowerCase().includes(search.toLowerCase())) &&
    (!role || u.role === role) && (!status || u.status === status)
  );

  const handleSave = (data) => {
    setUsers((prev) => {
      const exists = prev.some((u) => u.username === userModal?.username && userModal !== "create");
      return exists ? prev.map((u) => (u.username === userModal.username ? data : u)) : [data, ...prev];
    });
  };

  const columns = [
    { key: "name", label: "User", render: (u) => <div><p className="font-semibold text-gray-800">{u.name}</p><p className="text-xs text-gray-400">@{u.username}</p></div> },
    { key: "role", label: "Role" },
    { key: "email", label: "Email" },
    { key: "status", label: "Status", render: (u) => <Badge tone={u.status === "Active" ? "success" : "neutral"}>{u.status}</Badge> },
    {
      key: "actions", label: "Actions",
      render: (u) => (
        <div className="flex items-center gap-3">
          <button onClick={() => setDetailUser(u)} className="text-xs font-semibold text-blue-900 hover:underline">View</button>
          <button onClick={() => setUserModal(u)} className="text-blue-900 hover:text-blue-700"><Pencil size={15} /></button>
          <button onClick={() => setDeleteUser(u)} className="text-red-500 hover:text-red-600"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h3 className="text-lg font-bold text-gray-900">Team Members</h3><p className="text-sm text-gray-500">Manage user accounts and assigned roles.</p></div>
        <Button icon={Plus} onClick={() => setUserModal("create")}>Add User</Button>
      </div>

      <FilterBar
        search={search} setSearch={setSearch} searchPlaceholder="Search by name or username..."
        filters={[
          { label: "All Roles", value: role, onChange: setRole, options: initialRoles.map((r) => r.name) },
          { label: "All Statuses", value: status, onChange: setStatus, options: ["Active", "Inactive"] },
        ]}
      />

      <DataTable columns={columns} rows={filtered} rowKey="username" emptyText="No users match your filters." footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {users.length} users</p>} />

      {userModal && <UserModal user={userModal === "create" ? null : userModal} roles={initialRoles} onClose={() => setUserModal(null)} onSave={handleSave} />}
      {detailUser && <UserDetailModal user={detailUser} onClose={() => setDetailUser(null)} />}
      {deleteUser && <DeleteConfirmModal title="Delete User" name={deleteUser.name} onClose={() => setDeleteUser(null)} onConfirm={() => setUsers((prev) => prev.filter((u) => u.username !== deleteUser.username))} />}
    </div>
  );
}

/* ============================================================
   ROLE MANAGER TAB — createRole / updateRole / deleteRole
   ============================================================ */
const PERMISSION_GROUPS = [
  { title: "Data Access & Analysis", permissions: ["READ_ALL", "WRITE_INVENTORY", "EXPORT_CSV", "DELETE_RECORDS"] },
  { title: "Team & Workforce Management", permissions: ["INVITE_USER", "EDIT_ROLE", "RESET_PASSWORD"] },
  { title: "Enterprise System Config", permissions: ["VIEW_LOGS", "API_ACCESS"] },
];

function RoleModal({ role, onClose, onSave }) {
  const isEdit = !!role;
  const [name, setName] = useState(role?.name || "");
  const [description, setDescription] = useState(role?.description || "");
  const [status, setStatus] = useState(role?.status || "Active");
  const [permissions, setPermissions] = useState(new Set(role?.permissions || []));
  const [modalStatus, setModalStatus] = useState(null);

  const toggle = (key) => setPermissions((prev) => { const next = new Set(prev); next.has(key) ? next.delete(key) : next.add(key); return next; });

  const handleSave = () => {
    if (!name.trim()) { setModalStatus("error"); return; }
    onSave({ ...role, name, description, status, permissions: Array.from(permissions) });
    setModalStatus("success");
  };

  const handleCloseResult = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) onClose();
  };

  return (
    <>
      <Modal
        title={isEdit ? "Edit Role" : "Create New Role"}
        subtitle="Define access permissions for this role."
        maxWidth="max-w-2xl"
        onClose={onClose}
        footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSave}>{isEdit ? "Save Changes" : "Save Role"}</Button></>}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Role Name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} /></FormField>
            <FormField label="Status">
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option>Active</option><option>Inactive</option>
              </select>
            </FormField>
          </div>
          <FormField label="Description"><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={`${inputClass} resize-none`} /></FormField>

          <div>
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase mb-2">Permissions</p>
            <div className="space-y-3">
              {PERMISSION_GROUPS.map((g) => (
                <div key={g.title}>
                  <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1.5">{g.title}</p>
                  <div className="flex flex-wrap gap-2">
                    {g.permissions.map((p) => (
                      <label key={p} className="flex items-center gap-1.5 text-xs border border-gray-200 rounded-md px-2.5 py-1.5 cursor-pointer hover:bg-gray-50">
                        <input type="checkbox" checked={permissions.has(p)} onChange={() => toggle(p)} />
                        {p}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
      <ResultModal status={modalStatus} title="Role Saved" successMessage={isEdit ? "The role has been updated." : "The new role has been created."} errorMessage="Please enter a role name before saving." onClose={handleCloseResult} />
    </>
  );
}

function RolesTab() {
  const [roles, setRoles] = useState(initialRoles);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [roleModal, setRoleModal] = useState(null);
  const [deleteRole, setDeleteRole] = useState(null);

  const filtered = roles.filter((r) => r.name.toLowerCase().includes(search.toLowerCase()) && (!status || r.status === status));

  const handleSave = (data) => {
    setRoles((prev) => {
      const exists = prev.some((r) => r.name === roleModal?.name && roleModal !== "create");
      return exists ? prev.map((r) => (r.name === roleModal.name ? { ...r, ...data } : r)) : [{ users: 0, ...data }, ...prev];
    });
  };

  const columns = [
    { key: "name", label: "Role Name", render: (r) => <span className="font-semibold text-gray-800">{r.name}</span> },
    { key: "description", label: "Description", render: (r) => <span className="text-gray-500">{r.description}</span> },
    { key: "users", label: "Users" },
    { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "Active" ? "success" : "neutral"}>{r.status}</Badge> },
    {
      key: "actions", label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-3">
          <button onClick={() => setRoleModal(r)} className="text-blue-900 hover:text-blue-700"><Pencil size={15} /></button>
          <button onClick={() => setDeleteRole(r)} className="text-red-500 hover:text-red-600"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h3 className="text-lg font-bold text-gray-900">Role Manager</h3><p className="text-sm text-gray-500">Define custom permission sets and manage system roles.</p></div>
        <Button icon={Plus} onClick={() => setRoleModal("create")}>Create Role</Button>
      </div>

      <FilterBar
        search={search} setSearch={setSearch} searchPlaceholder="Search by role name..."
        filters={[{ label: "All Statuses", value: status, onChange: setStatus, options: ["Active", "Inactive"] }]}
      />

      <DataTable columns={columns} rows={filtered} rowKey="name" emptyText="No roles match your filters." />

      {roleModal && <RoleModal role={roleModal === "create" ? null : roleModal} onClose={() => setRoleModal(null)} onSave={handleSave} />}
      {deleteRole && <DeleteConfirmModal title="Delete Role" name={deleteRole.name} onClose={() => setDeleteRole(null)} onConfirm={() => setRoles((prev) => prev.filter((r) => r.name !== deleteRole.name))} />}
    </div>
  );
}

/* ============================================================
   VIEW ALL PERMISSIONS TAB — viewAllPermission()
   ============================================================ */
function PermissionModal({ permission, onClose, onSave }) {
  const isEdit = !!permission;
  const [name, setName] = useState(permission?.name || "");
  const [module, setModule] = useState(permission?.module || "");
  const [functionCall, setFunctionCall] = useState(permission?.functionCall || "");
  const [description, setDescription] = useState(permission?.description || "");
  const [access, setAccess] = useState(permission?.access || "Admin Only");
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = () => {
    if (!name.trim()) { setModalStatus("error"); return; }
    onSave({ ...permission, name, module, functionCall, description, access });
    setModalStatus("success");
  };

  const handleCloseResult = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) onClose();
  };

  return (
    <>
      <Modal
        title={isEdit ? "Edit System Permission" : "Add Permission"}
        subtitle="Modify access control parameters for atomic system functions."
        onClose={onClose}
        footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSave}>Save Changes</Button></>}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Permission Name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} /></FormField>
            <FormField label="Module Scope">
              <select value={module} onChange={(e) => setModule(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option value="">Select Module</option>
                <option>Authentication</option><option>RBAC</option><option>Account States</option><option>Inventory</option>
              </select>
            </FormField>
          </div>
          <FormField label="Function Call">
            <input type="text" value={functionCall} onChange={(e) => setFunctionCall(e.target.value)} placeholder="e.g. createUser()" className={`${inputClass} font-mono`} />
          </FormField>
          <FormField label="Description">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={`${inputClass} resize-none`} />
          </FormField>
          <FormField label="Target Access Level">
            <div className="flex gap-2">
              {["Admin Only", "Public Access", "Staff Required"].map((level) => {
                const key = level.replace(" Access", "");
                return (
                  <button
                    key={level}
                    onClick={() => setAccess(key)}
                    className={`flex-1 py-2 rounded-md text-sm font-semibold border ${access === key ? "bg-blue-900 text-white border-blue-900" : "border-gray-300 text-gray-600"}`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </FormField>
        </div>
      </Modal>
      <ResultModal status={modalStatus} title="Permission Saved" successMessage="The permission has been updated." errorMessage="Please enter a permission name before saving." onClose={handleCloseResult} />
    </>
  );
}

function PermissionsTab() {
  const [permissions, setPermissions] = useState(initialPermissions);
  const [search, setSearch] = useState("");
  const [module, setModule] = useState("");
  const [access, setAccess] = useState("");
  const [permModal, setPermModal] = useState(null);
  const [deletePerm, setDeletePerm] = useState(null);

  const filtered = permissions.filter((p) =>
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.functionCall.toLowerCase().includes(search.toLowerCase())) &&
    (!module || p.module === module) && (!access || p.access === access)
  );

  const handleSave = (data) => {
    setPermissions((prev) => {
      const exists = prev.some((p) => p.name === permModal?.name && permModal !== "create");
      return exists ? prev.map((p) => (p.name === permModal.name ? data : p)) : [data, ...prev];
    });
  };

  const columns = [
    { key: "name", label: "Permission Name", render: (p) => <span className="font-semibold text-blue-900">{p.name}</span> },
    { key: "module", label: "Module Scope", render: (p) => <Badge tone="info">{p.module}</Badge> },
    { key: "functionCall", label: "Function Call", render: (p) => <span className="font-mono text-xs text-gray-600">{p.functionCall}</span> },
    { key: "access", label: "Access Level", render: (p) => <Badge tone={ACCESS_TONE[p.access]}>{p.access}</Badge> },
    { key: "description", label: "Description", render: (p) => <span className="text-gray-500 text-xs">{p.description}</span> },
    {
      key: "actions", label: "Actions",
      render: (p) => (
        <div className="flex items-center gap-3">
          <button onClick={() => setPermModal(p)} className="text-blue-900 hover:text-blue-700"><Pencil size={15} /></button>
          <button onClick={() => setDeletePerm(p)} className="text-red-500 hover:text-red-600"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h3 className="text-lg font-bold text-gray-900">View All Permissions</h3><p className="text-sm text-gray-500">Displaying {filtered.length} atomic actions.</p></div>
        <Button icon={Plus} onClick={() => setPermModal("create")}>Add Permission</Button>
      </div>

      <FilterBar
        search={search} setSearch={setSearch} searchPlaceholder="Search function or module..."
        filters={[
          { label: "All Modules", value: module, onChange: setModule, options: [...new Set(initialPermissions.map((p) => p.module))] },
          { label: "All Access Levels", value: access, onChange: setAccess, options: ["Admin Only", "Public", "Staff Required"] },
        ]}
      />

      <DataTable columns={columns} rows={filtered} rowKey="name" emptyText="No permissions match your filters." />

      {permModal && <PermissionModal permission={permModal === "create" ? null : permModal} onClose={() => setPermModal(null)} onSave={handleSave} />}
      {deletePerm && <DeleteConfirmModal title="Delete Permission" name={deletePerm.name} onClose={() => setDeletePerm(null)} onConfirm={() => setPermissions((prev) => prev.filter((p) => p.name !== deletePerm.name))} />}
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function UserManagement() {
  const [activeTab, setActiveTab] = useState("members");

  return (
    <>
      <PageHeader title="User Management" subtitle="Manage team members, roles, and system permissions." />
      <UserManagementTabs active={activeTab} onChange={setActiveTab} />
      {activeTab === "members" && <MembersTab />}
      {activeTab === "roles" && <RolesTab />}
      {activeTab === "permissions" && <PermissionsTab />}
    </>
  );
}