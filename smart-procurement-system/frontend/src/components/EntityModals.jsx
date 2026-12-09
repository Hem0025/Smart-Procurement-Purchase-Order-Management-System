import { useEffect, useState } from 'react'
import { Field, Modal, inputCls } from './CrudModal'
import { ROLE_DEFINITIONS, normalizeRole } from '../roles'

const todayIso = () => new Date().toISOString().slice(0, 10)

export function OrderModal({ open, initial, suppliers, onSave, onClose, busy }) {
  const [form, setForm] = useState({
    orderNumber: '',
    supplier: '',
    orderDate: todayIso(),
    amount: '',
    itemCount: 1,
    status: 'Pending',
  })

  useEffect(() => {
    if (!open) return
    if (initial) {
      setForm({
        orderNumber: initial.orderNumber || '',
        supplier: initial.supplier || '',
        orderDate: initial.rawDate || todayIso(),
        amount: String(initial.amount ?? ''),
        itemCount: initial.items ?? 1,
        status: initial.status || 'Pending',
      })
    } else {
      setForm({
        orderNumber: '',
        supplier: suppliers[0]?.name || '',
        orderDate: todayIso(),
        amount: '',
        itemCount: 1,
        status: 'Pending',
      })
    }
  }, [open, initial, suppliers])

  const submit = e => {
    e.preventDefault()
    if (!form.supplier.trim()) return
    onSave({
      orderNumber: form.orderNumber.trim(),
      supplier: form.supplier.trim(),
      orderDate: form.orderDate || todayIso(),
      amount: Number(form.amount) || 0,
      itemCount: Math.max(0, parseInt(form.itemCount, 10) || 0),
      status: form.status,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit purchase order' : 'Create purchase order'}
      subtitle={initial ? `Updating ${initial.orderNumber}` : 'Add a new purchase order to the procurement ledger.'}
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Order number">
            <input
              className={inputCls}
              value={form.orderNumber}
              onChange={e => setForm(f => ({ ...f, orderNumber: e.target.value }))}
              placeholder="Auto-generated if blank"
            />
          </Field>
          <Field label="Order date" required>
            <input
              type="date"
              required
              className={inputCls}
              value={form.orderDate}
              onChange={e => setForm(f => ({ ...f, orderDate: e.target.value }))}
            />
          </Field>
        </div>

        <Field label="Supplier" required>
          <input
            required
            list="supplier-options"
            className={inputCls}
            value={form.supplier}
            onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))}
            placeholder="Select or enter supplier name"
          />
          <datalist id="supplier-options">
            {suppliers.map(s => <option key={s.id ?? s.name} value={s.name} />)}
          </datalist>
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Amount (INR)" required>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              className={inputCls}
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              placeholder="50000"
            />
          </Field>
          <Field label="Items">
            <input
              type="number"
              min="0"
              className={inputCls}
              value={form.itemCount}
              onChange={e => setForm(f => ({ ...f, itemCount: e.target.value }))}
            />
          </Field>
          <Field label="Status">
            <select
              className={inputCls}
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
            >
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Delivered">Delivered</option>
              <option value="Rejected">Rejected</option>
            </select>
          </Field>
        </div>

        <ModalActions onClose={onClose} busy={busy} submitLabel={initial ? 'Save changes' : 'Create order'} />
      </form>
    </Modal>
  )
}

