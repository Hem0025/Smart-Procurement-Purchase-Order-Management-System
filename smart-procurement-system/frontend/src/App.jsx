import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ClipboardList, Truck, FileText, Users, Search,
  Bell, Menu, X, Plus, ArrowUpRight, ArrowDownRight, PackageCheck,
  Clock3, CircleDollarSign, ShoppingCart, ShieldCheck, Pencil, Trash2,
  Download, CheckCircle2, AlertCircle, LogOut
} from 'lucide-react'
import { TOKEN_KEY, USER_KEY, authApi, ordersApi, requisitionsApi, suppliersApi, usersApi } from './api'
import { AuthScreen } from './components/AuthPages'
import { ConfirmModal } from './components/CrudModal'
import { OrderModal, RequisitionModal, SupplierModal, UserModal } from './components/EntityModals'
import { PERMISSION_LABELS, ROLE_DEFINITIONS, getRoleInfo, hasPermission, normalizeRole } from './roles'

const initialOrders = [
  { id: 1, orderNumber: 'PO-2026-0142', supplier: 'Apex Industrial Supplies', rawDate: '2026-11-22', amount: 84500, status: 'Pending', items: 12 },
  { id: 2, orderNumber: 'PO-2026-0141', supplier: 'Nova Office Solutions', rawDate: '2026-11-21', amount: 32600, status: 'Approved', items: 8 },
  { id: 3, orderNumber: 'PO-2026-0140', supplier: 'Vertex Technologies', rawDate: '2026-11-20', amount: 126000, status: 'Delivered', items: 5 },
  { id: 4, orderNumber: 'PO-2026-0139', supplier: 'Greenline Packaging', rawDate: '2026-11-19', amount: 18400, status: 'Rejected', items: 4 },
]

const initialSuppliers = [
  { id: 1, name: 'Apex Industrial Supplies', contactPerson: 'Rahul Sharma', email: 'sales@apex.example', phone: '9000000001', category: 'Industrial', status: 'Active' },
  { id: 2, name: 'Nova Office Solutions', contactPerson: 'Priya Nair', email: 'hello@nova.example', phone: '9000000002', category: 'Office supplies', status: 'Active' },
  { id: 3, name: 'Vertex Technologies', contactPerson: 'Arun Kumar', email: 'orders@vertex.example', phone: '9000000003', category: 'IT equipment', status: 'Active' },
  { id: 4, name: 'Greenline Packaging', contactPerson: 'Meera Das', email: 'team@greenline.example', phone: '9000000004', category: 'Packaging', status: 'Review' },
]

const initialRequisitions = [
  { id: 1, reqNumber: 'REQ-2026-0088', title: 'Laptop replacement batch', requester: 'IT Department', amount: 245000, rawDate: '2026-11-22', status: 'Pending' },
  { id: 2, reqNumber: 'REQ-2026-0087', title: 'Office stationery', requester: 'Administration', amount: 18500, rawDate: '2026-11-21', status: 'Pending' },
  { id: 3, reqNumber: 'REQ-2026-0086', title: 'Warehouse safety kits', requester: 'Operations', amount: 42000, rawDate: '2026-11-20', status: 'Approved' },
]

const initialUsers = [
  { id: 1, name: 'Admin User', email: 'admin@procura.example', role: 'ADMIN', status: 'Active', demoPassword: 'Admin@123' },
  { id: 2, name: 'Operations Manager', email: 'manager@procura.example', role: 'MANAGER', status: 'Active', demoPassword: 'Manager@123' },
  { id: 3, name: 'Procurement Officer', email: 'buyer@procura.example', role: 'PROCUREMENT_OFFICER', status: 'Active', demoPassword: 'Buyer@123' },
  { id: 4, name: 'Finance Reviewer', email: 'finance@procura.example', role: 'FINANCE_REVIEWER', status: 'Active', demoPassword: 'Finance@123' },
  { id: 5, name: 'Department Requester', email: 'requester@procura.example', role: 'REQUESTER', status: 'Active', demoPassword: 'User@123' },
]

const nav = [
  { label: 'Overview', path: '/', icon: LayoutDashboard },
  { label: 'Requisitions', path: '/requisitions', icon: ClipboardList },
  { label: 'Purchase Orders', path: '/orders', icon: FileText },
  { label: 'Suppliers', path: '/suppliers', icon: Truck },
  { label: 'Users & Roles', path: '/users', icon: Users, permission: 'users:view' },
]

const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)
const formatDate = iso => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—')
const initials = name => (name || 'U').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')

const mapOrderFromApi = o => ({
  id: o.id,
  orderNumber: o.orderNumber || `PO-${o.id}`,
  supplier: o.supplier,
  rawDate: o.orderDate || '',
  amount: o.amount ?? 0,
  status: o.status || 'Pending',
  items: o.itemCount ?? 0,
})

