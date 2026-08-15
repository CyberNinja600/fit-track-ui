import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLogin, useLookupUser } from '../../../hooks/useAuth'
import { AuthShell } from '../../../components/AuthShell'
import { Icon } from '../../../components/Icon'
import { Btn, Field, Notice } from '../../../components/ui'
import { ROUTES, USER_TYPE_LABELS } from '../../../constants'

export const LoginForm = () => {
  const [step, setStep] = useState<'identifier' | 'credentials'>('identifier')
  const [identifier, setIdentifier] = useState('')
  const [userType, setUserType] = useState<'fittrack_user' | 'staff' | 'member' | null>(null)
  const [requiresProviderCode, setRequiresProviderCode] = useState(false)
  const [providerCode, setProviderCode] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{
    identifier?: string
    providerCode?: string
    password?: string
  }>({})
  const navigate = useNavigate()

  const {
    mutate: lookupUser,
    isPending: isLookingUp,
    error: lookupError,
    reset: resetLookup,
  } = useLookupUser()

  const {
    mutate: login,
    isPending: isLoggingIn,
    error: loginError,
    reset: resetLogin,
  } = useLogin()

  const handleLookupSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = identifier.trim()
    if (!trimmed) {
      setErrors({ identifier: 'Email or username is required' })
      return
    }

    setErrors({})
    resetLogin()
    lookupUser(trimmed, {
      onSuccess: (res) => {
        const data = res?.data
        setIdentifier(trimmed)
        setUserType(data?.user_type ?? null)
        setRequiresProviderCode(Boolean(data?.requires_provider_code))
        setStep('credentials')
      },
    })
  }

  const handleLoginSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const newErrors: typeof errors = {}
    const trimmedProviderCode = providerCode.trim()

    if (requiresProviderCode && !trimmedProviderCode) {
      newErrors.providerCode = 'Provider code is required'
    }
    if (!password) {
      newErrors.password = 'Password is required'
    }

    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    login(
      {
        identifier: identifier.trim(),
        password,
        ...(requiresProviderCode ? { service_provider_code: trimmedProviderCode } : {}),
      },
      { onSuccess: () => navigate(ROUTES.DASHBOARD) }
    )
  }

  const handleChangeIdentifier = () => {
    setStep('identifier')
    setUserType(null)
    setRequiresProviderCode(false)
    setProviderCode('')
    setPassword('')
    setErrors({})
    resetLookup()
    resetLogin()
  }

  const activeError = step === 'identifier' ? lookupError : loginError

  return (
    <AuthShell
      title="Sign in"
      subtitle={
        step === 'identifier'
          ? 'Enter your email or username.'
          : requiresProviderCode
            ? 'Provider code and password required.'
            : 'Enter your password to continue.'
      }
      footer={<>No account? <Link to={ROUTES.REGISTER} className="text-link">Register</Link></>}
    >
      {step === 'identifier' ? (
        <form onSubmit={handleLookupSubmit} noValidate className="space-y-4">
          <Notice error={activeError} />
          <Field label="Email or username" id="identifier" autoFocus placeholder="user@example.com or username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
          {errors.identifier && <p className="text-xs text-danger">{errors.identifier}</p>}
          <Btn type="submit" tone="primary" className="w-full py-2" disabled={isLookingUp}>
            {isLookingUp ? 'Checking…' : <>Continue <Icon name="arrow-right" /></>}
          </Btn>
        </form>
      ) : (
        <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
          <Notice error={activeError} />

          <div className="flex items-center justify-between gap-3 rounded-lg bg-surface-subtle px-3 py-2">
            <div className="min-w-0">
              <p className="text-[11px] text-muted">Account{userType ? ` · ${USER_TYPE_LABELS[userType]}` : ''}</p>
              <p className="truncate text-[13px] font-medium">{identifier}</p>
            </div>
            <button type="button" onClick={handleChangeIdentifier} className="shrink-0 text-xs text-link">Change</button>
          </div>

          {requiresProviderCode && (
            <>
              <Field label="Provider code" id="providerCode" autoFocus placeholder="e.g. FTRACK-FTK" className="uppercase" value={providerCode} onChange={(e) => setProviderCode(e.target.value)} />
              {errors.providerCode && <p className="text-xs text-danger">{errors.providerCode}</p>}
            </>
          )}
          <Field label="Password" id="password" type="password" autoFocus={!requiresProviderCode} value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <p className="text-xs text-danger">{errors.password}</p>}

          <Btn type="submit" tone="primary" className="w-full py-2" disabled={isLoggingIn}>
            {isLoggingIn ? 'Signing in…' : 'Sign in'}
          </Btn>
        </form>
      )}
    </AuthShell>
  )
}