export function SupplierModal({ open, initial, onSave, onClose, busy }) {
  const [form, setForm] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    category: 'General',
    status: 'Active',
  })

  useEffect(() => {
    if (!open) return
    if (initial) {
      setForm({
        name: initial.name || '',
        contactPerson: initial.contactPerson || '',
        email: initial.email || '',
        phone: initial.phone || '',
        category: initial.category || 'General',
        status: initial.status || 'Active',
      })
    } else {
      setForm({ name: '', contactPerson: '', email: '', phone: '', category: 'General', status: 'Active' })
    }
  }, [open, initial])

  const submit = e => {
    e.preventDefault()
    if (!form.name.trim()) return
    onSave({
      name: form.name.trim(),
      contactPerson: form.contactPerson.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      category: form.category.trim() || 'General',
      status: form.status,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit supplier' : 'Add supplier'}
      subtitle="Maintain vendor contact details and onboarding status."
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Supplier name" required>
          <input
            required
            className={inputCls}
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Apex Industrial Supplies"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Contact person">
            <input
              className={inputCls}
              value={form.contactPerson}
              onChange={e => setForm(f => ({ ...f, contactPerson: e.target.value }))}
              placeholder="Rahul Sharma"
            />
          </Field>
          <Field label="Email">
            <input
              type="email"
              className={inputCls}
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="sales@supplier.example"
            />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Phone">
            <input
              className={inputCls}
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="9000000001"
            />
          </Field>
          <Field label="Category">
            <input
              className={inputCls}
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              placeholder="Industrial"
            />
          </Field>
          <Field label="Status">
            <select
              className={inputCls}
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
            >
              <option value="Active">Active</option>
              <option value="Review">Review</option>
              <option value="Inactive">Inactive</option>
            </select>
          </Field>
        </div>
        <ModalActions onClose={onClose} busy={busy} submitLabel={initial ? 'Save changes' : 'Add supplier'} />
      </form>
    </Modal>
  )
}

export function RequisitionModal({ open, initial, onSave, onClose, busy }) {
  const [form, setForm] = useState({
    reqNumber: '',
    title: '',
    requester: '',
    amount: '',
    requestedDate: todayIso(),
    status: 'Pending',
  })

  useEffect(() => {
    if (!open) return
    if (initial) {
      setForm({
        reqNumber: initial.reqNumber || '',
        title: initial.title || '',
        requester: initial.requester || '',
        amount: String(initial.amount ?? ''),
        requestedDate: initial.rawDate || todayIso(),
        status: initial.status || 'Pending',
      })
    } else {
      setForm({ reqNumber: '', title: '', requester: '', amount: '', requestedDate: todayIso(), status: 'Pending' })
    }
  }, [open, initial])

  const submit = e => {
    e.preventDefault()
    if (!form.title.trim() || !form.requester.trim()) return
    onSave({
      reqNumber: form.reqNumber.trim(),
      title: form.title.trim(),
      requester: form.requester.trim(),
      amount: Number(form.amount) || 0,
      requestedDate: form.requestedDate || todayIso(),
      status: form.status,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit requisition' : 'New requisition'}
      subtitle="Submit or update a purchase requisition for approval."
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Title" required>
          <input
            required
            className={inputCls}
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="e.g. Laptop replacement batch"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Requester / Department" required>
            <input
              required
              className={inputCls}
              value={form.requester}
              onChange={e => setForm(f => ({ ...f, requester: e.target.value }))}
              placeholder="IT Department"
            />
          </Field>
          <Field label="Requisition number">
            <input
              className={inputCls}
              value={form.reqNumber}
              onChange={e => setForm(f => ({ ...f, reqNumber: e.target.value }))}
              placeholder="Auto-generated if blank"
            />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Estimated amount (INR)" required>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              className={inputCls}
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              placeholder="25000"
            />
          </Field>
          <Field label="Requested date">
            <input
              type="date"
              className={inputCls}
              value={form.requestedDate}
              onChange={e => setForm(f => ({ ...f, requestedDate: e.target.value }))}
            />
          </Field>
          <Field label="Status">
            <select
              className={inputCls}
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
            >
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </Field>
        </div>
        <ModalActions onClose={onClose} busy={busy} submitLabel={initial ? 'Save changes' : 'Create requisition'} />
      </form>
    </Modal>
  )
}

export function UserModal({ open, initial, onSave, onClose, busy }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'PROCUREMENT_OFFICER',
    status: 'Active',
  })

  useEffect(() => {
    if (!open) return
    if (initial) {
      setForm({
        name: initial.name || '',
        email: initial.email || '',
        password: '',
        role: normalizeRole(initial.role),
        status: initial.status || 'Active',
      })
    } else {
      setForm({ name: '', email: '', password: '', role: 'PROCUREMENT_OFFICER', status: 'Active' })
    }
  }, [open, initial])

  const submit = e => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) return
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      status: form.status,
    }
    if (form.password.trim()) {
      payload.passwordHash = form.password
    }
    onSave(payload)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit user' : 'Invite user'}
      subtitle="Manage workspace member profile, password, and role."
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name" required>
          <input
            required
            className={inputCls}
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Operations Manager"
          />
        </Field>
        <Field label="Email address" required>
          <input
            type="email"
            required
            className={inputCls}
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            placeholder="user@procura.example"
          />
        </Field>
        <Field label={initial ? 'New password (leave blank to keep current)' : 'Initial password (optional)'}>
          <input
            type="password"
            minLength={6}
            className={inputCls}
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            placeholder={initial ? '••••••••' : 'Defaults to Procura@123 if blank'}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Role">
            <select
              className={inputCls}
              value={form.role}
              onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
            >
              {ROLE_DEFINITIONS.map(r => (
                <option key={r.code} value={r.code}>{r.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select
              className={inputCls}
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
            >
              <option value="Active">Active</option>
              <option value="Invited">Invited</option>
              <option value="Inactive">Inactive</option>
            </select>
          </Field>
        </div>
        <ModalActions onClose={onClose} busy={busy} submitLabel={initial ? 'Save changes' : 'Send invite'} />
      </form>
    </Modal>
  )
}

function ModalActions({ onClose, busy, submitLabel }) {
  return (
    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
      <button
        type="button"
        onClick={onClose}
        disabled={busy}
        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={busy}
        className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-50"
      >
        {busy ? 'Saving...' : submitLabel}
      </button>
    </div>
  )
}
