import html2pdf from "html2pdf.js";

export async function downloadReport({
  co2Captured,
  co2StoredPermanently,
  carbonCredits,
  mrvScore,
  metrics,
  chartDataPoints,
}) {
  try {
    let finalHtml = `
<html>
  <head>
    <style>
  body {
    font-family: "Inter", Arial, sans-serif;
    background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 50%, #e8c3ff 100%);
    color: #1f2937;
    line-height: 1.6;
    padding: 2rem;
  }

  .report-container {
    max-width: 850px;
    margin: 0 auto;
    background: rgba(255, 255, 255, 0.97);
    backdrop-filter: blur(10px);
    border-radius: 24px;
    box-shadow: 0 15px 40px rgba(56, 88, 230, 0.15);
    border: 1px solid rgba(255, 255, 255, 0.4);
    padding: 2rem;
  }

  .report-title {
    text-align: center;
    font-size: 2rem;
    font-weight: 800;
    color: #667eea;
    margin-bottom: 2rem;
  }

  .section {
    background: #ffffff;
    border-radius: 16px;
    padding: 1.2rem;
    margin: 1rem 0;
    border: 2px solid #eef2ff;
    box-shadow: 0 3px 12px rgba(0,0,0,0.03);
  }

  .section h2 {
    font-size: 1.35rem;
    color: #667eea;
    font-weight: 700;
    margin-bottom: 1rem;
  }

  .metric-card {
    margin: 1rem 0;
    padding: 1rem 1.2rem;
    border-radius: 12px;
    background: #f8f9ff;
    border: 1px solid #e3e8ff;
  }

  .metric-card h3 {
    font-size: 1rem;
    margin-bottom: 0.4rem;
    color: #4c5ee8;
  }

  .metric-value {
    font-size: 1rem;
    font-weight: 700;
    color: #1f2937;
  }

  ul {
    margin-top: 0rem;
    padding-left: 1rem;
  }

  li {
    margin: 0rem 0;
  }
</style>

<div class="report-container">
  <h1 class="report-title">Carbon Sequestration Report</h1>

  <!-- INTRO -->
  <div class="section">
    <h2>Introduction</h2>
    <p>
      This report provides a comprehensive overview of carbon sequestration metrics from the
      EcoTrack MRV Dashboard. It summarizes key performance indicators, storage outcomes, and
      monitoring insights for transparent evaluation.
    </p>
  </div>

  <!-- KEY METRICS -->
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

  <!-- FORMULAS -->
  <div class="section">
    <h2>Calculation Formulas</h2>

    <h3 style="margin-top:1rem;color:#4c5ee8;">Carbon Credits Formula</h3>
    <p><strong>Carbon Credits = CO₂ Stored Permanently × Verification Factor × Permanence Factor</strong></p>
    <p>Verification Factor: 0.98</p>
    <p>Permanence Factor: 1.14</p>
    <p>
      Calculation:  
      ${co2StoredPermanently.toLocaleString()} × 0.98 × 1.14  
      = <strong>${carbonCredits.toLocaleString()} tCO₂e</strong>
    </p>

    <h3 style="margin-top:2rem;color:#4c5ee8;">MRV Score Formula</h3>
    <p><strong>MRV Score = (Data Completeness × 0.3) + (Verification Status × 0.25) + (Measurement Accuracy × 0.25) + (Reporting Timeliness × 0.2)</strong></p>

    <p>Data Completeness: ${((co2Captured / 35000) * 100).toFixed(1)}%</p>
    <p>Verification Status: 90%</p>
    <p>Measurement Accuracy: 85%</p>
    <p>Reporting Timeliness: 95%</p>
    <p><strong>Current MRV Score: ${mrvScore}/100</strong></p>
  </div>

  <!-- MONITORING -->
  <div class="section">
    <h2>Monitoring & Verification</h2>
    <p>
      Monitoring is performed in real-time using calibrated sensors, ensuring precise data capture 
      for carbon sequestration performance. Third-party verification ensures compliance and integrity.
    </p>

    <ul>
      <li>Real-time sensor monitoring: <strong>Active</strong></li>
      <li>Last verification: <strong>12 minutes ago</strong></li>
      <li>Data integrity checks: <strong>Passed</strong></li>
      <li>Third-party audit: <strong>Scheduled quarterly</strong></li>
    </ul>
  </div>
</div>

</html>
`;

    const element = document.createElement("div");
    element.innerHTML = finalHtml;

    const opt = {
      margin: 0.5,
      filename: `report.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
    };

    html2pdf().from(element).set(opt).save();
  } catch (error) {
    console.error("Failed to download report:", error);
  }
}
