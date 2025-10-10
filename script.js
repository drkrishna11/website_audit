// SEO Analyzer JavaScript functionality

document.addEventListener('DOMContentLoaded', function() {

    const urlInput = document.getElementById('urlInput');
    const analyzeButton = document.getElementById('analyzeButton');
    
    // Debugging info
    console.log('URL Input found:', !!urlInput);
    console.log('Analyze Button found:', !!analyzeButton);

    // URL validation function
    function isValidURL(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    // Add URL validation styling
    urlInput.addEventListener('input', function() {
        const url = this.value.trim();
        if (url && !isValidURL(url)) {
            this.style.borderColor = '#ff4444';
            this.style.boxShadow = '0 0 0 3px rgba(255, 68, 68, 0.1)';
        } else {
            this.style.borderColor = '';
            this.style.boxShadow = '';
        }
    });

    // Analyze button functionality
    analyzeButton.addEventListener('click', async function() {
        const url = urlInput.value.trim();

        if (!url) {
            urlInput.style.animation = 'shake 0.5s ease-in-out';
            setTimeout(() => { urlInput.style.animation = ''; }, 500);
            urlInput.focus();
            return;
        }

        if (!isValidURL(url)) {
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                urlInput.value = 'https://' + url;
            } else {
                alert('Please enter a valid URL');
                return;
            }
        }

        this.classList.add('loading');
        this.textContent = '';
        this.disabled = true;

        try {
            console.log('Starting analysis for:', urlInput.value);
            const analysisResults = await performSEOAnalysis(urlInput.value);
            console.log('Analysis results:', analysisResults);

            this.classList.remove('loading');
            this.textContent = 'Analyze';
            this.disabled = false;

            showAnalysisResult(analysisResults);
        } catch (error) {
            console.error('Analysis error:', error);
            this.classList.remove('loading');
            this.textContent = 'Analyze';
            this.disabled = false;
            alert(`Analysis failed: ${error.message}\n\nMake sure the Python server is running on http://localhost:5000`);
        }
    });

    // Enter key support
    urlInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') analyzeButton.click();
    });

    // Perform SEO analysis
    async function performSEOAnalysis(url) {
        const API_BASE = window.location.hostname === 'localhost'
            ? 'http://localhost:5000'
            : 'https://seo-audit-l1qe.onrender.com';

        const response = await fetch(`${API_BASE}/api/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });

        const data = await response.json();

        if (data.success) return data.results;
        else throw new Error(data.error || 'Analysis failed');
    }

    // Show SEO results modal
    function showAnalysisResult(analysisResults) {
        showResultsModal(analysisResults);
    }

    // Modal display for analysis results
    function showResultsModal(analysisResults) {
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'modal-overlay';
        modalOverlay.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>SEO Analysis Results</h2>
                    <button class="modal-close" onclick="closeModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="results-summary">
                        <div class="score-display">
                            <div class="score-circle">
                                <span class="score-number">${analysisResults.seo_score}</span>
                                <span class="score-label">SEO Score</span>
                            </div>
                        </div>
                        <div class="stats-grid">
                            <div class="stat-item"><span class="stat-number">${analysisResults.pages_analyzed}</span><span class="stat-label">Pages Analyzed</span></div>
                            <div class="stat-item"><span class="stat-number">${analysisResults.total_images}</span><span class="stat-label">Total Images</span></div>
                            <div class="stat-item"><span class="stat-number">${analysisResults.images_without_alt}</span><span class="stat-label">Missing Alt Text</span></div>
                            <div class="stat-item"><span class="stat-number">${analysisResults.broken_images}</span><span class="stat-label">Broken Images</span></div>
                        </div>
                    </div>
                    ${analysisResults.recommendations.length > 0 ? `
                    <div class="recommendations">
                        <h3>Recommendations</h3>
                        <ul>${analysisResults.recommendations.map(rec => `<li>${rec}</li>`).join('')}</ul>
                    </div>` : ''}
                    <div class="modal-actions">
                        <button class="download-btn" onclick="downloadReport(${JSON.stringify(analysisResults.image_data).replace(/"/g, '&quot;')})">
                            <i class="fas fa-download"></i> Download CSV Report
                        </button>
                        <button class="close-btn" onclick="closeModal()">Close</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modalOverlay);
    }

    // Smooth scroll for internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    // Floating background particles
    createFloatingParticles();

    // Make core functions globally accessible
    window.openWebsiteScanner = openWebsiteScanner;
    window.startWebsiteScan = startWebsiteScan;
    window.closeScannerModal = closeScannerModal;
    window.downloadReport = downloadReport;
    window.closeModal = closeModal;
});

// Floating particles
function createFloatingParticles() {
    const particleCount = 50;
    const heroSection = document.querySelector('.hero-section');
    if (!heroSection) return;
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'floating-particle';
        particle.style.cssText = `
            position: absolute;
            width: 4px;
            height: 4px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            pointer-events: none;
            animation: floatParticle ${5 + Math.random() * 10}s linear infinite;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation-delay: ${Math.random() * 5}s;
        `;
        heroSection.appendChild(particle);
    }
}

// ===== MODALS AND UTILITIES =====
function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
}

function downloadReport(imageData) {
    try {
        const csvContent = [
            ['Page URL', 'Image URL', 'ALT Text', 'Status', 'File Size (KB)', 'Format'],
            ...imageData.map(img => [
                img['Page URL'] || '',
                img['Image URL'] || '',
                img['ALT Text'] || '',
                img['Status'] || '',
                img['File Size (KB)'] || '',
                img['Format'] || ''
            ])
        ].map(row => row.map(field => `"${field}"`).join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `seo_audit_report_${new Date().toISOString().slice(0,10)}.csv`;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (error) {
        console.error('Download error:', error);
        alert('Failed to download report');
    }
}

// ===== WEBSITE SCANNER =====
function openWebsiteScanner() {
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'scanner-modal-overlay';
    modalOverlay.innerHTML = `
        <div class="scanner-modal-content">
            <div class="scanner-modal-header">
                <h2><i class="fas fa-search"></i> Website Page Scanner</h2>
                <button class="scanner-modal-close" onclick="closeScannerModal()">&times;</button>
            </div>
            <div class="scanner-modal-body">
                <p>Scan an entire website to count all pages and detect broken links.</p>
                <label for="websiteUrl">Enter Website URL:</label>
                <input type="text" id="websiteUrl" placeholder="example.com" class="website-input">
                <div class="scanner-actions">
                    <button class="start-scan-btn" onclick="startWebsiteScan()">
                        <i class="fas fa-play"></i> Start Website Scan
                    </button>
                    <button class="cancel-scan-btn" onclick="closeScannerModal()">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
                <div class="scanner-progress" id="scannerProgress" style="display: none;">
                    <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
                    <div class="progress-text" id="progressText">Preparing scan...</div>
                    <div class="progress-details" id="progressDetails"></div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modalOverlay);
    setTimeout(() => document.getElementById('websiteUrl').focus(), 100);
}

