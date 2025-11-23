import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { calculateCarbonCredits, calculateMRVScore, calculateDelta, calculateScoreDelta } from '../utils/carbonCalculations'

const timeRanges = ['24h', '7d', '30d']
const measureOptions = ['Volume', 'Pressure', 'Temperature']

const generatePoint = (base) => {
  const direction = Math.random() > 0.5 ? 1 : -1
  const delta = Math.random() * 20 * direction
  const nextValue = Math.max(60, Math.min(200, base + delta))
  return {
    timestamp: new Date(),
    value: Number(nextValue.toFixed(2)),
  }
}

const seedData = () => {
  let current = 150
  return Array.from({ length: 40 }, () => {
    const point = generatePoint(current)
    current = point.value
    return point
  })
}

const buildPath = (data, width, height) => {
  if (data.length <= 1) return ''
  const values = data.map((item) => item.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const command = (item, index) => {
    const x = (index / (data.length - 1)) * width
    const y = height - ((item.value - min) / range) * height
    const prefix = index === 0 ? 'M' : 'L'
    return `${prefix} ${x.toFixed(2)} ${y.toFixed(2)}`
  }
  return data.map(command).join(' ')
}

const Dashboard = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const profile = {
    userEmail: location.state?.userEmail || 'guest@ecotrack.io',
    company: location.state?.company || 'abc123',
  }

  const [activeRange, setActiveRange] = useState('24h')
  const [selectedMeasure, setSelectedMeasure] = useState('Volume')
  const [clock, setClock] = useState(new Date())
  const [chartData, setChartData] = useState(seedData)

  // Base carbon metrics (in MT - Metric Tons)
  const [co2Captured, setCo2Captured] = useState(30946.65)
  const [co2StoredPermanently, setCo2StoredPermanently] = useState(26304.65)
  
  // Previous values for delta calculations
  const [previousCo2Captured, setPreviousCo2Captured] = useState(29900.0)
  const [previousCo2Stored, setPreviousCo2Stored] = useState(25750.0)
  const [previousCarbonCredits, setPreviousCarbonCredits] = useState(0)
  const [previousMRVScore, setPreviousMRVScore] = useState(71)

  // Calculate derived metrics
  const carbonCredits = useMemo(() => calculateCarbonCredits(co2StoredPermanently), [co2StoredPermanently])
  
  const mrvScore = useMemo(() => {
    // Calculate MRV score based on data quality metrics
    // These would typically come from sensor data, but we'll simulate them
    const dataCompleteness = Math.min(100, (co2Captured / 35000) * 100) // Simulated completeness
    const verificationStatus = 90 // 90% of data verified
    const measurementAccuracy = 85 // 85% accuracy rating
    const reportingTimeliness = 95 // 95% timeliness (data is recent)
    
    return calculateMRVScore({
      dataCompleteness,
      verificationStatus,
      measurementAccuracy,
      reportingTimeliness,
    })
  }, [co2Captured])

  // Calculate deltas
  const co2CapturedDelta = useMemo(() => calculateDelta(co2Captured, previousCo2Captured), [co2Captured, previousCo2Captured])
  const co2StoredDelta = useMemo(() => calculateDelta(co2StoredPermanently, previousCo2Stored), [co2StoredPermanently, previousCo2Stored])
  const carbonCreditsDelta = useMemo(() => {
    if (previousCarbonCredits === 0) return '+1.6%'
    return calculateDelta(carbonCredits, previousCarbonCredits)
  }, [carbonCredits, previousCarbonCredits])
  const mrvScoreDelta = useMemo(() => calculateScoreDelta(mrvScore, previousMRVScore), [mrvScore, previousMRVScore])

  // Build metric cards with calculated values
  const metricCards = useMemo(() => [
    { label: 'Total CO₂ Captured (MT)', value: co2Captured, delta: co2CapturedDelta },
    { label: 'CO₂ Stored Permanently (MT)', value: co2StoredPermanently, delta: co2StoredDelta },
    { label: 'Carbon Credits (tCO₂e)', value: carbonCredits, delta: carbonCreditsDelta },
    { label: 'MRV Score', value: mrvScore, suffix: '/100', delta: mrvScoreDelta },
  ], [co2Captured, co2StoredPermanently, carbonCredits, mrvScore, co2CapturedDelta, co2StoredDelta, carbonCreditsDelta, mrvScoreDelta])

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setChartData((prev) => {
        const last = prev[prev.length - 1] || { value: 140 }
        const nextPoint = generatePoint(last.value)
        return [...prev.slice(-45), nextPoint]
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  // Simulate real-time CO₂ capture and storage updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate incremental CO₂ capture (small random increases)
      setCo2Captured((prev) => {
        const increment = Math.random() * 0.5 + 0.1 // 0.1 to 0.6 MT per update
        return prev + increment
      })
      
      // Simulate CO₂ storage (slightly less than capture, with some lag)
      setCo2StoredPermanently((prev) => {
        const increment = Math.random() * 0.4 + 0.08 // 0.08 to 0.48 MT per update
        return prev + increment
      })
    }, 5000) // Update every 5 seconds

    return () => clearInterval(interval)
  }, [])

  const chartPath = useMemo(() => buildPath(chartData, 640, 240), [chartData])

  const currentValue = chartData.length ? chartData[chartData.length - 1].value : 0

  const formattedTime = clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const formattedDate = clock.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <div className="dashboard-page">
      <header className="top-bar">
        <div>
          <p className="eyebrow">EcoTrack MRV — Carbon Intelligence</p>
          <h1>Welcome, {profile.userEmail}</h1>
          <p className="muted">Company: {profile.company}</p>
        </div>
        <div className="top-bar-actions">
          <div>
            <p className="muted">{formattedDate}</p>
            <p className="highlight-value">{formattedTime}</p>
          </div>
          <button className="ghost-btn" onClick={() => navigate('/')}>
            Logout
          </button>
        </div>
      </header>

      <section className="stats-grid">
        {metricCards.map((card) => (
          <article className="stat-card" key={card.label}>
            <p className="muted">{card.label}</p>
            <p className="stat-value">
              {card.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              {card.suffix ?? ''}
            </p>
            <p className="trend">{card.delta}</p>
          </article>
        ))}
      </section>

      <section className="chart-controls">
        <div className="pills">
          {timeRanges.map((range) => (
            <button
              key={range}
              className={range === activeRange ? 'pill active' : 'pill'}
              type="button"
              onClick={() => setActiveRange(range)}
            >
              {range}
            </button>
          ))}
        </div>
        <select value={selectedMeasure} onChange={(event) => setSelectedMeasure(event.target.value)}>
          {measureOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </section>

      <section className="chart-card">
        <header className="chart-header">
          <div>
            <p className="muted">Real-time Capture — {selectedMeasure.toLowerCase()}</p>
            <p className="highlight-value">
              {currentValue.toFixed(1)} <span className="unit">units</span>
            </p>
          </div>
          <p className="muted">Streaming data refresh every 2s</p>
        </header>
        <div className="chart-wrapper">
          <svg viewBox="0 0 640 240" className="chart-svg" role="img" aria-label="Real-time capture chart">
            <defs>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3bc9db" />
                <stop offset="50%" stopColor="#4dabf7" />
                <stop offset="100%" stopColor="#845ef7" />
              </linearGradient>
            </defs>
            <path d={chartPath} stroke="url(#lineGradient)" fill="none" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </section>

      <section className="side-widgets">
        <article className="sites-card">
          <div className="sites-header">
            <div>
              <p className="muted">Sites</p>
              <h3>No sites added yet.</h3>
            </div>
            <button className="ghost-btn">+ Add</button>
          </div>
          <p className="muted">
            Connect capture facilities to activate live MRV feeds, baseline tracking, and alerting.
          </p>
        </article>

        <article className="status-card">
          <p className="muted">Realtime Status</p>
          <ul className="bullet-list">
            <li>All sensors online</li>
            <li>Last verification: 12 minutes ago</li>
            <li>Alerts: None</li>
          </ul>
        </article>
      </section>
    </div>
  )
}

export default Dashboard

