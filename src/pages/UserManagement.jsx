import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Eye, ShieldCheck, Mail } from "lucide-react";
import {
  PageHeader,
  Card,
  Badge,
  Button,
  TabGroup,
  DataTable,
  Modal,
  FormField,
  ResultModal,
  FilterBar,
  DeleteConfirmModal,
  inputClass,
  disabledInputClass,
} from "../components/ui";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getRoles,
  createRole,
  updateRole,
  deleteRole,
} from "../Service/userApi";
import { deleteRole as apiDeleteRole } from "../Service/roleApi";
import {
  getPermissions,
  savePermission,
  deletePermission,
} from "../Service/permissionApi";
/* ---------- Mock data (replace with API calls) ---------- */
const initialUsers = [
  {
    username: "m.chen",
    name: "Marcus Chen",
    email: "m.chen@kinetic-inv.com",
    role: "Operations Manager",
    status: "Active",
  },
  {
    username: "s.jenkins",
    name: "Sarah Jenkins",
    email: "s.jenkins@kinetic-inv.com",
    role: "Warehouse Supervisor",
    status: "Active",
  },
  {
    username: "r.vance",
    name: "Robert Vance",
    email: "r.vance@kinetic-inv.com",
    role: "Logistics Specialist",
    status: "Inactive",
  },
];

const initialRoles = [
  {
    name: "Super Admin",
    description: "Full system access, including billing and security.",
    status: "Active",
    users: 3,
  },
  {
    name: "Warehouse Manager",
    description: "Manage inventory, stock levels, and warehouse staff.",
    status: "Active",
    users: 12,
  },
  {
    name: "Inventory Specialist",
    description: "Create and update product listings and SKU data.",
    status: "Active",
    users: 45,
  },
];

const initialPermissions = [
  {
    name: "CREATE_USER_ACCOUNT",
    module: "Authentication",
    functionCall: "createUser()",
    access: "Admin Only",
    description:
      "Allows admin to spawn new credentials and assign initial roles.",
  },
  {
    name: "USER_LOGIN_GATE",
    module: "Authentication",
    functionCall: "login()",
    access: "Public",
    description:
      "Standard endpoint for identity verification and session creation.",
  },
  {
    name: "UPDATE_USER_ROLE",
    module: "RBAC",
    functionCall: "assignRoleToUser()",
    access: "Admin Only",
    description:
      "Critical bridge function for mapping identity to capability sets.",
  },
];

const ACCESS_TONE = {
  "Admin Only": "danger",
  "Staff Required": "warning",
  Public: "success",
};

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

// Default styling fallbacks if not defined globally
const DEFAULT_INPUT_CLASS =
  "w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";
const DEFAULT_DISABLED_INPUT_CLASS =
  "w-full px-3 py-2 border border-gray-200 rounded-md text-sm bg-gray-100 text-gray-500 cursor-not-allowed";

