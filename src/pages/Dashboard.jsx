import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  calculateCarbonCredits,
  calculateMRVScore,
  calculateDelta,
  calculateScoreDelta,
} from "../utils/carbonCalculations";
import jsPDF from "jspdf";
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import { downloadReport } from "../utils/downloadReport";

const generateReportHTML = (metrics, chartData) => {
  const { co2Captured, co2StoredPermanently, carbonCredits, mrvScore } =
    metrics;

  const chartDataPoints = chartData.map((point) => ({
    x: point.timestamp.toISOString(),
    y: point.value,
  }));

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Carbon Report</title>
      <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
        h1, h2 { color: #2c3e50; }
        h1 { text-align: center; margin-bottom: 40px; }
        .section { margin-bottom: 40px; padding: 20px; border-left: 4px solid #3498db; background: #f9f9f9; }
        .metric-card { background: white; padding: 20px; margin: 10px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); display: inline-block; min-width: 200px; }
        .metric-value { font-size: 24px; font-weight: bold; color: #27ae60; }
        .chart-container { position: relative; height: 400px; margin: 20px 0; }
        .interactive-btn { background: #3498db; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin: 5px; }
        .interactive-btn:hover { background: #2980b9; }
        .toggle-section { cursor: pointer; background: #ecf0f1; padding: 10px; margin: 10px 0; border-radius: 5px; }
        .hidden { display: none; }
        .formula-box { background: #f8f9fa; padding: 15px; border-left: 4px solid #17a2b8; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Carbon Sequestration Report</h1>

        <div class="section">
          <h2>Introduction</h2>
          <p>This interactive report provides a comprehensive overview of carbon sequestration metrics from the EcoTrack MRV dashboard. Use the controls below to explore different aspects of the data.</p>
          <button class="interactive-btn" onclick="toggleAllSections()">Toggle All Sections</button>
        </div>

        <div class="section">
          <h2>Key Metrics</h2>
          <div class="metric-card">
            <h3>Total CO₂ Captured</h3>
            <div class="metric-value">${co2Captured.toLocaleString()} MT</div>
          </div>
          <div class="metric-card">
            <h3>CO₂ Stored Permanently</h3>
            <div class="metric-value">${co2StoredPermanently.toLocaleString()} MT</div>
          </div>
          <div class="metric-card">
            <h3>Carbon Credits</h3>
            <div class="metric-value">${carbonCredits.toLocaleString()} tCO₂e</div>
          </div>
          <div class="metric-card">
            <h3>MRV Score</h3>
            <div class="metric-value">${mrvScore}/100</div>
          </div>
        </div>

        <div class="section toggle-section" onclick="toggleSection('graphs')">
          <h2>Interactive Graphs</h2>
          <div id="graphs" class="hidden">
            <div class="chart-container">
              <canvas id="metricsChart"></canvas>
            </div>
            <div class="chart-container">
              <canvas id="timeSeriesChart"></canvas>
            </div>
          </div>
        </div>

        <div class="section toggle-section" onclick="toggleSection('formulas')">
          <h2>Calculation Formulas</h2>
          <div id="formulas" class="hidden">
            <div class="formula-box">
              <h3>Carbon Credits Formula</h3>
              <p><strong>Carbon Credits = CO₂ Stored Permanently × Verification Factor × Permanence Factor</strong></p>
              <p>Verification Factor: 0.98</p>
              <p>Permanence Factor: 1.14</p>
              <p>Current Calculation: ${co2StoredPermanently.toLocaleString()} × 0.98 × 1.14 = ${carbonCredits.toLocaleString()} tCO₂e</p>
            </div>
            <div class="formula-box">
              <h3>MRV Score Formula</h3>
              <p><strong>MRV Score = (Data Completeness × 0.3) + (Verification Status × 0.25) + (Measurement Accuracy × 0.25) + (Reporting Timeliness × 0.2)</strong></p>
              <p>Data Completeness: ${((co2Captured / 35000) * 100).toFixed(
                1
              )}%</p>
              <p>Verification Status: 90%</p>
              <p>Measurement Accuracy: 85%</p>
              <p>Reporting Timeliness: 95%</p>
              <p>Current Score: ${mrvScore}/100</p>
            </div>
          </div>
        </div>

        <div class="section toggle-section" onclick="toggleSection('monitoring')">
          <h2>Monitoring & Verification</h2>
          <div id="monitoring" class="hidden">
            <p>All sensors are monitored in real-time to ensure accurate data collection. Periodic third-party verification is conducted to validate the measurements and ensure compliance with standards.</p>
            <ul>
              <li>Real-time sensor monitoring: Active</li>
              <li>Last verification: 12 minutes ago</li>
              <li>Data integrity checks: Passed</li>
              <li>Third-party audit: Scheduled quarterly</li>
            </ul>
          </div>
        </div>
      </div>

      <script>
        const metricsData = ${JSON.stringify(metrics)};
        const chartData = ${JSON.stringify(chartDataPoints)};

        function toggleSection(id) {
          const element = document.getElementById(id);
          element.classList.toggle('hidden');
        }

        function toggleAllSections() {
          const sections = document.querySelectorAll('.section .hidden');
          sections.forEach(section => section.classList.toggle('hidden'));
        }

        // Metrics Bar Chart
        const ctx1 = document.getElementById('metricsChart').getContext('2d');
        new Chart(ctx1, {
          type: 'bar',
          data: {
            labels: ['CO₂ Captured (MT)', 'CO₂ Stored (MT)', 'Carbon Credits (tCO₂e)', 'MRV Score'],
            datasets: [{
              label: 'Current Values',
              data: [metricsData.co2Captured, metricsData.co2StoredPermanently, metricsData.carbonCredits, metricsData.mrvScore],
              backgroundColor: ['#3498db', '#2ecc71', '#e74c3c', '#f39c12'],
              borderWidth: 1
            }]
          },
          options: {
            responsive: true,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    return context.label + ': ' + context.parsed.y.toLocaleString();
                  }
                }
              }
            },
            scales: {
              y: {
                beginAtZero: true
              }
            }
          }
        });

        // Time Series Chart
        const ctx2 = document.getElementById('timeSeriesChart').getContext('2d');
        new Chart(ctx2, {
          type: 'line',
          data: {
            datasets: [{
              label: 'Real-time Capture',
              data: chartData,
              borderColor: '#3498db',
              backgroundColor: 'rgba(52, 152, 219, 0.1)',
              fill: true,
              tension: 0.4
            }]
          },
          options: {
            responsive: true,
            plugins: {
              tooltip: {
                callbacks: {
                  label: function(context) {
                    return 'Value: ' + context.parsed.y.toFixed(2);
                  }
                }
              }
            },
            scales: {
              x: {
                type: 'time',
                time: {
                  unit: 'minute'
                }
              },
              y: {
                beginAtZero: false
              }
            }
          }
        });
      </script>
    </body>
    </html>
  `;
};

const timeRanges = ["24h", "7d", "30d"];
const measureOptions = ["Volume", "Pressure", "Temperature"];

const generatePoint = (base) => {
  const direction = Math.random() > 0.5 ? 1 : -1;
  const delta = Math.random() * 20 * direction;
  const nextValue = Math.max(60, Math.min(200, base + delta));
  return {
    timestamp: new Date(),
    value: Number(nextValue.toFixed(2)),
  };
};

const seedData = () => {
  let current = 150;
  return Array.from({ length: 40 }, () => {
    const point = generatePoint(current);
    current = point.value;
    return point;
  });
};

const buildPath = (data, width, height) => {
  if (data.length <= 1) return "";
  const values = data.map((item) => item.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const command = (item, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((item.value - min) / range) * height;
    const prefix = index === 0 ? "M" : "L";
    return `${prefix} ${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  return data.map(command).join(" ");
};

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const profile = {
    userEmail: location.state?.userEmail || "guest@ecotrack.io",
    company: location.state?.company || "abc123",
  };

  const [activeRange, setActiveRange] = useState("24h");
  const [selectedMeasure, setSelectedMeasure] = useState("Volume");
  const [clock, setClock] = useState(new Date());
  const [chartData, setChartData] = useState(seedData);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState("html");

  // Base carbon metrics (in MT - Metric Tons)
  const [co2Captured, setCo2Captured] = useState(30946.65);
  const [co2StoredPermanently, setCo2StoredPermanently] = useState(26304.65);

  // Previous values for delta calculations
  const [previousCo2Captured] = useState(29900.0);
  const [previousCo2Stored] = useState(25750.0);
  const [previousCarbonCredits] = useState(0);
  const [previousMRVScore] = useState(71);

  // Calculate derived metrics
  const carbonCredits = useMemo(
    () => calculateCarbonCredits(co2StoredPermanently),
    [co2StoredPermanently]
  );

  const mrvScore = useMemo(() => {
    // Calculate MRV score based on data quality metrics
    // These would typically come from sensor data, but we'll simulate them
    const dataCompleteness = Math.min(100, (co2Captured / 35000) * 100); // Simulated completeness
    const verificationStatus = 90; // 90% of data verified
    const measurementAccuracy = 85; // 85% accuracy rating
    const reportingTimeliness = 95; // 95% timeliness (data is recent)

    return calculateMRVScore({
      dataCompleteness,
      verificationStatus,
      measurementAccuracy,
      reportingTimeliness,
    });
  }, [co2Captured]);

  // Calculate deltas
  const co2CapturedDelta = useMemo(
    () => calculateDelta(co2Captured, previousCo2Captured),
    [co2Captured, previousCo2Captured]
  );
  const co2StoredDelta = useMemo(
    () => calculateDelta(co2StoredPermanently, previousCo2Stored),
    [co2StoredPermanently, previousCo2Stored]
  );
  const carbonCreditsDelta = useMemo(() => {
    if (previousCarbonCredits === 0) return "+1.6%";
    return calculateDelta(carbonCredits, previousCarbonCredits);
  }, [carbonCredits, previousCarbonCredits]);
  const mrvScoreDelta = useMemo(
    () => calculateScoreDelta(mrvScore, previousMRVScore),
    [mrvScore, previousMRVScore]
  );

  // Build metric cards with calculated values
  const metricCards = useMemo(
    () => [
      {
        label: "Total CO₂ Captured (MT)",
        value: co2Captured,
        delta: co2CapturedDelta,
      },
      {
        label: "CO₂ Stored Permanently (MT)",
        value: co2StoredPermanently,
        delta: co2StoredDelta,
      },
      {
        label: "Carbon Credits (tCO₂e)",
        value: carbonCredits,
        delta: carbonCreditsDelta,
      },
      {
        label: "MRV Score",
        value: mrvScore,
        suffix: "/100",
        delta: mrvScoreDelta,
      },
    ],
    [
      co2Captured,
      co2StoredPermanently,
      carbonCredits,
      mrvScore,
      co2CapturedDelta,
      co2StoredDelta,
      carbonCreditsDelta,
      mrvScoreDelta,
    ]
  );

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setChartData((prev) => {
        const last = prev[prev.length - 1] || { value: 140 };
        const nextPoint = generatePoint(last.value);
        return [...prev.slice(-45), nextPoint];
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Simulate real-time CO₂ capture and storage updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate incremental CO₂ capture (small random increases)
      setCo2Captured((prev) => {
        const increment = Math.random() * 0.5 + 0.1; // 0.1 to 0.6 MT per update
        return prev + increment;
      });

      // Simulate CO₂ storage (slightly less than capture, with some lag)
      setCo2StoredPermanently((prev) => {
        const increment = Math.random() * 0.4 + 0.08; // 0.08 to 0.48 MT per update
        return prev + increment;
      });
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const chartPath = useMemo(() => buildPath(chartData, 640, 240), [chartData]);

  const currentValue = chartData.length
    ? chartData[chartData.length - 1].value
    : 0;

  const formattedTime = clock.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const formattedDate = clock.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const generateDOCXReport = (metrics, chartData) => {
    const { co2Captured, co2StoredPermanently, carbonCredits, mrvScore } =
      metrics;
    const chartSummary = chartData
      .slice(-10)
      .map((point) => `${point.timestamp.toLocaleTimeString()}: ${point.value}`)
      .join("\n• ");

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 720, // 0.5 inch in twips (1440 twips per inch)
                right: 720,
                bottom: 720,
                left: 720,
              },
            },
          },
          children: [
            // Title
            new Paragraph({
              text: "Carbon Sequestration Report",
              heading: HeadingLevel.TITLE,
              spacing: { after: 400 },
            }),

            // Introduction
            new Paragraph({
              text: "Introduction",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: "This comprehensive report provides detailed insights into carbon sequestration metrics from the EcoTrack MRV dashboard. Explore the key performance indicators, calculation methodologies, and monitoring details below.",
              spacing: { after: 200 },
            }),

            // Key Metrics
            new Paragraph({
              text: "Key Metrics Overview",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: `• Total CO₂ Captured: ${co2Captured.toLocaleString()} MT`,
            }),
            new Paragraph({
              text: `• CO₂ Stored Permanently: ${co2StoredPermanently.toLocaleString()} MT`,
            }),
            new Paragraph({
              text: `• Carbon Credits Generated: ${carbonCredits.toLocaleString()} tCO₂e`,
            }),
            new Paragraph({
              text: `• MRV Score: ${mrvScore}/100`,
              spacing: { after: 200 },
            }),

            // Detailed Calculations
            new Paragraph({
              text: "Detailed Calculations",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: "Carbon Credits Formula",
              heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
              text: "Carbon Credits = CO₂ Stored Permanently × Verification Factor × Permanence Factor",
              italics: true,
            }),
            new Paragraph({
              text: "• Verification Factor: 0.98 (ensures data accuracy)",
            }),
            new Paragraph({
              text: "• Permanence Factor: 1.14 (accounts for long-term storage reliability)",
            }),
            new Paragraph({
              text: `• Calculation: ${co2StoredPermanently.toLocaleString()} × 0.98 × 1.14 = ${carbonCredits.toLocaleString()} tCO₂e`,
              spacing: { after: 200 },
            }),

            // MRV Score Breakdown
            new Paragraph({
              text: "MRV Score Breakdown",
              heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
              text: "MRV Score = (Data Completeness × 0.3) + (Verification Status × 0.25) + (Measurement Accuracy × 0.25) + (Reporting Timeliness × 0.2)",
              italics: true,
            }),
            new Paragraph({
              text: `• Data Completeness: ${(
                (co2Captured / 35000) *
                100
              ).toFixed(1)}% (based on target capacity)`,
            }),
            new Paragraph({
              text: "• Verification Status: 90% (third-party validation rate)",
            }),
            new Paragraph({
              text: "• Measurement Accuracy: 85% (sensor precision rating)",
            }),
            new Paragraph({
              text: "• Reporting Timeliness: 95% (data freshness score)",
            }),
            new Paragraph({
              text: `• Final Score: ${mrvScore}/100`,
              spacing: { after: 200 },
            }),

            // Real-Time Data Insights
            new Paragraph({
              text: "Real-Time Data Insights",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: "Recent capture readings (last 10 points):",
            }),
            new Paragraph({
              text: `• ${chartSummary}`,
              spacing: { after: 200 },
            }),

            // Monitoring & Verification
            new Paragraph({
              text: "Monitoring & Verification",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: "Comprehensive monitoring ensures data integrity and compliance:",
            }),
            new Paragraph({
              text: "• Real-time sensor monitoring: Active across all sites",
            }),
            new Paragraph({
              text: "• Last verification: 12 minutes ago",
            }),
            new Paragraph({
              text: "• Data integrity checks: Passed",
            }),
            new Paragraph({
              text: "• Third-party audit: Scheduled quarterly",
            }),
            new Paragraph({
              text: "• Alert system: No active alerts",
              spacing: { after: 200 },
            }),

            // Recommendations
            new Paragraph({
              text: "Recommendations",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: "• Maintain current capture rates to meet quarterly targets",
            }),
            new Paragraph({
              text: "• Schedule next verification audit within 2 weeks",
            }),
            new Paragraph({
              text: "• Review sensor calibration for optimal accuracy",
              spacing: { after: 200 },
            }),

            // Footer
            new Paragraph({
              text: `Generated on ${new Date().toLocaleString()}`,
              italics: true,
              alignment: "center",
            }),
          ],
        },
      ],
    });
    return doc;
  };

  const handleGenerateReport = () => {
    setShowReportModal(true);
  };

  const handleConfirmReport = async () => {
    const metrics = {
      co2Captured,
      co2StoredPermanently,
      carbonCredits,
      mrvScore,
    };

    try {
      if (selectedFormat === "html") {
        const reportHTML = generateReportHTML(metrics, chartData);
        const newWindow = window.open("", "_blank");
        newWindow.document.write(reportHTML);
        newWindow.document.close();
      } else if (selectedFormat === "pdf") {
        const doc = await downloadReport(metrics, chartData);
        doc.save("carbon-report.pdf");
      } else if (selectedFormat === "docx") {
        const doc = generateDOCXReport(
          co2Captured,
          co2StoredPermanently,
          carbonCredits,
          mrvScore,
          metrics,
          chartDataPoints
        );
        const buffer = await Packer.toBuffer(doc);
        const blob = new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "carbon-report.docx";
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Error generating report:", error);
      alert("Error generating report. Please try again.");
    }

    setShowReportModal(false);
  };

  return (
    <div className="dashboard-page">
      <header className="top-bar">
        <div className="top-bar-left">
          <p className="eyebrow">EcoTrack MRV — Carbon Intelligence</p>
          <h1>Welcome, {profile.userEmail}</h1>
          <p className="muted">Company: {profile.company}</p>
        </div>

        <div className="top-bar-actions">
          <div>
            <p className="muted">{formattedDate}</p>
            <p className="highlight-value">{formattedTime}</p>
          </div>
          <button className="ghost-btn" onClick={handleGenerateReport}>
            Generate Report
          </button>
          <button className="ghost-btn" onClick={() => navigate("/")}>
            Logout
          </button>
        </div>
      </header>

      <section className="stats-grid">
        {metricCards.map((card) => (
          <article className="stat-card" key={card.label}>
            <p className="muted">{card.label}</p>
            <p className="stat-value">
              {card.value.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
              {card.suffix ?? ""}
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
              className={range === activeRange ? "pill active" : "pill"}
              type="button"
              onClick={() => setActiveRange(range)}
            >
              {range}
            </button>
          ))}
        </div>
        <select
          value={selectedMeasure}
          onChange={(event) => setSelectedMeasure(event.target.value)}
        >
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
            <p className="muted">
              Real-time Capture — {selectedMeasure.toLowerCase()}
            </p>
            <p className="highlight-value">
              {currentValue.toFixed(1)} <span className="unit">units</span>
            </p>
          </div>
          <p className="muted">Streaming data refresh every 2s</p>
        </header>
        <div className="chart-wrapper">
          <svg
            viewBox="0 0 640 240"
            className="chart-svg"
            role="img"
            aria-label="Real-time capture chart"
          >
            <defs>
              <linearGradient
                id="lineGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#3bc9db" />
                <stop offset="50%" stopColor="#4dabf7" />
                <stop offset="100%" stopColor="#845ef7" />
              </linearGradient>
            </defs>
            <path
              d={chartPath}
              stroke="url(#lineGradient)"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
            />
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
            Connect capture facilities to activate live MRV feeds, baseline
            tracking, and alerting.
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

      {showReportModal && (
        <div
          className="modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            className="modal-content"
            style={{
              background: "white",
              padding: "30px",
              borderRadius: "10px",
              maxWidth: "400px",
              width: "90%",
            }}
          >
            <h3>Select Report Format</h3>
            <div style={{ margin: "20px 0" }}>
              <label style={{ display: "block", margin: "10px 0" }}>
                <input
                  type="radio"
                  value="html"
                  checked={selectedFormat === "html"}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                />
                HTML (Interactive Report)
              </label>
              <label style={{ display: "block", margin: "10px 0" }}>
                <input
                  type="radio"
                  value="pdf"
                  checked={selectedFormat === "pdf"}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                />
                PDF Document
              </label>

              <label style={{ display: "block", margin: "10px 0" }}>
                <input
                  type="radio"
                  value="docx"
                  checked={selectedFormat === "docx"}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                />
                Word Document (DOCX)
              </label>
            </div>
            <div
              style={{
                display: "flex",
                gap: "10px",
                justifyContent: "flex-end",
              }}
            >
              <button
                className="ghost-btn"
                onClick={() => setShowReportModal(false)}
                style={{ padding: "8px 16px" }}
              >
                Cancel
              </button>
              <button
                className="ghost-btn"
                onClick={handleConfirmReport}
                style={{
                  padding: "8px 16px",
                  background: "#3498db",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                }}
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
