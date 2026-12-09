export const ROLE_DEFINITIONS = [
  {
    code: 'ADMIN',
    label: 'Administrator',
    description: 'Full access to procurement, approvals, suppliers, and user administration.',
    badgeClass: 'bg-purple-50 text-purple-700 ring-purple-600/15',
    permissions: [
      'orders:write', 'orders:delete',
      'suppliers:write', 'suppliers:delete',
      'requisitions:write', 'requisitions:approve', 'requisitions:delete',
      'users:view', 'users:manage',
    ],
  },
  {
    code: 'MANAGER',
    label: 'Manager',
    description: 'Oversee purchase orders, manage suppliers, approve requisitions, and view team members.',
    badgeClass: 'bg-blue-50 text-blue-700 ring-blue-600/15',
    permissions: [
      'orders:write', 'orders:delete',
      'suppliers:write', 'suppliers:delete',
      'requisitions:write', 'requisitions:approve', 'requisitions:delete',
      'users:view',
    ],
  },
  {
    code: 'PROCUREMENT_OFFICER',
    label: 'Procurement Officer',
    description: 'Create and manage purchase orders, suppliers, and requisitions.',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
    permissions: ['orders:write', 'suppliers:write', 'requisitions:write'],
  },
  {
    code: 'FINANCE_REVIEWER',
    label: 'Finance Reviewer',
    description: 'Audit procurement spend and approve or reject requisitions.',
    badgeClass: 'bg-amber-50 text-amber-700 ring-amber-600/15',
    permissions: ['requisitions:write', 'requisitions:approve'],
  },
  {
    code: 'REQUESTER',
    label: 'Requester',
    description: 'Submit purchase requisitions and track order status.',
    badgeClass: 'bg-slate-100 text-slate-700 ring-slate-500/15',
    permissions: ['requisitions:write'],
  },
]

export function normalizeRole(role) {
  if (!role) return 'REQUESTER'
  const val = String(role).trim().toLowerCase()
  const match = ROLE_DEFINITIONS.find(
    r => r.code.toLowerCase() === val || r.label.toLowerCase() === val
  )
  return match ? match.code : 'REQUESTER'
}

export function getRoleInfo(role) {
  const code = normalizeRole(role)
  return ROLE_DEFINITIONS.find(r => r.code === code) || ROLE_DEFINITIONS[ROLE_DEFINITIONS.length - 1]
}

export function hasPermission(user, permission) {
  if (!user) return false
  if (Array.isArray(user.permissions) && user.permissions.length > 0) {
    return user.permissions.includes(permission)
  }
  return getRoleInfo(user.role).permissions.includes(permission)
}

export const PERMISSION_LABELS = {
  'orders:write': 'Create & edit orders',
  'orders:delete': 'Delete orders',
  'suppliers:write': 'Create & edit suppliers',
  'suppliers:delete': 'Delete suppliers',
  'requisitions:write': 'Create & edit requisitions',
  'requisitions:approve': 'Approve / reject requisitions',
  'requisitions:delete': 'Delete requisitions',
  'users:view': 'View users & roles',
  'users:manage': 'Manage users',
}