export function UserModal({ user, roles = [], readOnly, onClose, onSave }) {
  const isEdit = !!user;

  // Form Field States
  const [name, setName] = useState(user?.name || user?.full_name || "");
  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");

  // 👈 កែតម្រូវការទាញយក initialRole ឱ្យស៊ីសង្វាក់គ្នាជាមួយ roles array ពេល Edit
  const initialRole = (() => {
    const rawRole =
      user?.role_id ??
      (typeof user?.role === "object"
        ? user?.role?.role_id || user?.role?.id
        : user?.role);
    if (!rawRole) return "";

    const found = roles.find((r) => {
      const rId = typeof r === "object" ? r.role_id || r.id : r;
      const rName = typeof r === "object" ? r.role_name || r.name : r;
      return (
        String(rId) === String(rawRole) || String(rName) === String(rawRole)
      );
    });

    if (found) {
      return typeof found === "object" ? found.role_id || found.id : found;
    }
    return rawRole;
  })();

  const [role, setRole] = useState(initialRole);
  const [status, setStatus] = useState(user?.status || "Active");

  // UI State Controls
  const [modalStatus, setModalStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fallback CSS classes
  const activeInputClass =
    typeof inputClass !== "undefined"
      ? inputClass
      : "w-full border border-gray-300 rounded-md text-sm px-3 py-2.5";
  const activeDisabledClass =
    typeof disabledInputClass !== "undefined"
      ? disabledInputClass
      : "w-full border border-gray-200 bg-gray-100 rounded-md text-sm px-3 py-2.5 text-gray-500";

  // Dedicated submission handler scoped directly inside UserModal
  const handleSubmitForm = async () => {
    if (!name.trim() || !username.trim() || !role) {
      setModalStatus("error");
      return;
    }

    if (!isEdit && !password.trim()) {
      setModalStatus("error");
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedRoleObj = roles.find((r) => {
        const rId = typeof r === "object" ? r.role_id || r.id : r;
        return String(rId) === String(role);
      });

      const roleLabel = selectedRoleObj
        ? typeof selectedRoleObj === "object"
          ? selectedRoleObj.role_name || selectedRoleObj.name
          : selectedRoleObj
        : "";

      const payload = {
        user_id: user?.user_id || user?.id, // 👈 ត្រូវធានាថាមានកូដនេះទើបវាបញ្ជូន ID ទៅជាមួយ
        full_name: name.trim(),
        name: name.trim(),
        username: username.trim(),
        email: email.trim(),
        role_id: role,
        role: roleLabel,
        status: status,
      };

      if (password.trim()) {
        payload.password = password.trim();
      }

      if (typeof onSave === "function") {
        await onSave(payload);
      }

      if (password.trim()) {
        payload.password = password.trim();
      }

      if (typeof onSave === "function") {
        await onSave(payload);
      }

      setModalStatus("success");
    } catch (error) {
      console.error("Submission error:", error);
      setModalStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Modal
        title={
          readOnly
            ? "User Details"
            : isEdit
              ? "Edit User"
              : "Create User Account"
        }
        subtitle={
          readOnly
            ? `@${username}`
            : "Create a new account with login credentials and an assigned role."
        }
        onClose={onClose}
        footer={
          readOnly ? (
            <Button className="w-full" onClick={onClose}>
              Close
            </Button>
          ) : (
            <>
              <Button
                variant="secondary"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button onClick={handleSubmitForm} disabled={isSubmitting}>
                {isSubmitting
                  ? "Saving..."
                  : isEdit
                    ? "Save Changes"
                    : "Create User"}
              </Button>
            </>
          )
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Full Name">
              {readOnly ? (
                <p className="text-sm font-semibold text-gray-800">{name}</p>
              ) : (
                <input
                  type="text"
                  id="full_name"
                  name="full_name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={activeInputClass}
                  placeholder="e.g. John Doe"
                />
              )}
            </FormField>

            <FormField label="Username">
              {readOnly ? (
                <p className="text-sm text-gray-700">@{username}</p>
              ) : (
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isEdit}
                  className={isEdit ? activeDisabledClass : activeInputClass}
                  placeholder="johndoe"
                />
              )}
            </FormField>
          </div>

          <FormField label="Email Address">
            {readOnly ? (
              <p className="text-sm text-gray-700">{email || "--"}</p>
            ) : (
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={activeInputClass}
                placeholder="john@example.com"
              />
            )}
          </FormField>

          {!readOnly && (
            <FormField label="Password">
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  isEdit
                    ? "Leave blank to keep current"
                    : "Set initial login credentials"
                }
                className={activeInputClass}
              />
            </FormField>
          )}

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Assigned Role">
              {readOnly ? (
                <p className="text-sm text-gray-700">{role}</p>
              ) : (
                <select
                  id="role_id"
                  name="role_id"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={`${activeInputClass} text-gray-600`}
                >
                  <option value="">Select Role</option>
                  {(roles || []).map((r) => {
                    const roleId =
                      typeof r === "object" ? r.role_id || r.id : r;
                    const roleLabel =
                      typeof r === "object" ? r.role_name || r.name : r;

                    return (
                      <option key={roleId} value={roleId}>
                        {roleLabel}
                      </option>
                    );
                  })}
                </select>
              )}
            </FormField>

            <FormField label="Status">
              {readOnly ? (
                <Badge tone={status === "Active" ? "success" : "neutral"}>
                  {status}
                </Badge>
              ) : (
                <select
                  id="status"
                  name="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={`${activeInputClass} text-gray-600`}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              )}
            </FormField>
          </div>
        </div>
      </Modal>

      {!readOnly && (
        <ResultModal
          status={modalStatus}
          title={isEdit ? "User Updated" : "User Created"}
          successMessage="Saved successfully."
          errorMessage="Please fill in all required fields."
          onClose={() => {
            const wasSuccess = modalStatus === "success";
            setModalStatus(null);
            if (wasSuccess) onClose();
          }}
        />
      )}
    </>
  );
}

export function MembersTab({ rolesList = [] }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | { mode: "edit" | "view", user: {...} }
  const [deleteUserItem, setDeleteUserItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fallback to determine available roles array
  const availableRoles =
    rolesList.length > 0
      ? rolesList
      : typeof initialRoles !== "undefined"
        ? initialRoles
        : [];

  // 1. GET API Integration
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      const list = Array.isArray(data) ? data : data?.data || [];
      setUsers(list);
    } catch (err) {
      console.error("Failed to load users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Safe client-side filtering
  const filtered = users.filter((u) => {
    const searchLower = search.toLowerCase();
    const nameMatch = (u?.name || u?.full_name || "")
      .toLowerCase()
      .includes(searchLower);
    const usernameMatch = (u?.username || "")
      .toLowerCase()
      .includes(searchLower);
    const matchesSearch = nameMatch || usernameMatch;

    const userRole =
      typeof u?.role === "object"
        ? u?.role?.name || u?.role?.role_name
        : u?.role_name || u?.role;
    const matchesRole = !role || userRole === role;
    const matchesStatus = !status || u?.status === status;

    return matchesSearch && matchesRole && matchesStatus;
  });

  // 2. CREATE & UPDATE API Integration
  const handleSave = async (data) => {
    try {
      const isEdit =
        modal && typeof modal === "object" && modal.mode === "edit";

      if (isEdit) {
        const targetId = modal.user?.user_id || modal.user?.id;
        console.log("Updating user ID:", targetId, "with data:", data); // 👈 មើលក្នុង Console ថាមាន ID អត់
        await updateUser({ ...data, user_id: targetId });
      } else {
        await createUser(data);
      }
      await fetchUsers();
      setModal(null); // 👈 បិទ Modal ក្រោយពេល Save រួចរាល់
    } catch (err) {
      console.error("Failed to save user:", err);
      throw err;
    }
  };

  // 3. DELETE API Integration
  const handleDeleteConfirm = async () => {
    if (!deleteUserItem) return;
    setIsDeleting(true);
    try {
      const targetId =
        deleteUserItem.user_id || deleteUserItem.id || deleteUserItem.username;
      await deleteUser(targetId);
      await fetchUsers();
    } catch (err) {
      console.error("Failed to delete user:", err);
    } finally {
      setIsDeleting(false);
      setDeleteUserItem(null);
    }
  };

  const columns = [
    {
      key: "name",
      label: "User",
      render: (u) => (
        <div>
          <p className="font-semibold text-gray-800">
            {u.name || u.full_name || u.username || "Unnamed User"}
          </p>
          <p className="text-xs text-gray-400">
            @{u.username || "no-username"}
          </p>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (u) =>
        (typeof u.role === "object"
          ? u.role?.name || u.role?.role_name
          : u.role_name || u.role) || "—",
    },
    { key: "email", label: "Email" },
    {
      key: "status",
      label: "Status",
      render: (u) => (
        <Badge tone={u.status === "Active" ? "success" : "neutral"}>
          {u.status || "Inactive"}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (u) => (
        <div className="flex items-center gap-3">
          <button
            onClick={() => setModal({ mode: "view", user: u })}
            className="text-gray-500 hover:text-gray-700 transition-colors"
            title="View"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={() => setModal({ mode: "edit", user: u })}
            className="text-blue-900 hover:text-blue-700 transition-colors"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => setDeleteUserItem(u)}
            className="text-red-500 hover:text-red-600 transition-colors"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Team Members</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>
          Add User
        </Button>
      </div>

      <FilterBar
        search={search}
        setSearch={setSearch}
        searchPlaceholder="Search by name or username..."
        filters={[
          {
            label: "All Roles",
            value: role,
            onChange: setRole,
            options: availableRoles.map((r) =>
              typeof r === "object" ? r.role_name : r,
            ),
          },
          {
            label: "All Statuses",
            value: status,
            onChange: setStatus,
            options: ["Active", "Inactive"],
          },
        ]}
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(u) => u.user_id || u.id || u.username}
        emptyText={loading ? "Loading users..." : "No users found."}
        footer={
          <p className="text-xs text-gray-500">
            Showing {filtered.length} of {users.length} users
          </p>
        }
      />

      {modal && (
        <UserModal
          user={modal === "create" ? null : modal.user}
          roles={availableRoles}
          readOnly={modal !== "create" && modal.mode === "view"}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {deleteUserItem && (
        <DeleteConfirmModal
          title="Delete User"
          name={
            deleteUserItem.name ||
            deleteUserItem.full_name ||
            deleteUserItem.username
          }
          isSubmitting={isDeleting}
          onClose={() => setDeleteUserItem(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  );
}

/* ============================================================
   TAB 2 — Role Manager  → API: /api/roles
   ============================================================ */
const PERMISSION_GROUPS = [
  {
    title: "Data Access & Analysis",
    permissions: [
      "READ_ALL",
      "WRITE_INVENTORY",
      "EXPORT_CSV",
      "DELETE_RECORDS",
    ],
  },
  {
    title: "Team & Workforce Management",
    permissions: ["INVITE_USER", "EDIT_ROLE", "RESET_PASSWORD"],
  },
  {
    title: "Enterprise System Config",
    permissions: ["VIEW_LOGS", "API_ACCESS"],
  },
];

function RoleModal({ role, readOnly, onClose, onSave }) {
  const isEdit = !!role;
  const [name, setName] = useState(role?.name || "");
  const [description, setDescription] = useState(role?.description || "");
  const [status, setStatus] = useState(role?.status || "Active");
  const [permissions, setPermissions] = useState(
    new Set(role?.permissions || []),
  );
  const [modalStatus, setModalStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const toggle = (key) =>
    setPermissions((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const handleSave = async () => {
    if (!name.trim()) return setModalStatus("error");

    setLoading(true);
    try {
      const roleData = {
        name,
        description,
        status,
        permissions: Array.from(permissions),
      };

      if (isEdit) {
        await updateRole(role.id || role.name, roleData);
      } else {
        await createRole(roleData);
      }

      onSave({
        ...role,
        ...roleData,
      });
      setModalStatus("success");
    } catch (err) {
      console.error("Failed to save role:", err);
      setModalStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal
        title={
          readOnly ? "Role Details" : isEdit ? "Edit Role" : "Create New Role"
        }
        subtitle={readOnly ? name : "Define access permissions for this role."}
        maxWidth="max-w-2xl"
        onClose={onClose}
        footer={
          readOnly ? (
            <Button className="w-full" onClick={onClose}>
              Close
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={loading}>
                {loading ? "Saving..." : isEdit ? "Save Changes" : "Save Role"}
              </Button>
            </>
          )
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Role Name">
              {readOnly ? (
                <p className="text-sm font-semibold text-gray-800">{name}</p>
              ) : (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              )}
            </FormField>
            <FormField label="Status">
              {readOnly ? (
                <Badge tone={status === "Active" ? "success" : "neutral"}>
                  {status}
                </Badge>
              ) : (
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={`${inputClass} text-gray-600`}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              )}
            </FormField>
          </div>
          <FormField label="Description">
            {readOnly ? (
              <p className="text-sm text-gray-700">{description || "--"}</p>
            ) : (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className={`${inputClass} resize-none`}
              />
            )}
          </FormField>

          <div>
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase mb-2">
              Permissions
            </p>
            <div className="space-y-3">
              {PERMISSION_GROUPS.map((g) => (
                <div key={g.title}>
                  <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                    {g.title}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {g.permissions.map((p) =>
                      readOnly ? (
                        permissions.has(p) && (
                          <Badge key={p} tone="info">
                            {p}
                          </Badge>
                        )
                      ) : (
                        <label
                          key={p}
                          className="flex items-center gap-1.5 text-xs border border-gray-200 rounded-md px-2.5 py-1.5 cursor-pointer hover:bg-gray-50"
                        >
                          <input
                            type="checkbox"
                            checked={permissions.has(p)}
                            onChange={() => toggle(p)}
                          />
                          {p}
                        </label>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
      {!readOnly && (
        <ResultModal
          status={modalStatus}
          title="Role Saved"
          successMessage="Saved successfully."
          errorMessage="Failed to save role or enter a role name."
          onClose={() => {
            setModalStatus(null);
            if (modalStatus === "success") onClose();
          }}
        />
      )}
    </>
  );
}

function RolesTab() {
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState(null);
  const [deleteRoleState, setDeleteRoleState] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const data = await getRoles();
      setRoles(data);
    } catch (err) {
      console.error("Failed to fetch roles:", err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = roles.filter(
    (r) =>
      (r?.name || r?.role_name || "")
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (!status || r?.status === status),
  );

  const handleSave = (data) => {
    fetchRoles();
  };

  const handleDeleteConfirm = async () => {
    if (!deleteRoleState) return;
    try {
      const roleId = deleteRoleState.role_id || deleteRoleState.id;
      await deleteRole(roleId);

      // 👉 កែសម្រួលត្រង់នេះពី prev.prev មកជា prev វិញ ដើម្បីការពារ Error
      setRoles((prev) => prev.filter((r) => (r.role_id || r.id) !== roleId));

      setDeleteRoleState(null);
    } catch (err) {
      const errorMessage =
        err.response?.data?.error || err.message || "Failed to delete role.";
      alert(errorMessage);
      setDeleteRoleState(null);
    }
  };

  const columns = [
    {
      key: "name",
      label: "Role Name",
      render: (r) => (
        <span className="font-semibold text-gray-800">
          {r.name || r.role_name || "N/A"}
        </span>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (r) => r.description || r.role_description || "--",
    },
    {
      key: "users",
      label: "Users",
      // 👉 ទាញយកតម្លៃ user_count មកបង្ហាញ (ជំនួសឱ្យ r.users ដែលគ្មានក្នុងទិន្នន័យ PHP)
      render: (r) => r.user_count ?? 0,
    },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge
          tone={(r.status || "Active") === "Active" ? "success" : "neutral"}
        >
          {r.status || "Active"}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-3">
          <button
            onClick={() => setModal({ mode: "view", role: r })}
            className="text-gray-500 hover:text-gray-700"
            title="View"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={() => setModal({ mode: "edit", role: r })}
            className="text-blue-900 hover:text-blue-700"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => setDeleteRoleState(r)}
            className="text-red-500 hover:text-red-600"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Role Manager</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>
          Create Role
        </Button>
      </div>
      <FilterBar
        search={search}
        setSearch={setSearch}
        searchPlaceholder="Search by role name..."
        filters={[
          {
            label: "All Statuses",
            value: status,
            onChange: setStatus,
            options: ["Active", "Inactive"],
          },
        ]}
      />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="role_id"
        emptyText={loading ? "Loading roles..." : "No roles found."}
      />
      {modal && (
        <RoleModal
          role={modal === "create" ? null : modal.role}
          readOnly={modal !== "create" && modal.mode === "view"}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
      {deleteRoleState && (
        <DeleteConfirmModal
          title="Delete Role"
          name={deleteRoleState.name || deleteRoleState.role_name}
          onClose={() => setDeleteRoleState(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  );
}
/* ============================================================
   TAB 3 — View All Permissions  → API: /api/permissions
   ============================================================ */
function PermissionModal({ permission, readOnly, onClose, onSave }) {
  const [name, setName] = useState(permission?.permission_name || "");
  const [module, setModule] = useState(permission?.module || "");
  const [functionCall, setFunctionCall] = useState(permission?.action || "");
  const [access, setAccess] = useState(permission?.status || "Active");
  const [modalStatus, setModalStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      setModalStatus("error");
      return;
    }

    const payload = {
      permission_id: permission ? permission.permission_id : null,
      permission_name: name,
      module: module,
      action: functionCall,
      status: access,
    };

    try {
      setLoading(true);
      const response = await fetch("http://localhost/permission.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (result.success) {
        onSave({
          ...payload,
          permission_id: result.permission_id || payload.permission_id,
        });
        onClose();
      } else {
        setModalStatus("error");
      }
    } catch (err) {
      console.error("Error saving permission:", err);
      setModalStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-900">
            {readOnly
              ? "View Permission"
              : permission
                ? "Edit Permission"
                : "Add Permission"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-sm font-semibold"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4">
          {modalStatus === "error" && (
            <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md">
              Please check your input or failed to save permission.
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Permission Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={readOnly}
              placeholder="e.g. Delete Product"
              className="w-full border border-gray-300 rounded-md text-sm px-3 py-2 disabled:bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Module
            </label>
            <input
              type="text"
              value={module}
              onChange={(e) => setModule(e.target.value)}
              disabled={readOnly}
              placeholder="e.g. Inventory"
              className="w-full border border-gray-300 rounded-md text-sm px-3 py-2 disabled:bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Function Call (Action)
            </label>
            <input
              type="text"
              value={functionCall}
              onChange={(e) => setFunctionCall(e.target.value)}
              disabled={readOnly}
              placeholder="e.g. delete_product"
              className="w-full border border-gray-300 rounded-md text-sm px-3 py-2 disabled:bg-gray-100 font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status (Access)
            </label>
            <select
              value={access}
              onChange={(e) => setAccess(e.target.value)}
              disabled={readOnly}
              className="w-full border border-gray-300 rounded-md text-sm px-3 py-2 disabled:bg-gray-100"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-semibold text-gray-700 hover:bg-gray-100"
          >
            {readOnly ? "Close" : "Cancel"}
          </button>
          {!readOnly && (
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-blue-900 text-white rounded-md text-sm font-semibold hover:bg-blue-800 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Permission"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function PermissionsTab() {
  const [permissions, setPermissions] = useState([]);
  const [search, setSearch] = useState("");
  const [module, setModule] = useState("");
  const [access, setAccess] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | { mode: "edit"|"view", permission }
  const [deletePerm, setDeletePerm] = useState(null);

  useEffect(() => {
    const loadPermissions = async () => {
      try {
        // ពិនិត្យឈ្មោះឯកសារ PHP ឱ្យបានត្រឹមត្រូវ (ឧទាហរណ៍: permission.php)
        const response = await fetch("http://localhost/permission.php");
        const data = await response.json();
        if (data.success) {
          setPermissions(data.permissions);
        }
      } catch (error) {
        console.error("Failed to load permissions:", error);
      }
    };
    loadPermissions();
  }, []);

  const filtered = permissions.filter((p) => {
    const name = p.permission_name || "";
    const functionCall = p.action || "";
    const moduleMatch = p.module || "";
    const accessMatch = p.status || "";

    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      functionCall.toLowerCase().includes(search.toLowerCase());

    const matchesModule = !module || moduleMatch === module;
    const matchesAccess = !access || accessMatch === access;

    return matchesSearch && matchesModule && matchesAccess;
  });

  const handleSave = (savedData) =>
    setPermissions((prev) => {
      const exists = prev.some(
        (p) => p.permission_id === savedData.permission_id,
      );
      return exists
        ? prev.map((p) =>
            p.permission_id === savedData.permission_id ? savedData : p,
          )
        : [savedData, ...prev];
    });

  const columns = [
    {
      key: "permission_name",
      label: "Permission Name",
      render: (p) => (
        <span className="font-semibold text-blue-900">{p.permission_name}</span>
      ),
    },
    {
      key: "module",
      label: "Module",
      render: (p) => <Badge tone="info">{p.module}</Badge>,
    },
    {
      key: "action",
      label: "Function Call",
      render: (p) => <span className="font-mono text-xs">{p.action}</span>,
    },
    {
      key: "status",
      label: "Access",
      render: (p) => (
        <Badge tone={p.status === "Active" ? "success" : "danger"}>
          {p.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            View All Permissions
          </h3>
          <p className="text-sm text-gray-500">
            Displaying {filtered.length} atomic actions.
          </p>
        </div>
        {/* ប៊ូតុង Add Permission ភ្ជាប់ជាមួយ onClick ដើម្បីបើក Modal */}
        <Button icon={Plus} onClick={() => setModal("create")}>
          Add Permission
        </Button>
      </div>

      <FilterBar
        search={search}
        setSearch={setSearch}
        searchPlaceholder="Search function or module..."
        filters={[
          {
            label: "All Modules",
            value: module,
            onChange: setModule,
            options: [...new Set(permissions.map((p) => p.module))],
          },
          {
            label: "All Access Levels",
            value: access,
            onChange: setAccess,
            options: ["Active", "Inactive"],
          },
        ]}
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="permission_id"
        emptyText="No permissions found."
      />

      {/* Modal សម្រាប់ Add ឬ Edit Permission */}
      {modal && (
        <PermissionModal
          permission={modal === "create" ? null : modal.permission}
          readOnly={modal !== "create" && modal.mode === "view"}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function UserManagement() {
  const [activeTab, setActiveTab] = useState("members");
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch roles function separated so it can be called again when roles change
  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await getRoles();
      const rolesData = Array.isArray(response)
        ? response
        : response?.data || [];
      setRoles(rolesData);
    } catch (err) {
      console.error("Failed to load DB roles:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 py-6">
      <PageHeader
        title="User Management"
        subtitle="Manage team members, roles, and system permissions."
      />

      <UserManagementTabs active={activeTab} onChange={setActiveTab} />

      <div className="mt-4">
        {activeTab === "members" && <MembersTab rolesList={roles} />}
        {activeTab === "roles" && (
          <RolesTab roles={roles} onRolesChange={fetchRoles} />
        )}
        {activeTab === "permissions" && <PermissionsTab />}
      </div>
    </div>
  );
}
