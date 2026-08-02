import React, { useState } from "react";
import { Plus, Pencil, Trash2, Eye, ShieldCheck, Mail } from "lucide-react";
import {
  PageHeader, Card, Badge, Button, TabGroup, DataTable, Modal,
  FormField, ResultModal, FilterBar, DeleteConfirmModal, inputClass, disabledInputClass,
} from "../components/ui";

/* ---------- Mock data (replace with API calls) ---------- */
const initialUsers = [
  { username: "m.chen", name: "Marcus Chen", email: "m.chen@kinetic-inv.com", role: "Operations Manager", status: "Active" },
  { username: "s.jenkins", name: "Sarah Jenkins", email: "s.jenkins@kinetic-inv.com", role: "Warehouse Supervisor", status: "Active" },
  { username: "r.vance", name: "Robert Vance", email: "r.vance@kinetic-inv.com", role: "Logistics Specialist", status: "Inactive" },
];

const initialRoles = [
  { name: "Super Admin", description: "Full system access, including billing and security.", status: "Active", users: 3 },
  { name: "Warehouse Manager", description: "Manage inventory, stock levels, and warehouse staff.", status: "Active", users: 12 },
  { name: "Inventory Specialist", description: "Create and update product listings and SKU data.", status: "Active", users: 45 },
];

