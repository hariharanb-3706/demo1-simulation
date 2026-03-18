/**
 * Utility functions for final patient summary generation and export
 */

export interface PatientSummaryData {
  incidentType: string
  victimCount: number
  location: string
  responseTime: string
  hospitalName: string
  patientStatus: 'stable' | 'critical' | 'recovered'
  treatments: string[]
  medicines: string[]
  totalEstimatedCost: number
  ngoSupport: number
  governmentSchemes: string[]
  timeline: { step: string; time: string; status: 'completed' | 'active' | 'pending' }[]
  dispatchTime?: string
  arrivalTime?: string
}

/**
 * Generate AI-like summary paragraph
 */
export function generateAISummary(data: PatientSummaryData): string {
  const statusText = {
    stable: 'is now stable and recovering',
    critical: 'remains under critical observation',
    recovered: 'has successfully recovered'
  }

  const schemeText = data.governmentSchemes.length > 0 
    ? `Government assistance programs (${data.governmentSchemes[0]} and ${data.governmentSchemes.length - 1} others) have been applied.`
    : 'Government assistance has been processed.'

  const costCoverage = Math.round((data.ngoSupport / data.totalEstimatedCost) * 100)

  return `On ${new Date().toLocaleDateString()}, a ${data.incidentType.toLowerCase()} was reported at ${data.location}. Emergency services responded within ${data.responseTime}, and ${data.victimCount} victim${data.victimCount > 1 ? 's were' : ' was'} transported to ${data.hospitalName}. The patient ${statusText[data.patientStatus]}. Treatment included ${data.medicines.slice(0, 2).join(', ')}${data.medicines.length > 2 ? ', and other interventions' : ''}. Financial assistance of ₹${data.ngoSupport.toLocaleString()} (${costCoverage}% of estimated cost) has been disbursed. ${schemeText}`
}

/**
 * Generate PDF summary report
 */
