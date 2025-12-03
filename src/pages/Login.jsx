import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import image from '../assets/image.png'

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
        <img src={image} alt="CO2 Emissions" />
      </aside>
    </div>
  )
}

export default Login

