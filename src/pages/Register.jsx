import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const Register = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    company: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match')
      return
    }
    navigate('/dashboard', { state: { userEmail: form.email, company: form.company } })
  }

  return (
    <div className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">EcoTrack MRV</p>
        <h1>Create your account</h1>
        <p className="muted">
          Unlock access to carbon capture dashboards, MRV alerts, and reporting tools.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Company name
            <input
              type="text"
              name="company"
              value={form.company}
              onChange={handleChange}
              placeholder="Carbon Intelligence Ltd."
              required
            />
          </label>
          <label>
            Work email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@company.com"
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
              placeholder="Create a strong password"
              required
            />
          </label>
          <label>
            Confirm password
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat password"
              required
            />
          </label>
          <button type="submit" className="primary-btn">
            Register
          </button>
        </form>

        <p className="helper-text">
          Already onboard? <Link to="/">Login instead</Link>
        </p>
      </section>

      <aside className="auth-panel">
        <p className="panel-heading">Why EcoTrack?</p>
        <ul className="bullet-list">
          <li>Real-time capture monitoring with MRV compliance</li>
          <li>Automated credit reporting and anomaly detection</li>
          <li>Secure sharing with project developers and verifiers</li>
        </ul>
      </aside>
    </div>
  )
}

export default Register