export function generatePDFContent(data: PatientSummaryData): string {
  const timestamp = new Date().toLocaleString()
  const summary = generateAISummary(data)

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Patient Summary Report</title>
      <style>
        * { margin: 0; padding: 0; }
        body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
        .container { max-width: 900px; margin: 0 auto; padding: 40px; }
        .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { color: #1e40af; font-size: 28px; margin-bottom: 5px; }
        .header p { color: #666; font-size: 12px; }
        .section { margin-bottom: 30px; }
        .section-title { font-size: 16px; font-weight: bold; color: #1e40af; border-left: 4px solid #1e40af; padding-left: 10px; margin-bottom: 15px; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 15px; }
        .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 15px; }
        .info-box { border: 1px solid #ddd; padding: 12px; border-radius: 4px; background: #f9fafb; }
        .info-box-label { font-size: 12px; color: #666; margin-bottom: 5px; }
        .info-box-value { font-size: 14px; font-weight: bold; }
        .list-item { margin-bottom: 8px; }
        .list-item::before { content: "✓ "; color: #10b981; font-weight: bold; margin-right: 8px; }
        .timeline-item { margin-bottom: 15px; display: flex; gap: 15px; }
        .timeline-dot { width: 12px; height: 12px; background: #10b981; border-radius: 50%; margin-top: 4px; flex-shrink: 0; }
        .timeline-content { flex: 1; }
        .timeline-step { font-weight: bold; font-size: 14px; }
        .timeline-time { color: #666; font-size: 12px; }
        .summary-box { background: #eff6ff; border: 1px solid #bfdbfe; padding: 15px; border-radius: 4px; font-style: italic; line-height: 1.8; }
        .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f3f4f6; font-weight: bold; }
        .status-stable { color: #0284c7; font-weight: bold; }
        .amount { color: #059669; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Final Patient Summary Report</h1>
          <p>Smart Emergency Network (SEN) - Case Report</p>
          <p>Generated: ${timestamp}</p>
        </div>

        <div class="section">
          <div class="section-title">Incident Overview</div>
          <div class="grid-2">
            <div class="info-box">
              <div class="info-box-label">Incident Type</div>
              <div class="info-box-value">${data.incidentType}</div>
            </div>
            <div class="info-box">
              <div class="info-box-label">Number of Victims</div>
              <div class="info-box-value">${data.victimCount}</div>
            </div>
            <div class="info-box">
              <div class="info-box-label">Location</div>
              <div class="info-box-value">${data.location}</div>
            </div>
            <div class="info-box">
              <div class="info-box-label">Response Time</div>
              <div class="info-box-value">${data.responseTime}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Timeline</div>
          ${data.timeline.map(t => `
            <div class="timeline-item">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <div class="timeline-step">${t.step}</div>
                <div class="timeline-time">${t.time}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="section">
          <div class="section-title">Medical Summary</div>
          <div class="grid-2">
            <div class="info-box">
              <div class="info-box-label">Hospital</div>
              <div class="info-box-value">${data.hospitalName}</div>
            </div>
            <div class="info-box">
              <div class="info-box-label">Patient Status</div>
              <div class="info-box-value status-stable">${data.patientStatus.charAt(0).toUpperCase() + data.patientStatus.slice(1)}</div>
            </div>
          </div>
          
          <div style="margin-top: 15px;">
            <strong>Medicines Administered:</strong>
            ${data.medicines.map(m => `<div class="list-item">${m}</div>`).join('')}
          </div>

          <div style="margin-top: 15px;">
            <strong>Treatments Provided:</strong>
            ${data.treatments.map(t => `<div class="list-item">${t}</div>`).join('')}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Financial Support Summary</div>
          <div class="grid-3">
            <div class="info-box">
              <div class="info-box-label">Estimated Total Cost</div>
              <div class="info-box-value">₹${data.totalEstimatedCost.toLocaleString()}</div>
            </div>
            <div class="info-box">
              <div class="info-box-label">NGO Support Provided</div>
              <div class="info-box-value amount">₹${data.ngoSupport.toLocaleString()}</div>
            </div>
            <div class="info-box">
              <div class="info-box-label">Coverage %</div>
              <div class="info-box-value amount">${Math.round((data.ngoSupport / data.totalEstimatedCost) * 100)}%</div>
            </div>
          </div>

          <div style="margin-top: 15px;">
            <strong>Government Schemes Applied:</strong>
            ${data.governmentSchemes.length > 0 
              ? data.governmentSchemes.map(s => `<div class="list-item">${s}</div>`).join('')
              : '<div class="list-item">No schemes applied</div>'
            }
          </div>
        </div>

        <div class="section">
          <div class="section-title">Case Summary</div>
          <div class="summary-box">
            ${summary}
          </div>
        </div>

        <div class="footer">
          <p>This is an official report from the Smart Emergency Network (SEN) System.</p>
          <p>For further assistance or clarification, please contact your nearest emergency services.</p>
        </div>
      </div>
    </body>
    </html>
  `

  return htmlContent
}

/**
 * Download summary as PDF (client-side using html2pdf or similar)
 */
export function downloadSummaryPDF(data: PatientSummaryData) {
  const htmlContent = generatePDFContent(data)
  
  // For production, you would use a library like html2pdf or pdfkit
  // This is a simple implementation that creates a downloadable HTML file
  const blob = new Blob([htmlContent], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `patient-summary-${new Date().getTime()}.html`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Share summary via URL or text
 */
export function sharePatientSummary(data: PatientSummaryData): string {
  const summary = generateAISummary(data)
  return `Patient Summary Report\n\nIncident: ${data.incidentType}\nVictims: ${data.victimCount}\nLocation: ${data.location}\nHospital: ${data.hospitalName}\nStatus: ${data.patientStatus}\n\n${summary}\n\nNGO Support: ₹${data.ngoSupport.toLocaleString()}\nGovernment Schemes: ${data.governmentSchemes.length} applied`
}

/**
 * Format summary data for display
 */
export function formatSummaryData(rawData: any): PatientSummaryData {
  return {
    incidentType: rawData.incidentType || 'Traffic Accident',
    victimCount: rawData.victimCount || 1,
    location: rawData.location?.address || 'Unknown Location',
    responseTime: rawData.responseTime || '8 min',
    hospitalName: rawData.hospitalName || 'City Hospital',
    patientStatus: rawData.patientStatus?.toLowerCase().includes('critical') ? 'critical' : 
                   rawData.patientStatus?.toLowerCase().includes('recovered') ? 'recovered' : 'stable',
    treatments: rawData.treatments || ['Emergency medical care', 'Stabilization', 'Transfer to hospital'],
    medicines: rawData.medicines || [],
    totalEstimatedCost: rawData.totalEstimatedCost || 50000,
    ngoSupport: rawData.ngoSupport || 25000,
    governmentSchemes: rawData.governmentSchemes || [],
    timeline: rawData.timeline || [],
    dispatchTime: rawData.dispatchTime,
    arrivalTime: rawData.arrivalTime
  }
}
