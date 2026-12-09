import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck, ShoppingCart, User } from 'lucide-react'
import { ROLE_DEFINITIONS, getRoleInfo } from '../roles'

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@procura.example', password: 'Admin@123', role: 'ADMIN' },
  { label: 'Manager', email: 'manager@procura.example', password: 'Manager@123', role: 'MANAGER' },
  { label: 'Buyer', email: 'buyer@procura.example', password: 'Buyer@123', role: 'PROCUREMENT_OFFICER' },
  { label: 'Finance', email: 'finance@procura.example', password: 'Finance@123', role: 'FINANCE_REVIEWER' },
  { label: 'Requester', email: 'requester@procura.example', password: 'User@123', role: 'REQUESTER' },
]

export function AuthScreen({ mode = 'signin', roles = ROLE_DEFINITIONS, onSignIn, onSignUp }) {
  const isSignUp = mode === 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('PROCUREMENT_OFFICER')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const selectedRole = getRoleInfo(role)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')

    if (isSignUp) {
      if (!name.trim()) {
        setError('Please enter your full name.')
        return
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
    }

    setBusy(true)
    try {
      if (isSignUp) {
        await onSignUp({ name: name.trim(), email: email.trim(), password, role })
      } else {
        await onSignIn({ email: email.trim(), password })
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please check your details.')
    } finally {
      setBusy(false)
    }
  }

  const fillDemo = account => {
    setError('')
    setEmail(account.email)
    setPassword(account.password)
  }

  return (
    <div className="flex min-h-screen bg-mist">
      <div className="hidden w-[44%] flex-col justify-between bg-navy p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-500">
            <ShoppingCart size={22} />
          </div>
          <div>
            <div className="text-xl font-bold tracking-wide">Procura</div>
            <div className="text-[10px] uppercase tracking-[.22em] text-blue-200">Smart Procurement</div>
          </div>
        </div>

        <div className="max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-blue-200">
            <ShieldCheck size={15} className="text-emerald-300" /> Role-Based Access Control
          </div>
          <h1 className="text-3xl font-bold leading-tight">
            Streamline purchase orders, suppliers, and approvals.
          </h1>
          <p className="text-sm leading-6 text-slate-300">
            Sign in or create an account with a procurement role tailored to your workflow—from requisition creation to finance review and administration.
          </p>
          <div className="space-y-3 pt-2">
            {roles.map(r => (
              <div key={r.code} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-300" />
                <div>
                  <div className="text-xs font-semibold text-white">{r.label}</div>
                  <div className="mt-0.5 text-[11px] leading-4 text-slate-300">{r.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-xs text-slate-400">© 2026 Procura Smart Procurement System</div>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-7 shadow-soft sm:p-8">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white">
              <ShoppingCart size={20} />
            </div>
            <div>
              <div className="text-lg font-bold text-ink">Procura</div>
              <div className="text-[10px] uppercase tracking-[.18em] text-slate-400">Smart Procurement</div>
            </div>
          </div>

          <div className="mb-6 flex rounded-xl bg-slate-100 p-1">
            <Link
              to="/signin"
              className={`flex-1 rounded-lg py-2 text-center text-sm font-semibold transition ${
                !isSignUp ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-ink'
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className={`flex-1 rounded-lg py-2 text-center text-sm font-semibold transition ${
                isSignUp ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-ink'
              }`}
            >
              Sign up
            </Link>
          </div>

          <h2 className="text-2xl font-bold text-ink">
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isSignUp
              ? 'Choose your role and join the procurement workspace.'
              : 'Sign in with your email and password to continue.'}
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {isSignUp && (
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-600">Full name</span>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Priya Nair"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-ink outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                  />
                </div>
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">Email address</span>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@procura.example"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-ink outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">Password</span>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder={isSignUp ? 'Minimum 6 characters' : 'Enter your password'}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-ink outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            {isSignUp && (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">Confirm password</span>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-ink outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">Select role</span>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                  >
                    {roles.map(r => (
                      <option key={r.code} value={r.code}>{r.label}</option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-xs text-slate-500">{selectedRole.description}</p>
                </label>
              </>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
            >
              {busy ? 'Please wait...' : isSignUp ? 'Create account' : 'Sign in'}
            </button>
          </form>

          {!isSignUp && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Quick fill demo role account
              </div>
              <div className="flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map(acc => (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => fillDemo(acc)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-xs text-slate-500">
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <Link to={isSignUp ? '/signin' : '/signup'} className="font-semibold text-blue-600 hover:text-blue-800">
              {isSignUp ? 'Sign in' : 'Sign up'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