const mapRequisitionFromApi = r => ({
  id: r.id,
  reqNumber: r.reqNumber || `REQ-${r.id}`,
  title: r.title,
  requester: r.requester,
  amount: r.amount ?? 0,
  rawDate: r.requestedDate || '',
  status: r.status || 'Pending',
})

const extractErrorMessage = err =>
  err?.response?.data?.message || err?.response?.data?.error || err?.message || 'Request failed'

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState(readStoredUser)
  const [roles, setRoles] = useState(ROLE_DEFINITIONS)
  const [orders, setOrders] = useState(initialOrders)
  const [suppliers, setSuppliers] = useState(initialSuppliers)
  const [requisitions, setRequisitions] = useState(initialRequisitions)
  const [users, setUsers] = useState(initialUsers)
  const [apiConnected, setApiConnected] = useState(false)

  const [orderQuery, setOrderQuery] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('All')
  const [supplierQuery, setSupplierQuery] = useState('')
  const [reqQuery, setReqQuery] = useState('')
  const [userQuery, setUserQuery] = useState('')

  const [modal, setModal] = useState({ type: null, item: null })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)

  const location = useLocation()
  const navigate = useNavigate()

  const showToast = useCallback((text, kind = 'success') => {
    setToast({ id: Date.now(), text, kind })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  const persistSession = (token, user) => {
    const roleInfo = getRoleInfo(user.role)
    const normalized = {
      ...user,
      role: roleInfo.code,
      roleLabel: user.roleLabel || roleInfo.label,
      permissions: user.permissions || roleInfo.permissions,
    }
    if (token) localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(normalized))
    setCurrentUser(normalized)
  }

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setCurrentUser(null)
  }, [])

  useEffect(() => {
    let active = true
    authApi.roles().then(list => {
      if (active && Array.isArray(list) && list.length > 0) {
        setRoles(list.map(r => ({
          ...getRoleInfo(r.code),
          ...r,
        })))
      }
    }).catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!currentUser) return undefined
    let active = true
    const token = localStorage.getItem(TOKEN_KEY)

    const loadWorkspaceData = async () => {
      if (token && token !== 'demo-token') {
        try {
          const me = await authApi.me()
          if (!active) return
          persistSession(token, me)
        } catch (err) {
          if (!active) return
          if (err?.response?.status === 401) {
            clearSession()
            navigate('/signin', { replace: true })
            return
          }
        }
      }

      const canViewUsers = hasPermission(currentUser, 'users:view')
      const [oRes, sRes, rRes, uRes] = await Promise.allSettled([
        ordersApi.list(),
        suppliersApi.list(),
        requisitionsApi.list(),
        canViewUsers ? usersApi.list() : Promise.resolve(null),
      ])

      if (!active) return
      let anyConnected = false
      if (oRes.status === 'fulfilled' && Array.isArray(oRes.value)) {
        setOrders(oRes.value.map(mapOrderFromApi))
        anyConnected = true
      }
      if (sRes.status === 'fulfilled' && Array.isArray(sRes.value)) {
        setSuppliers(sRes.value)
        anyConnected = true
      }
      if (rRes.status === 'fulfilled' && Array.isArray(rRes.value)) {
        setRequisitions(rRes.value.map(mapRequisitionFromApi))
        anyConnected = true
      }
      if (uRes.status === 'fulfilled' && Array.isArray(uRes.value)) {
        setUsers(uRes.value)
        anyConnected = true
      }
      setApiConnected(anyConnected)
    }

    loadWorkspaceData()
    return () => { active = false }
  }, [currentUser?.email, currentUser?.role, clearSession, navigate])

  const handleSignIn = async ({ email, password }) => {
    try {
      const data = await authApi.login({ email, password })
      persistSession(data.token, data.user)
      setApiConnected(true)
      showToast(`Signed in as ${data.user.name}`)
      navigate('/', { replace: true })
    } catch (err) {
      if (err?.response) {
        throw new Error(extractErrorMessage(err))
      }
      const match = users.find(u => u.email.toLowerCase() === email.toLowerCase())
      const expectedPassword = match?.demoPassword || 'Procura@123'
      if (!match || password !== expectedPassword) {
        throw new Error('Invalid email or password (backend offline: use quick-fill demo credentials)')
      }
      if (match.status === 'Inactive') {
        throw new Error('User account is inactive')
      }
      persistSession('demo-token', match)
      setApiConnected(false)
      showToast(`Signed in locally as ${match.name}`)
      navigate('/', { replace: true })
    }
  }

  const handleSignUp = async ({ name, email, password, role }) => {
    try {
      const data = await authApi.signup({ name, email, password, role })
      persistSession(data.token, data.user)
      setApiConnected(true)
      showToast(`Welcome, ${data.user.name}`)
      navigate('/', { replace: true })
    } catch (err) {
      if (err?.response) {
        throw new Error(extractErrorMessage(err))
      }
      const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase())
      if (exists) {
        throw new Error('An account with this email already exists')
      }
      const created = {
        id: Date.now(),
        name,
        email: email.toLowerCase(),
        role: normalizeRole(role),
        status: 'Active',
        demoPassword: password,
      }
      setUsers(old => [created, ...old])
      persistSession('demo-token', created)
      setApiConnected(false)
      showToast(`Account created locally for ${created.name}`)
      navigate('/', { replace: true })
    }
  }

  const handleSignOut = () => {
    clearSession()
    showToast('Signed out')
    navigate('/signin', { replace: true })
  }

  const saveOrder = async payload => {
    setBusy(true)
    try {
      if (modal.item) {
        if (apiConnected) {
          const updated = mapOrderFromApi(await ordersApi.update(modal.item.id, payload))
          setOrders(old => old.map(o => (o.id === modal.item.id ? updated : o)))
        } else {
          setOrders(old => old.map(o => (o.id === modal.item.id
            ? { ...o, ...payload, orderNumber: payload.orderNumber || o.orderNumber, rawDate: payload.orderDate, items: payload.itemCount }
            : o)))
        }
        showToast('Purchase order updated')
      } else {
        if (apiConnected) {
          const created = mapOrderFromApi(await ordersApi.create(payload))
          setOrders(old => [created, ...old])
        } else {
          const created = {
            id: Date.now(),
            orderNumber: payload.orderNumber || `PO-${Date.now().toString().slice(-6)}`,
            supplier: payload.supplier,
            rawDate: payload.orderDate,
            amount: payload.amount,
            status: payload.status,
            items: payload.itemCount,
          }
          setOrders(old => [created, ...old])
        }
        showToast('Purchase order created')
      }
      setModal({ type: null, item: null })
    } catch (err) {
      showToast(extractErrorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }

  const saveSupplier = async payload => {
    setBusy(true)
    try {
      if (modal.item) {
        if (apiConnected) {
          const updated = await suppliersApi.update(modal.item.id, payload)
          setSuppliers(old => old.map(s => (s.id === modal.item.id ? updated : s)))
        } else {
          setSuppliers(old => old.map(s => (s.id === modal.item.id ? { ...s, ...payload } : s)))
        }
        showToast('Supplier updated')
      } else {
        if (apiConnected) {
          const created = await suppliersApi.create(payload)
          setSuppliers(old => [created, ...old])
        } else {
          setSuppliers(old => [{ id: Date.now(), ...payload }, ...old])
        }
        showToast('Supplier added')
      }
      setModal({ type: null, item: null })
    } catch (err) {
      showToast(extractErrorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }

  const saveRequisition = async payload => {
    setBusy(true)
    try {
      if (modal.item) {
        if (apiConnected) {
          const updated = mapRequisitionFromApi(await requisitionsApi.update(modal.item.id, payload))
          setRequisitions(old => old.map(r => (r.id === modal.item.id ? updated : r)))
        } else {
          setRequisitions(old => old.map(r => (r.id === modal.item.id
            ? { ...r, ...payload, reqNumber: payload.reqNumber || r.reqNumber, rawDate: payload.requestedDate }
            : r)))
        }
        showToast('Requisition updated')
      } else {
        if (apiConnected) {
          const created = mapRequisitionFromApi(await requisitionsApi.create(payload))
          setRequisitions(old => [created, ...old])
        } else {
          setRequisitions(old => [{
            id: Date.now(),
            reqNumber: payload.reqNumber || `REQ-${Date.now().toString().slice(-6)}`,
            title: payload.title,
            requester: payload.requester,
            amount: payload.amount,
            rawDate: payload.requestedDate,
            status: payload.status,
          }, ...old])
        }
        showToast('Requisition created')
      }
      setModal({ type: null, item: null })
    } catch (err) {
      showToast(extractErrorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }

  const updateRequisitionStatus = async (req, status) => {
    const payload = {
      reqNumber: req.reqNumber,
      title: req.title,
      requester: req.requester,
      amount: req.amount,
      requestedDate: req.rawDate || undefined,
      status,
    }
    try {
      if (apiConnected) {
        const updated = mapRequisitionFromApi(await requisitionsApi.update(req.id, payload))
        setRequisitions(old => old.map(r => (r.id === req.id ? updated : r)))
      } else {
        setRequisitions(old => old.map(r => (r.id === req.id ? { ...r, status } : r)))
      }
      showToast(`Requisition ${status.toLowerCase()}`)
    } catch (err) {
      showToast(extractErrorMessage(err), 'error')
    }
  }

  const saveUser = async payload => {
    setBusy(true)
    try {
      if (modal.item) {
        if (apiConnected) {
          const updated = await usersApi.update(modal.item.id, payload)
          setUsers(old => old.map(u => (u.id === modal.item.id ? updated : u)))
        } else {
          setUsers(old => old.map(u => (u.id === modal.item.id
            ? { ...u, ...payload, demoPassword: payload.passwordHash || u.demoPassword }
            : u)))
        }
        showToast('User updated')
      } else {
        if (apiConnected) {
          const created = await usersApi.create(payload)
          setUsers(old => [created, ...old])
        } else {
          setUsers(old => [{ id: Date.now(), ...payload, demoPassword: payload.passwordHash || 'Procura@123' }, ...old])
        }
        showToast('User invited')
      }
      setModal({ type: null, item: null })
    } catch (err) {
      showToast(extractErrorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setBusy(true)
    const { type, item } = deleteTarget
    try {
      if (type === 'order') {
        if (apiConnected) await ordersApi.remove(item.id)
        setOrders(old => old.filter(o => o.id !== item.id))
        showToast('Purchase order deleted')
      } else if (type === 'supplier') {
        if (apiConnected) await suppliersApi.remove(item.id)
        setSuppliers(old => old.filter(s => s.id !== item.id))
        showToast('Supplier deleted')
      } else if (type === 'requisition') {
        if (apiConnected) await requisitionsApi.remove(item.id)
        setRequisitions(old => old.filter(r => r.id !== item.id))
        showToast('Requisition deleted')
      } else if (type === 'user') {
        if (apiConnected) await usersApi.remove(item.id)
        setUsers(old => old.filter(u => u.id !== item.id))
        showToast('User removed')
      }
      setDeleteTarget(null)
    } catch (err) {
      showToast(extractErrorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }

  const visibleNav = useMemo(
    () => nav.filter(n => !n.permission || hasPermission(currentUser, n.permission)),
    [currentUser]
  )

  const title = visibleNav.find(n => n.path === location.pathname)?.label || 'Overview'
  const filteredOrders = useMemo(() => orders.filter(o => {
    const matchesStatus = orderStatusFilter === 'All' || o.status === orderStatusFilter
    const matchesQuery = `${o.orderNumber} ${o.supplier} ${o.status}`.toLowerCase().includes(orderQuery.toLowerCase())
    return matchesStatus && matchesQuery
  }), [orders, orderQuery, orderStatusFilter])

  const filteredSuppliers = useMemo(() => suppliers.filter(s =>
    `${s.name} ${s.contactPerson || ''} ${s.email || ''} ${s.category || ''} ${s.status}`.toLowerCase().includes(supplierQuery.toLowerCase())
  ), [suppliers, supplierQuery])

  const filteredRequisitions = useMemo(() => requisitions.filter(r =>
    `${r.reqNumber} ${r.title} ${r.requester} ${r.status}`.toLowerCase().includes(reqQuery.toLowerCase())
  ), [requisitions, reqQuery])

  const filteredUsers = useMemo(() => users.filter(u =>
    `${u.name} ${u.email} ${getRoleInfo(u.role).label} ${u.status}`.toLowerCase().includes(userQuery.toLowerCase())
  ), [users, userQuery])

  if (!currentUser) {
    return (
      <>
        <Routes>
          <Route path="/signin" element={<AuthScreen mode="signin" roles={roles} onSignIn={handleSignIn} onSignUp={handleSignUp} />} />
          <Route path="/signup" element={<AuthScreen mode="signup" roles={roles} onSignIn={handleSignIn} onSignUp={handleSignUp} />} />
          <Route path="*" element={<Navigate to="/signin" replace />} />
        </Routes>
        <ToastBanner toast={toast} />
      </>
    )
  }

  if (location.pathname === '/signin' || location.pathname === '/signup') {
    return <Navigate to="/" replace />
  }

  const currentRoleInfo = getRoleInfo(currentUser.role)
  const perms = {
    ordersWrite: hasPermission(currentUser, 'orders:write'),
    ordersDelete: hasPermission(currentUser, 'orders:delete'),
    suppliersWrite: hasPermission(currentUser, 'suppliers:write'),
    suppliersDelete: hasPermission(currentUser, 'suppliers:delete'),
    requisitionsWrite: hasPermission(currentUser, 'requisitions:write'),
    requisitionsApprove: hasPermission(currentUser, 'requisitions:approve'),
    requisitionsDelete: hasPermission(currentUser, 'requisitions:delete'),
    usersView: hasPermission(currentUser, 'users:view'),
    usersManage: hasPermission(currentUser, 'users:manage'),
  }

  return (
    <div className="min-h-screen bg-mist">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy text-white transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500"><ShoppingCart size={21} /></div>
          <div>
            <div className="text-lg font-bold tracking-wide">Procura</div>
            <div className="text-[10px] uppercase tracking-[.2em] text-blue-200">Smart Procurement</div>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <div className="px-4 pt-7 text-[10px] font-semibold uppercase tracking-[.18em] text-slate-400">Workspace</div>
        <nav className="mt-3 flex-1 space-y-1 px-3">
          {visibleNav.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/30' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
            >
              <Icon size={18} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="m-4 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={17} className="text-emerald-300" /> {currentRoleInfo.label}</div>
          <p className="mt-2 text-xs leading-5 text-slate-400">{currentRoleInfo.description}</p>
        </div>
        <div className="flex items-center justify-between border-t border-white/10 p-4 text-xs text-slate-400">
          <span>© 2026 Procura · v1.0</span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>

      {mobileOpen && <button className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />}

      <main className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu /></button>
            <div>
              <div className="text-xs text-slate-500">Procurement workspace / {title}</div>
              <h1 className="text-xl font-bold text-ink">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`hidden rounded-full px-3 py-1 text-xs sm:inline-flex ${apiConnected ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
              <span className="mr-2">●</span>{apiConnected ? 'Connected to API' : 'Demo data'}
            </span>
            <button className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100" aria-label="Notifications">
              <Bell size={19} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
            </button>
            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                {initials(currentUser.name)}
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-semibold">{currentUser.name}</div>
                <div className="text-[11px] text-slate-500">{currentRoleInfo.label}</div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                aria-label="Sign out"
                className="ml-1 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-4 md:p-8">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  currentUser={currentUser}
                  orders={orders}
                  requisitions={requisitions}
                  suppliers={suppliers}
                  perms={perms}
                  onCreateOrder={() => setModal({ type: 'order', item: null })}
                  onEditOrder={item => setModal({ type: 'order', item })}
                  onDeleteOrder={item => setDeleteTarget({ type: 'order', item, label: item.orderNumber })}
                  onApprove={updateRequisitionStatus}
                />
              }
            />
            <Route
              path="/orders"
              element={
                <Orders
                  orders={filteredOrders}
                  query={orderQuery}
                  setQuery={setOrderQuery}
                  statusFilter={orderStatusFilter}
                  setStatusFilter={setOrderStatusFilter}
                  canWrite={perms.ordersWrite}
                  canDelete={perms.ordersDelete}
                  onAdd={() => setModal({ type: 'order', item: null })}
                  onEdit={item => setModal({ type: 'order', item })}
                  onDelete={item => setDeleteTarget({ type: 'order', item, label: item.orderNumber })}
                />
              }
            />
            <Route
              path="/requisitions"
              element={
                <Requisitions
                  rows={filteredRequisitions}
                  query={reqQuery}
                  setQuery={setReqQuery}
                  canWrite={perms.requisitionsWrite}
                  canApprove={perms.requisitionsApprove}
                  canDelete={perms.requisitionsDelete}
                  onAdd={() => setModal({ type: 'requisition', item: null })}
                  onEdit={item => setModal({ type: 'requisition', item })}
                  onDelete={item => setDeleteTarget({ type: 'requisition', item, label: item.title })}
                  onUpdateStatus={updateRequisitionStatus}
                />
              }
            />
            <Route
              path="/suppliers"
              element={
                <Suppliers
                  rows={filteredSuppliers}
                  query={supplierQuery}
                  setQuery={setSupplierQuery}
                  canWrite={perms.suppliersWrite}
                  canDelete={perms.suppliersDelete}
                  onAdd={() => setModal({ type: 'supplier', item: null })}
                  onEdit={item => setModal({ type: 'supplier', item })}
                  onDelete={item => setDeleteTarget({ type: 'supplier', item, label: item.name })}
                />
              }
            />
            <Route
              path="/users"
              element={
                perms.usersView ? (
                  <UsersPage
                    rows={filteredUsers}
                    roles={roles}
                    query={userQuery}
                    setQuery={setUserQuery}
                    canManage={perms.usersManage}
                    onAdd={() => setModal({ type: 'user', item: null })}
                    onEdit={item => setModal({ type: 'user', item })}
                    onDelete={item => setDeleteTarget({ type: 'user', item, label: item.name })}
                  />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <footer className="mt-10 border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
            Procura Smart Procurement System · Built with React, Vite, Tailwind CSS and Spring Boot
          </footer>
        </div>
      </main>

      <OrderModal
        open={modal.type === 'order'}
        initial={modal.item}
        suppliers={suppliers}
        onSave={saveOrder}
        onClose={() => setModal({ type: null, item: null })}
        busy={busy}
      />
      <SupplierModal
        open={modal.type === 'supplier'}
        initial={modal.item}
        onSave={saveSupplier}
        onClose={() => setModal({ type: null, item: null })}
        busy={busy}
      />
      <RequisitionModal
        open={modal.type === 'requisition'}
        initial={modal.item}
        onSave={saveRequisition}
        onClose={() => setModal({ type: null, item: null })}
        busy={busy}
      />
      <UserModal
        open={modal.type === 'user'}
        initial={modal.item}
        onSave={saveUser}
        onClose={() => setModal({ type: null, item: null })}
        busy={busy}
      />
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Confirm deletion"
        message={deleteTarget ? `Are you sure you want to delete "${deleteTarget.label}"? This action cannot be undone.` : ''}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
        busy={busy}
      />

      <ToastBanner toast={toast} />
    </div>
  )
}

function ToastBanner({ toast }) {
  if (!toast) return null
  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${
        toast.kind === 'error' ? 'bg-rose-600 text-white' : 'bg-navy text-white'
      }`}
    >
      {toast.kind === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} className="text-emerald-400" />}
      <span>{toast.text}</span>
    </div>
  )
}

function PageIntro({ eyebrow, heading, description, action }) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-blue-600">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-bold text-ink">{heading}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  )
}

function Stat({ label, value, change, positive, icon: Icon, tint }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-ink">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${tint}`}><Icon size={20} /></div>
      </div>
      <div className="mt-4 flex items-center gap-1 text-xs">
        <span className={positive ? 'text-emerald-600' : 'text-rose-600'}>
          {positive ? <ArrowUpRight size={14} className="inline" /> : <ArrowDownRight size={14} className="inline" />} {change}
        </span>
        <span className="text-slate-400">vs last month</span>
      </div>
    </div>
  )
}

function Status({ value }) {
  const styles = {
    Pending: 'bg-amber-50 text-amber-700 ring-amber-600/10',
    Approved: 'bg-blue-50 text-blue-700 ring-blue-600/10',
    Delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
    Rejected: 'bg-rose-50 text-rose-700 ring-rose-600/10',
    Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
    Review: 'bg-amber-50 text-amber-700 ring-amber-600/10',
    Invited: 'bg-blue-50 text-blue-700 ring-blue-600/10',
    Inactive: 'bg-slate-100 text-slate-600 ring-slate-300',
  }
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[value] || 'bg-slate-100 text-slate-600 ring-slate-300'}`}>
      {value}
    </span>
  )
}

function RoleBadge({ role }) {
  const info = getRoleInfo(role)
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${info.badgeClass}`}>
      {info.label}
    </span>
  )
}

function ActionButtons({ onEdit, onDelete, label, canEdit = true, canDelete = true }) {
  if (!canEdit && !canDelete) return null
  return (
    <div className="flex items-center justify-end gap-1">
      {canEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${label}`}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
        >
          <Pencil size={15} />
        </button>
      )}
      {canDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${label}`}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 size={15} />
        </button>
      )}
    </div>
  )
}