const initialPermissions = [
  { name: "CREATE_USER_ACCOUNT", module: "Authentication", functionCall: "createUser()", access: "Admin Only", description: "Allows admin to spawn new credentials and assign initial roles." },
  { name: "USER_LOGIN_GATE", module: "Authentication", functionCall: "login()", access: "Public", description: "Standard endpoint for identity verification and session creation." },
  { name: "UPDATE_USER_ROLE", module: "RBAC", functionCall: "assignRoleToUser()", access: "Admin Only", description: "Critical bridge function for mapping identity to capability sets." },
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

/* ============================================================
   TAB 1 — Team Members  → API: /api/users
   ============================================================ */
function UserModal({ user, roles, readOnly, onClose, onSave }) {
  const isEdit = !!user;
  const [name, setName] = useState(user?.name || "");
  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [role, setRole] = useState(user?.role || "");
  const [status, setStatus] = useState(user?.status || "Active");
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = () => {
    if (!name.trim() || !username.trim() || !role) return setModalStatus("error");
    onSave({ ...user, name, username, email, role, status }); // TODO: POST /api/users or PUT /api/users/:username
    setModalStatus("success");
  };

  return (
    <>
      <Modal
        title={readOnly ? "User Details" : isEdit ? "Edit User" : "Create User Account"}
        subtitle={readOnly ? `@${username}` : "Create a new account with login credentials and an assigned role."}
        onClose={onClose}
        footer={
          readOnly
            ? <Button className="w-full" onClick={onClose}>Close</Button>
            : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSave}>{isEdit ? "Save Changes" : "Create User"}</Button></>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Full Name">
              {readOnly ? <p className="text-sm font-semibold text-gray-800">{name}</p> : <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />}
            </FormField>
            <FormField label="Username">
              {readOnly ? <p className="text-sm text-gray-700">@{username}</p> : <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} disabled={isEdit} className={isEdit ? disabledInputClass : inputClass} />}
            </FormField>
          </div>
          <FormField label="Email Address">
            {readOnly ? <p className="text-sm text-gray-700">{email || "--"}</p> : <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />}
          </FormField>
          {!isEdit && !readOnly && (
            <FormField label="Password"><input type="password" placeholder="Set initial login credentials" className={inputClass} /></FormField>
          )}
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Assigned Role">
              {readOnly ? <p className="text-sm text-gray-700">{role}</p> : (
                <select value={role} onChange={(e) => setRole(e.target.value)} className={`${inputClass} text-gray-600`}>
                  <option value="">Select Role</option>
                  {roles.map((r) => <option key={r.name}>{r.name}</option>)}
                </select>
              )}
            </FormField>
            <FormField label="Status">
              {readOnly ? <Badge tone={status === "Active" ? "success" : "neutral"}>{status}</Badge> : (
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} text-gray-600`}>
                  <option>Active</option><option>Inactive</option>
                </select>
              )}
            </FormField>
          </div>
        </div>
      </Modal>
      {!readOnly && (
        <ResultModal status={modalStatus} title="User Saved" successMessage="Saved successfully." errorMessage="Fill in name, username, and role." onClose={() => { setModalStatus(null); if (modalStatus === "success") onClose(); }} />
      )}
    </>
  );
}

function MembersTab() {
  const [users, setUsers] = useState(initialUsers); // TODO: fetch GET /api/users
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | { mode: "edit"|"view", user }
  const [deleteUser, setDeleteUser] = useState(null);

  const filtered = users.filter((u) =>
    (u.name.toLowerCase().includes(search.toLowerCase()) || u.username.toLowerCase().includes(search.toLowerCase())) &&
    (!role || u.role === role) && (!status || u.status === status)
  );

  const handleSave = (data) => setUsers((prev) => {
    const current = modal !== "create" && modal.mode === "edit" ? modal.user : null;
    const exists = current && prev.some((u) => u.username === current.username);
    return exists ? prev.map((u) => (u.username === current.username ? data : u)) : [data, ...prev];
  });

  const columns = [
    { key: "name", label: "User", render: (u) => <div><p className="font-semibold text-gray-800">{u.name}</p><p className="text-xs text-gray-400">@{u.username}</p></div> },
    { key: "role", label: "Role" },
    { key: "email", label: "Email" },
    { key: "status", label: "Status", render: (u) => <Badge tone={u.status === "Active" ? "success" : "neutral"}>{u.status}</Badge> },
    { key: "actions", label: "Actions", render: (u) => (
      <div className="flex items-center gap-3">
        <button onClick={() => setModal({ mode: "view", user: u })} className="text-gray-500 hover:text-gray-700" title="View"><Eye size={15} /></button>
        <button onClick={() => setModal({ mode: "edit", user: u })} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
        <button onClick={() => setDeleteUser(u)} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Team Members</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>Add User</Button>
      </div>
      <FilterBar search={search} setSearch={setSearch} searchPlaceholder="Search by name or username..." filters={[
        { label: "All Roles", value: role, onChange: setRole, options: initialRoles.map((r) => r.name) },
        { label: "All Statuses", value: status, onChange: setStatus, options: ["Active", "Inactive"] },
      ]} />
      <DataTable columns={columns} rows={filtered} rowKey="username" emptyText="No users found." footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {users.length} users</p>} />
      {modal && (
        <UserModal user={modal === "create" ? null : modal.user} roles={initialRoles} readOnly={modal !== "create" && modal.mode === "view"} onClose={() => setModal(null)} onSave={handleSave} />
      )}
      {deleteUser && <DeleteConfirmModal title="Delete User" name={deleteUser.name} onClose={() => setDeleteUser(null)} onConfirm={() => setUsers((prev) => prev.filter((u) => u.username !== deleteUser.username))} />}
    </div>
  );
}

/* ============================================================
   TAB 2 — Role Manager  → API: /api/roles
   ============================================================ */
const PERMISSION_GROUPS = [
  { title: "Data Access & Analysis", permissions: ["READ_ALL", "WRITE_INVENTORY", "EXPORT_CSV", "DELETE_RECORDS"] },
  { title: "Team & Workforce Management", permissions: ["INVITE_USER", "EDIT_ROLE", "RESET_PASSWORD"] },
  { title: "Enterprise System Config", permissions: ["VIEW_LOGS", "API_ACCESS"] },
];

function RoleModal({ role, readOnly, onClose, onSave }) {
  const isEdit = !!role;
  const [name, setName] = useState(role?.name || "");
  const [description, setDescription] = useState(role?.description || "");
  const [status, setStatus] = useState(role?.status || "Active");
  const [permissions, setPermissions] = useState(new Set(role?.permissions || []));
  const [modalStatus, setModalStatus] = useState(null);

  const toggle = (key) => setPermissions((prev) => { const next = new Set(prev); next.has(key) ? next.delete(key) : next.add(key); return next; });

  const handleSave = () => {
    if (!name.trim()) return setModalStatus("error");
    onSave({ ...role, name, description, status, permissions: Array.from(permissions) }); // TODO: POST /api/roles or PUT /api/roles/:name
    setModalStatus("success");
  };

  return (
    <>
      <Modal
        title={readOnly ? "Role Details" : isEdit ? "Edit Role" : "Create New Role"}
        subtitle={readOnly ? name : "Define access permissions for this role."}
        maxWidth="max-w-2xl"
        onClose={onClose}
        footer={
          readOnly
            ? <Button className="w-full" onClick={onClose}>Close</Button>
            : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSave}>{isEdit ? "Save Changes" : "Save Role"}</Button></>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Role Name">
              {readOnly ? <p className="text-sm font-semibold text-gray-800">{name}</p> : <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />}
            </FormField>
            <FormField label="Status">
              {readOnly ? <Badge tone={status === "Active" ? "success" : "neutral"}>{status}</Badge> : (
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} text-gray-600`}>
                  <option>Active</option><option>Inactive</option>
                </select>
              )}
            </FormField>
          </div>
          <FormField label="Description">
            {readOnly ? <p className="text-sm text-gray-700">{description || "--"}</p> : <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={`${inputClass} resize-none`} />}
          </FormField>

          <div>
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase mb-2">Permissions</p>
            <div className="space-y-3">
              {PERMISSION_GROUPS.map((g) => (
                <div key={g.title}>
                  <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1.5">{g.title}</p>
                  <div className="flex flex-wrap gap-2">
                    {g.permissions.map((p) => (
                      readOnly ? (
                        permissions.has(p) && <Badge key={p} tone="info">{p}</Badge>
                      ) : (
                        <label key={p} className="flex items-center gap-1.5 text-xs border border-gray-200 rounded-md px-2.5 py-1.5 cursor-pointer hover:bg-gray-50">
                          <input type="checkbox" checked={permissions.has(p)} onChange={() => toggle(p)} />
                          {p}
                        </label>
                      )
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
      {!readOnly && (
        <ResultModal status={modalStatus} title="Role Saved" successMessage="Saved successfully." errorMessage="Enter a role name." onClose={() => { setModalStatus(null); if (modalStatus === "success") onClose(); }} />
      )}
    </>
  );
}

function RolesTab() {
  const [roles, setRoles] = useState(initialRoles); // TODO: fetch GET /api/roles
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | { mode: "edit"|"view", role }
  const [deleteRole, setDeleteRole] = useState(null);

  const filtered = roles.filter((r) => r.name.toLowerCase().includes(search.toLowerCase()) && (!status || r.status === status));

  const handleSave = (data) => setRoles((prev) => {
    const current = modal !== "create" && modal.mode === "edit" ? modal.role : null;
    const exists = current && prev.some((r) => r.name === current.name);
    return exists ? prev.map((r) => (r.name === current.name ? { ...r, ...data } : r)) : [{ users: 0, ...data }, ...prev];
  });

  const columns = [
    { key: "name", label: "Role Name", render: (r) => <span className="font-semibold text-gray-800">{r.name}</span> },
    { key: "description", label: "Description" },
    { key: "users", label: "Users" },
    { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "Active" ? "success" : "neutral"}>{r.status}</Badge> },
    { key: "actions", label: "Actions", render: (r) => (
      <div className="flex items-center gap-3">
        <button onClick={() => setModal({ mode: "view", role: r })} className="text-gray-500 hover:text-gray-700" title="View"><Eye size={15} /></button>
        <button onClick={() => setModal({ mode: "edit", role: r })} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
        <button onClick={() => setDeleteRole(r)} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Role Manager</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>Create Role</Button>
      </div>
      <FilterBar search={search} setSearch={setSearch} searchPlaceholder="Search by role name..." filters={[
        { label: "All Statuses", value: status, onChange: setStatus, options: ["Active", "Inactive"] },
      ]} />
      <DataTable columns={columns} rows={filtered} rowKey="name" emptyText="No roles found." />
      {modal && (
        <RoleModal role={modal === "create" ? null : modal.role} readOnly={modal !== "create" && modal.mode === "view"} onClose={() => setModal(null)} onSave={handleSave} />
      )}
      {deleteRole && <DeleteConfirmModal title="Delete Role" name={deleteRole.name} onClose={() => setDeleteRole(null)} onConfirm={() => setRoles((prev) => prev.filter((r) => r.name !== deleteRole.name))} />}
    </div>
  );
}

/* ============================================================
   TAB 3 — View All Permissions  → API: /api/permissions
   ============================================================ */
function PermissionModal({ permission, readOnly, onClose, onSave }) {
  const [name, setName] = useState(permission?.name || "");
  const [module, setModule] = useState(permission?.module || "");
  const [functionCall, setFunctionCall] = useState(permission?.functionCall || "");
  const [description, setDescription] = useState(permission?.description || "");
  const [access, setAccess] = useState(permission?.access || "Admin Only");
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = () => {
    if (!name.trim()) return setModalStatus("error");
    onSave({ ...permission, name, module, functionCall, description, access }); // TODO: POST/PUT /api/permissions
    setModalStatus("success");
  };

  return (
    <>
      <Modal
        title={readOnly ? "Permission Details" : permission ? "Edit System Permission" : "Add Permission"}
        subtitle={readOnly ? "Access control parameters for this atomic system function." : "Modify access control parameters for atomic system functions."}
        onClose={onClose}
        footer={
          readOnly
            ? <Button className="w-full" onClick={onClose}>Close</Button>
            : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSave}>Save Changes</Button></>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Permission Name">
              {readOnly ? <p className="text-sm font-semibold text-gray-800">{name}</p> : <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />}
            </FormField>
            <FormField label="Module Scope">
              {readOnly ? <Badge tone="info">{module}</Badge> : (
                <select value={module} onChange={(e) => setModule(e.target.value)} className={`${inputClass} text-gray-600`}>
                  <option value="">Select Module</option>
                  <option>Authentication</option><option>RBAC</option><option>Account States</option>
                </select>
              )}
            </FormField>
          </div>
          <FormField label="Function Call">
            {readOnly ? <p className="text-sm font-mono text-gray-700">{functionCall}</p> : <input type="text" value={functionCall} onChange={(e) => setFunctionCall(e.target.value)} className={`${inputClass} font-mono`} />}
          </FormField>
          <FormField label="Description">
            {readOnly ? <p className="text-sm text-gray-700">{description}</p> : <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={`${inputClass} resize-none`} />}
          </FormField>
          <FormField label="Access Level">
            {readOnly ? <Badge tone={ACCESS_TONE[access]}>{access}</Badge> : (
              <select value={access} onChange={(e) => setAccess(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option>Admin Only</option><option>Public</option><option>Staff Required</option>
              </select>
            )}
          </FormField>
        </div>
      </Modal>
      {!readOnly && (
        <ResultModal status={modalStatus} title="Permission Saved" successMessage="Saved successfully." errorMessage="Enter a permission name." onClose={() => { setModalStatus(null); if (modalStatus === "success") onClose(); }} />
      )}
    </>
  );
}

function PermissionsTab() {
  const [permissions, setPermissions] = useState(initialPermissions); // TODO: fetch GET /api/permissions
  const [search, setSearch] = useState("");
  const [module, setModule] = useState("");
  const [access, setAccess] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | { mode: "edit"|"view", permission }
  const [deletePerm, setDeletePerm] = useState(null);

  const filtered = permissions.filter((p) =>
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.functionCall.toLowerCase().includes(search.toLowerCase())) &&
    (!module || p.module === module) && (!access || p.access === access)
  );

  const handleSave = (data) => setPermissions((prev) => {
    const current = modal !== "create" && modal.mode === "edit" ? modal.permission : null;
    const exists = current && prev.some((p) => p.name === current.name);
    return exists ? prev.map((p) => (p.name === current.name ? data : p)) : [data, ...prev];
  });

  const columns = [
    { key: "name", label: "Permission Name", render: (p) => <span className="font-semibold text-blue-900">{p.name}</span> },
    { key: "module", label: "Module", render: (p) => <Badge tone="info">{p.module}</Badge> },
    { key: "functionCall", label: "Function Call", render: (p) => <span className="font-mono text-xs">{p.functionCall}</span> },
    { key: "access", label: "Access", render: (p) => <Badge tone={ACCESS_TONE[p.access]}>{p.access}</Badge> },
    { key: "actions", label: "Actions", render: (p) => (
      <div className="flex items-center gap-3">
        <button onClick={() => setModal({ mode: "view", permission: p })} className="text-gray-500 hover:text-gray-700" title="View"><Eye size={15} /></button>
        <button onClick={() => setModal({ mode: "edit", permission: p })} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
        <button onClick={() => setDeletePerm(p)} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h3 className="text-lg font-bold text-gray-900">View All Permissions</h3><p className="text-sm text-gray-500">Displaying {filtered.length} atomic actions.</p></div>
        <Button icon={Plus} onClick={() => setModal("create")}>Add Permission</Button>
      </div>
      <FilterBar search={search} setSearch={setSearch} searchPlaceholder="Search function or module..." filters={[
        { label: "All Modules", value: module, onChange: setModule, options: [...new Set(initialPermissions.map((p) => p.module))] },
        { label: "All Access Levels", value: access, onChange: setAccess, options: ["Admin Only", "Public", "Staff Required"] },
      ]} />
      <DataTable columns={columns} rows={filtered} rowKey="name" emptyText="No permissions found." />
      {modal && (
        <PermissionModal permission={modal === "create" ? null : modal.permission} readOnly={modal !== "create" && modal.mode === "view"} onClose={() => setModal(null)} onSave={handleSave} />
      )}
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