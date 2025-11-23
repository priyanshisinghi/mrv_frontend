import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const highlightStats = [
  { label: 'Total CO₂ Captured', value: '30,946 MT' },
  { label: 'Stored Permanently', value: '26,304 MT' },
  { label: 'MRV Score', value: '76 / 100' },
]

const Login = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    navigate('/dashboard', { state: { userEmail: form.email || 'Guest Operator' } })
  }

  return (
    <div className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">EcoTrack MRV</p>
        <h1>Welcome back</h1>
        <p className="muted">
          Monitor carbon capture performance and MRV data in real time.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@carbon.io"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </label>
          <button type="submit" className="primary-btn">
            Login
          </button>
        </form>

        <p className="helper-text">
          New to EcoTrack? <Link to="/register">Create an account</Link>
        </p>
      </section>

      <aside className="auth-panel">
        <p className="panel-heading">Live Carbon Intelligence</p>
        <h2>Stay ahead with verified MRV insights.</h2>
        <ul className="highlight-list">
          {highlightStats.map((item) => (
            <li key={item.label}>
              <p className="highlight-value">{item.value}</p>
              <p className="muted">{item.label}</p>
            </li>
          ))}
        </ul>
        <p className="muted">Data refreshed every 5 minutes across all registered sites.</p>
      </aside>
    </div>
  )
}

export default Login

