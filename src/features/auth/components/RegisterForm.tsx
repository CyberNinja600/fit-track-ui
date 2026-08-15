import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRegister } from '../../../hooks/useAuth'
import { AuthShell } from '../../../components/AuthShell'
import { Btn, Field, Notice } from '../../../components/ui'
import { ROUTES } from '../../../constants'

export const RegisterForm = () => {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ name?: string; username?: string; email?: string; password?: string }>({})
  const navigate = useNavigate()
  const { mutate: register, isPending, error } = useRegister()

  const validateForm = () => {
    const newErrors: typeof errors = {}
    if (!name.trim()) newErrors.name = 'Name is required'
    if (!username.trim()) newErrors.username = 'Username is required'
    if (!email) newErrors.email = 'Email is required'
    if (!password) newErrors.password = 'Password is required'
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      register(
        { name, username, email, password },
        { onSuccess: () => navigate(ROUTES.DASHBOARD) },
      )
    }
  }

  const fields = [
    ['name', 'Full name', 'text', name, setName],
    ['username', 'Username', 'text', username, setUsername],
    ['email', 'Email', 'email', email, setEmail],
    ['password', 'Password', 'password', password, setPassword],
  ] as const

  return (
    <AuthShell
      title="Register"
      subtitle="Creates a member account. Your gym adds you with your username or email; staff accounts are created by your gym's administrators."
      footer={<>Already have an account? <Link to={ROUTES.LOGIN} className="text-link">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Notice error={error} />
        {fields.map(([key, label, type, value, set]) => (
          <div key={key}>
            <Field label={label} id={key} type={type} value={value} onChange={(e) => set(e.target.value)} />
            {errors[key] && <p className="mt-1 text-xs text-danger">{errors[key]}</p>}
          </div>
        ))}
        <Btn type="submit" tone="primary" className="w-full py-2" disabled={isPending}>
          {isPending ? 'Creating account…' : 'Create account'}
        </Btn>
      </form>
    </AuthShell>
  )
}