function closeScannerModal() {
    const modal = document.querySelector('.scanner-modal-overlay');
    if (modal) modal.remove();
}

async function startWebsiteScan() {
    const websiteInput = document.getElementById('websiteUrl');
    const websiteUrl = websiteInput.value.trim();

    if (!websiteUrl) {
        alert('Please enter a website URL');
        websiteInput.focus();
        return;
    }

    const fullUrl = websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`;
    const progressDiv = document.getElementById('scannerProgress');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const progressDetails = document.getElementById('progressDetails');

    progressDiv.style.display = 'block';
    progressText.textContent = 'Starting website scan...';
    progressDetails.textContent = `Scanning ${fullUrl} ...`;

    try {
        const API_BASE = window.location.hostname === 'localhost'
            ? 'http://localhost:5000'
            : 'https://seo-audit-l1qe.onrender.com';

        const response = await fetch(`${API_BASE}/api/scan-website`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: fullUrl })
        });

        const data = await response.json();

        if (data.success) {
            progressFill.style.width = '100%';
            progressText.textContent = 'Scan completed successfully!';
            progressDetails.innerHTML = `
                <strong>📊 Scan Results:</strong><br>
                📄 Pages Found: ${data.results.pages_scanned}<br>
                🔗 Broken Links: ${data.results.broken_links}<br>
                ⏱️ Time Taken: ${data.results.scan_time}s<br>
            `;
        } else {
            throw new Error(data.error || 'Scan failed');
        }
    } catch (error) {
        console.error('Scan error:', error);
        progressText.textContent = 'Scan failed';
        progressDetails.textContent = `Error: ${error.message}`;
        progressFill.style.background = '#ff4444';
    }
}
