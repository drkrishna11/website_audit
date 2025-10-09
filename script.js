// ===== SEO Analyzer + Website Scanner JavaScript =====

document.addEventListener('DOMContentLoaded', function() {
    const urlInput = document.getElementById('urlInput');
    const analyzeButton = document.getElementById('analyzeButton');

    console.log('URL Input found:', !!urlInput);
    console.log('Analyze Button found:', !!analyzeButton);

    // Global API base
    const API_BASE = window.location.hostname === 'localhost' 
        ? 'http://localhost:5000' 
        : 'https://seo-audit-l1qe.onrender.com';

    // URL validation
    function isValidURL(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    // URL input validation styling
    if (urlInput) {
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

        // Enter key triggers analyze
        urlInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') analyzeButton.click();
        });
    }

    // Analyze button
    if (analyzeButton) {
        analyzeButton.addEventListener('click', async function() {
            let url = urlInput.value.trim();

            if (!url) {
                urlInput.style.animation = 'shake 0.5s ease-in-out';
                setTimeout(() => urlInput.style.animation = '', 500);
                urlInput.focus();
                return;
            }

            if (!isValidURL(url)) {
                if (!url.startsWith('http://') && !url.startsWith('https://')) {
                    url = 'https://' + url;
                    urlInput.value = url;
                } else {
                    alert('Please enter a valid URL');
                    return;
                }
            }

            this.classList.add('loading');
            this.textContent = '';
            this.disabled = true;

            try {
                const results = await performSEOAnalysis(url);
                this.classList.remove('loading');
                this.textContent = 'Analyze';
                this.disabled = false;
                showAnalysisResult(results);
            } catch (error) {
                console.error('Analysis error:', error);
                this.classList.remove('loading');
                this.textContent = 'Analyze';
                this.disabled = false;
                alert(`Analysis failed: ${error.message}\nMake sure the Python server is running at ${API_BASE}`);
            }
        });
    }

    // SEO analysis fetch
    async function performSEOAnalysis(url) {
        const response = await fetch(`${API_BASE}/api/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });
        const data = await response.json();
        if (data.success) return data.results;
        else throw new Error(data.error || 'Analysis failed');
    }

    // Show SEO analysis modal
    function showAnalysisResult(results) {
        // (Implementation same as your original showResultsModal function)
        showResultsModal(results);
    }

    // ===== WEBSITE SCANNER FUNCTIONS =====
    window.openWebsiteScanner = openWebsiteScanner;
    window.startWebsiteScan = () => startWebsiteScan(API_BASE);
    window.closeScannerModal = closeScannerModal;
});

// Open scanner modal
function openWebsiteScanner() {
    // (Modal creation code same as your original code)
}

// Close scanner modal
function closeScannerModal() {
    const modal = document.querySelector('.scanner-modal-overlay');
    if (modal) modal.remove();
}

// Start website scan
async function startWebsiteScan(API_BASE) {
    const websiteInput = document.getElementById('websiteUrl');
    const maxPages = document.getElementById('maxPages').value;
    const timeout = document.getElementById('timeout').value;

    let websiteUrl = websiteInput.value.trim();
    if (!websiteUrl) { alert('Enter website URL'); websiteInput.focus(); return; }
    
    websiteUrl = websiteUrl.replace(/^https?:\/\//, '').replace(/^www\./, '');
    if (websiteUrl.includes('#') || websiteUrl.includes('?') || websiteUrl.includes('/')) {
        alert('Enter only main domain, e.g., example.com'); websiteInput.focus(); return;
    }

    const fullUrl = `https://${websiteUrl}`;
    const progressDiv = document.getElementById('scannerProgress');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const progressDetails = document.getElementById('progressDetails');

    progressDiv.style.display = 'block';
    progressText.textContent = 'Starting website scan...';
    progressDetails.textContent = `Scanning ${fullUrl} (Max: ${maxPages} pages, Timeout: ${timeout}s)`;

    try {
        const response = await fetch(`${API_BASE}/api/scan-website`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: fullUrl, max_pages: parseInt(maxPages), timeout: parseInt(timeout) })
        });
        const data = await response.json();

        if (data.success) {
            progressFill.style.width = '100%';
            progressText.textContent = 'Scan completed successfully!';
            progressDetails.innerHTML = `
                📄 Pages Found: ${data.results.pages_scanned}<br>
                🖼️ Total Images: ${data.results.total_images}<br>
                🔗 Broken Links: ${data.results.broken_links}<br>
                ⏱️ Time Taken: ${data.results.scan_time}s<br>
                📁 Report: ${data.results.filename}
            `;

            setTimeout(() => {
                const downloadBtn = document.createElement('button');
                downloadBtn.className = 'start-scan-btn';
                downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download Excel Report';
                downloadBtn.onclick = () => downloadScanReport(data.results.report_data);
                progressDiv.appendChild(downloadBtn);
            }, 500);

        } else throw new Error(data.error || 'Scan failed');

    } catch (error) {
        console.error('Scan error:', error);
        progressText.textContent = 'Scan failed';
        progressDetails.textContent = `Error: ${error.message}`;
        progressFill.style.background = '#ff4444';
    }
}

// Download scan CSV
function downloadScanReport(reportData) {
    try {
        const csvContent = [
            ['URL','Title','Image Count','Links Found','Broken Links','Status','Crawled At'],
            ...reportData.map(page => [
                page.URL||'', page.Title||'', page['Image Count']||0,
                page['Links Found']||0, page['Broken Links']||0,
                page.Status||'', page['Crawled At']||''
            ])
        ].map(r => r.map(f=>`"${f}"`).join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `website_scan_report_${new Date().toISOString().slice(0,10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error('Download error:', error);
        alert('Failed to download report');
    }
}