function Dashboard({ currentUser, orders, requisitions, suppliers, perms, onCreateOrder, onEditOrder, onDeleteOrder, onApprove }) {
  const pendingReqs = requisitions.filter(r => r.status === 'Pending')
  const approvedReqs = requisitions.filter(r => r.status === 'Approved').length
  const rejectedReqs = requisitions.filter(r => r.status === 'Rejected').length
  const totalReq = Math.max(1, requisitions.length)
  const totalSpend = orders.filter(o => o.status !== 'Rejected').reduce((sum, o) => sum + (Number(o.amount) || 0), 0)
  const activeSuppliers = suppliers.filter(s => s.status === 'Active').length
  const roleInfo = getRoleInfo(currentUser.role)

  return (
    <>
      <PageIntro
        eyebrow={`${roleInfo.label} workspace`}
        heading={`Welcome back, ${currentUser.name}`}
        description="Here’s what’s happening across your procurement operations today."
        action={
          perms.ordersWrite && (
            <button
              onClick={onCreateOrder}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
            >
              <Plus size={17} /> Create purchase order
            </button>
          )
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total order value" value={money(totalSpend)} change="12.8%" positive icon={CircleDollarSign} tint="bg-blue-50 text-blue-600" />
        <Stat label="Purchase orders" value={String(orders.length)} change="8.2%" positive icon={FileText} tint="bg-violet-50 text-violet-600" />
        <Stat label="Pending approvals" value={String(pendingReqs.length)} change="3.1%" positive={false} icon={Clock3} tint="bg-amber-50 text-amber-600" />
        <Stat label="Active suppliers" value={String(activeSuppliers)} change="5.4%" positive icon={Truck} tint="bg-emerald-50 text-emerald-600" />
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-ink">Spend overview</h3>
              <p className="mt-1 text-xs text-slate-500">Procurement spend over the last 6 months</p>
            </div>
            <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
              <option>Last 6 months</option>
              <option>This year</option>
            </select>
          </div>
          <div className="mt-7 flex h-52 items-end justify-between gap-3 border-b border-slate-100 px-2">
            {[42, 58, 48, 76, 62, 91, 70, 84, 64, 96, 77, 88].map((h, i) => (
              <div key={i} className="flex h-full flex-1 flex-col justify-end">
                <div className={`rounded-t-md ${i === 9 ? 'bg-blue-600' : 'bg-blue-100'}`} style={{ height: `${h}%` }} />
                <span className="mt-2 text-center text-[10px] text-slate-400">{['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'][Math.floor(i / 2)]}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Monthly spend trend</span>
            <span className="font-semibold text-emerald-600">↑ 12.8% from previous period</span>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-ink">Approval pipeline</h3>
              <p className="mt-1 text-xs text-slate-500">Requisitions requiring attention</p>
            </div>
            <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">{pendingReqs.length} pending</span>
          </div>
          <div className="mt-6 space-y-5">
            {[
              { label: 'Pending review', n: pendingReqs.length, p: Math.round((pendingReqs.length / totalReq) * 100), c: 'bg-amber-400' },
              { label: 'Approved', n: approvedReqs, p: Math.round((approvedReqs / totalReq) * 100), c: 'bg-blue-500' },
              { label: 'Rejected', n: rejectedReqs, p: Math.round((rejectedReqs / totalReq) * 100), c: 'bg-rose-400' },
            ].map(x => (
              <div key={x.label}>
                <div className="mb-2 flex justify-between text-sm"><span className="text-slate-600">{x.label}</span><b>{x.n}</b></div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${x.c}`} style={{ width: `${x.p}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="mt-7 rounded-xl bg-blue-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-900"><PackageCheck size={17} /> Keep procurement moving</div>
            <p className="mt-1 text-xs leading-5 text-blue-700">Review pending requisitions to avoid delays in purchase order creation.</p>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft md:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-ink">Recent purchase orders</h3>
            <p className="mt-1 text-xs text-slate-500">Latest activity from your procurement team</p>
          </div>
          <NavLink to="/orders" className="text-sm font-semibold text-blue-600 hover:text-blue-800">View all →</NavLink>
        </div>
        <OrderTable orders={orders.slice(0, 4)} canWrite={perms.ordersWrite} canDelete={perms.ordersDelete} onEdit={onEditOrder} onDelete={onDeleteOrder} />
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft md:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-ink">Pending requisitions</h3>
            <p className="mt-1 text-xs text-slate-500">Quick actions for manager approvals</p>
          </div>
          <NavLink to="/requisitions" className="text-sm font-semibold text-blue-600">Manage →</NavLink>
        </div>
        <div className="space-y-3">
          {pendingReqs.map(r => (
            <div key={r.id} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-xs text-slate-400">{r.reqNumber} · {r.requester}</div>
                <div className="mt-1 text-sm font-semibold">{r.title}</div>
                <div className="mt-1 text-xs text-slate-500">{money(r.amount)}</div>
              </div>
              {perms.requisitionsApprove ? (
                <div className="flex gap-2">
                  <button onClick={() => onApprove(r, 'Approved')} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">Approve</button>
                  <button onClick={() => onApprove(r, 'Rejected')} className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100">Reject</button>
                </div>
              ) : (
                <Status value={r.status} />
              )}
            </div>
          ))}
          {pendingReqs.length === 0 && <p className="py-4 text-center text-sm text-slate-400">No pending requisitions.</p>}
        </div>
      </section>
    </>
  )
}

function OrderTable({ orders, canWrite, canDelete, onEdit, onDelete }) {
  const showActions = canWrite || canDelete
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
            <th className="pb-3 font-semibold">Order ID</th>
            <th className="pb-3 font-semibold">Supplier</th>
            <th className="pb-3 font-semibold">Date</th>
            <th className="pb-3 font-semibold">Items</th>
            <th className="pb-3 font-semibold">Amount</th>
            <th className="pb-3 font-semibold">Status</th>
            {showActions && <th className="pb-3 text-right font-semibold">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id} className="border-b border-slate-50 last:border-0">
              <td className="py-4 font-semibold text-blue-700">{o.orderNumber}</td>
              <td className="py-4 text-slate-700">{o.supplier}</td>
              <td className="py-4 text-slate-500">{formatDate(o.rawDate)}</td>
              <td className="py-4 text-slate-500">{o.items}</td>
              <td className="py-4 font-semibold">{money(o.amount)}</td>
              <td className="py-4"><Status value={o.status} /></td>
              {showActions && (
                <td className="py-4">
                  <ActionButtons label={o.orderNumber} canEdit={canWrite} canDelete={canDelete} onEdit={() => onEdit(o)} onDelete={() => onDelete(o)} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {orders.length === 0 && <p className="py-8 text-center text-sm text-slate-400">No purchase orders found.</p>}
    </div>
  )
}

function Orders({ orders, query, setQuery, statusFilter, setStatusFilter, canWrite, canDelete, onAdd, onEdit, onDelete }) {
  const exportCsv = () => {
    const header = ['Order Number', 'Supplier', 'Date', 'Items', 'Amount', 'Status']
    const rows = orders.map(o => [o.orderNumber, o.supplier, o.rawDate, o.items, o.amount, o.status])
    const csv = [header, ...rows]
      .map(r => r.map(cell => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'purchase-orders.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageIntro
        eyebrow="Procurement"
        heading="Purchase orders"
        description="Create, monitor and manage purchase orders across suppliers."
        action={
          canWrite && (
            <button onClick={onAdd} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              <Plus size={17} /> New purchase order
            </button>
          )
        }
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-slate-400" size={17} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by order, supplier or status..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-400"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400"
        >
          <option value="All">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Delivered">Delivered</option>
          <option value="Rejected">Rejected</option>
        </select>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
        >
          <Download size={16} /> Export
        </button>
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
        <OrderTable orders={orders} canWrite={canWrite} canDelete={canDelete} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </>
  )
}

function Requisitions({ rows, query, setQuery, canWrite, canApprove, canDelete, onAdd, onEdit, onDelete, onUpdateStatus }) {
  return (
    <>
      <PageIntro
        eyebrow="Workflow"
        heading="Requisitions"
        description="Create, review, update and approve purchase requests."
        action={
          canWrite && (
            <button onClick={onAdd} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              <Plus size={17} /> New requisition
            </button>
          )
        }
      />
      <div className="relative mb-4">
        <Search className="absolute left-3 top-3 text-slate-400" size={17} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search requisitions by number, title, requester or status..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-400"
        />
      </div>
      <div className="grid gap-4">
        {rows.map(r => (
          <div key={r.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:flex-row sm:items-center">
            <div>
              <div className="text-xs font-semibold text-blue-600">{r.reqNumber} · {formatDate(r.rawDate)}</div>
              <h3 className="mt-1 font-bold">{r.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{r.requester} · {money(r.amount)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Status value={r.status} />
              {canApprove && r.status === 'Pending' && (
                <>
                  <button onClick={() => onUpdateStatus(r, 'Approved')} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700">Approve</button>
                  <button onClick={() => onUpdateStatus(r, 'Rejected')} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50">Reject</button>
                </>
              )}
              <ActionButtons label={r.title} canEdit={canWrite} canDelete={canDelete} onEdit={() => onEdit(r)} onDelete={() => onDelete(r)} />
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">No requisitions found.</div>
        )}
      </div>
    </>
  )
}

function Suppliers({ rows, query, setQuery, canWrite, canDelete, onAdd, onEdit, onDelete }) {
  return (
    <>
      <PageIntro
        eyebrow="Vendor directory"
        heading="Suppliers"
        description="Maintain supplier contacts and monitor onboarding status."
        action={
          canWrite && (
            <button onClick={onAdd} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              <Plus size={17} /> Add supplier
            </button>
          )
        }
      />
      <div className="relative mb-4">
        <Search className="absolute left-3 top-3 text-slate-400" size={17} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search suppliers by name, contact, category or status..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-400"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(s => (
          <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex items-start justify-between">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 font-bold text-blue-700">{s.name.slice(0, 1).toUpperCase()}</div>
              <div className="flex items-center gap-2">
                <Status value={s.status} />
                <ActionButtons label={s.name} canEdit={canWrite} canDelete={canDelete} onEdit={() => onEdit(s)} onDelete={() => onDelete(s)} />
              </div>
            </div>
            <h3 className="mt-4 font-bold">{s.name}</h3>
            <p className="mt-1 text-xs text-slate-500">{s.category || 'General'}</p>
            <div className="mt-4 border-t border-slate-100 pt-3 text-sm">
              <p>{s.contactPerson || '—'}</p>
              <p className="mt-1 text-xs text-slate-500">{s.email || '—'}</p>
              {s.phone && <p className="mt-1 text-xs text-slate-400">{s.phone}</p>}
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">No suppliers found.</div>
        )}
      </div>
    </>
  )
}

function UsersPage({ rows, roles, query, setQuery, canManage, onAdd, onEdit, onDelete }) {
  return (
    <>
      <PageIntro
        eyebrow="Access control"
        heading="Users & roles"
        description="Manage workspace members and inspect role-based procurement permissions."
        action={
          canManage && (
            <button onClick={onAdd} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              <Plus size={17} /> Invite user
            </button>
          )
        }
      />
      <div className="relative mb-4">
        <Search className="absolute left-3 top-3 text-slate-400" size={17} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search users by name, email, role or status..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-400"
        />
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b text-xs uppercase text-slate-400">
                <th className="pb-3">User</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Status</th>
                {canManage && <th className="pb-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(u => (
                <tr key={u.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-4 font-semibold">{u.name}</td>
                  <td className="py-4 text-slate-500">{u.email}</td>
                  <td className="py-4"><RoleBadge role={u.role} /></td>
                  <td className="py-4"><Status value={u.status} /></td>
                  {canManage && (
                    <td className="py-4">
                      <ActionButtons label={u.name} onEdit={() => onEdit(u)} onDelete={() => onDelete(u)} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="py-8 text-center text-sm text-slate-400">No users found.</p>}
        </div>
      </div>

      <section className="mt-6">
        <h3 className="mb-3 text-base font-bold text-ink">Roles & permissions</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roles.map(r => (
            <div key={r.code} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between gap-2">
                <RoleBadge role={r.code} />
                <span className="text-[11px] font-mono text-slate-400">{r.code}</span>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">{r.description}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(r.permissions || []).map(p => (
                  <span key={p} className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                    {PERMISSION_LABELS[p] || p}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

export default App
