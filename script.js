// SEO Analyzer JavaScript functionality

document.addEventListener('DOMContentLoaded', function() {

    // Define API base URL globally for all functions
    const API_BASE = window.location.hostname === 'localhost'
        ? 'http://localhost:5000'
        : 'https://seo-audit-l1qe.onrender.com';
    
    const urlInput = document.getElementById('urlInput');
    const analyzeButton = document.getElementById('analyzeButton');
    
    // Debug: Check if elements are found
    console.log('URL Input found:', !!urlInput);
    console.log('Analyze Button found:', !!analyzeButton);
    
    // Test button click
    if (analyzeButton) {
        console.log('Button click event will be added');
    }
    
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
            // Shake animation for empty input
            urlInput.style.animation = 'shake 0.5s ease-in-out';
            setTimeout(() => {
                urlInput.style.animation = '';
            }, 500);
            urlInput.focus();
            return;
        }
        
        if (!isValidURL(url)) {
            // Add http:// if no protocol is specified
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                urlInput.value = 'https://' + url;
            } else {
                alert('Please enter a valid URL');
                return;
            }
        }
        
        // Show loading state
        this.classList.add('loading');
        this.textContent = '';
        this.disabled = true;
        
        try {
            console.log('Starting analysis for:', urlInput.value);
            // Perform actual SEO analysis
            const analysisResults = await performSEOAnalysis(urlInput.value);
            console.log('Analysis results:', analysisResults);
            
            // Remove loading state
            this.classList.remove('loading');
            this.textContent = 'Analyze';
            this.disabled = false;
            
            // Show results
            showAnalysisResult(analysisResults);
        } catch (error) {
            console.error('Analysis error:', error);
            // Remove loading state
            this.classList.remove('loading');
            this.textContent = 'Analyze';
            this.disabled = false;
            
            // Show error message
            alert(`Analysis failed: ${error.message}\n\nMake sure the Python server is running on http://localhost:5000`);
        }
    });
    
    // Enter key support
    urlInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            analyzeButton.click();
        }
    });
    
    // Function to show analysis result
    function showAnalysisResult(analysisResults) {
        // Show results in a modal
        showResultsModal(analysisResults);
    }
    
    // Function to perform actual SEO analysis
    async function performSEOAnalysis(url) {
        try {
            // Use environment variable or fallback to localhost for development
             // const API_BASE = window.location.hostname === 'localhost' 
                // ? 'http://localhost:5000' 
                 // : 'https://seo-audit-l1qe.onrender.com';
            
            const response = await fetch(`${API_BASE}/api/analyze`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url: url })
            });
            
            const data = await response.json();
            
            if (data.success) {
                return data.results;
            } else {
                throw new Error(data.error || 'Analysis failed');
            }
        } catch (error) {
            console.error('Analysis error:', error);
            throw error;
        }
    }
    
    // Function to show results modal
    function showResultsModal(analysisResults) {
        // Create modal overlay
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
                            <div class="stat-item">
                                <span class="stat-number">${analysisResults.pages_analyzed}</span>
                                <span class="stat-label">Pages Analyzed</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">${analysisResults.total_images}</span>
                                <span class="stat-label">Total Images</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">${analysisResults.images_without_alt}</span>
                                <span class="stat-label">Missing Alt Text</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">${analysisResults.broken_images}</span>
                                <span class="stat-label">Broken Images</span>
                            </div>
                        </div>
                    </div>
                    
                    ${analysisResults.recommendations.length > 0 ? `
                    <div class="recommendations">
                        <h3>Recommendations</h3>
                        <ul>
                            ${analysisResults.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                        </ul>
                    </div>
                    ` : ''}
                    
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
        
        // Add click outside to close functionality
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
        
        // Add modal styles
        const modalStyles = document.createElement('style');
        modalStyles.textContent = `
            .modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                animation: fadeIn 0.3s ease;
            }
            
            .modal-content {
                background: white;
                border-radius: 12px;
                max-width: 600px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
                animation: slideUp 0.3s ease;
            }
            
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px;
                border-bottom: 1px solid #eee;
            }
            
            .modal-header h2 {
                margin: 0;
                color: #333;
            }
            
            .modal-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: #999;
            }
            
            .modal-body {
                padding: 20px;
            }
            
            .results-summary {
                margin-bottom: 20px;
            }
            
            .score-display {
                text-align: center;
                margin-bottom: 20px;
            }
            
            .score-circle {
                display: inline-block;
                width: 120px;
                height: 120px;
                border-radius: 50%;
                background: linear-gradient(135deg, #1a73e8, #34a853);
                color: white;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                margin: 0 auto;
            }
            
            .score-number {
                font-size: 2rem;
                font-weight: bold;
            }
            
            .score-label {
                font-size: 0.9rem;
                opacity: 0.9;
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                gap: 15px;
                margin-top: 20px;
            }
            
            .stat-item {
                text-align: center;
                padding: 15px;
                background: #f8f9fa;
                border-radius: 8px;
            }
            
            .stat-number {
                display: block;
                font-size: 1.5rem;
                font-weight: bold;
                color: #1a73e8;
            }
            
            .stat-label {
                font-size: 0.9rem;
                color: #666;
            }
            
            .recommendations {
                margin: 20px 0;
                padding: 15px;
                background: #fff3cd;
                border-radius: 8px;
                border-left: 4px solid #ffc107;
            }
            
            .recommendations h3 {
                margin: 0 0 10px 0;
                color: #856404;
            }
            
            .recommendations ul {
                margin: 0;
                padding-left: 20px;
            }
            
            .recommendations li {
                color: #856404;
                margin-bottom: 5px;
            }
            
            .modal-actions {
                display: flex;
                gap: 10px;
                justify-content: center;
                margin-top: 20px;
            }
            
            .download-btn, .close-btn {
                padding: 12px 24px;
                border: none;
                border-radius: 8px;
                font-weight: 600;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                transition: all 0.3s ease;
            }
            
            .download-btn {
                background: #00c851;
                color: white;
            }
            
            .download-btn:hover {
                background: #00a844;
            }
            
            .close-btn {
                background: #6c757d;
                color: white;
            }
            
            .close-btn:hover {
                background: #5a6268;
            }
            
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes slideUp {
                from { transform: translateY(30px); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }
        `;
        document.head.appendChild(modalStyles);
    }
    
    // Function to download CSV report
    window.downloadReport = function(imageData) {
        try {
            // Convert image data to CSV format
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
            
            // Create and download the file
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            
            link.setAttribute('href', url);
            link.setAttribute('download', `seo_audit_report_${new Date().toISOString().slice(0,10)}.csv`);
            link.style.visibility = 'hidden';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
        } catch (error) {
            console.error('Download error:', error);
            alert('Failed to download report');
        }
    }
    
    // Function to close modal
    window.closeModal = function() {
        const modal = document.querySelector('.modal-overlay');
        if (modal) {
            modal.remove();
        }
    }
    
    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Add floating particles animation
    createFloatingParticles();
    
    // Make functions globally accessible
    window.openWebsiteScanner = openWebsiteScanner;
    window.startWebsiteScan = startWebsiteScan;
    window.closeScannerModal = closeScannerModal;
});

// Create floating particles for enhanced background
function createFloatingParticles() {
    const particleCount = 50;
    const heroSection = document.querySelector('.hero-section');
    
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

// Add CSS for shake animation and floating particles
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
    
    @keyframes floatParticle {
        0% {
            transform: translateY(100vh) translateX(0) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 1;
        }
        90% {
            opacity: 1;
        }
        100% {
            transform: translateY(-100px) translateX(${Math.random() * 100 - 50}px) rotate(360deg);
            opacity: 0;
        }
    }
    
    .floating-particle {
        will-change: transform, opacity;
    }
`;
document.head.appendChild(style);

// ===== WEBSITE SCANNER FUNCTIONS =====

// Function to open website scanner modal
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
                <div class="scanner-description">
                    <p>Scan an entire website to count all pages and detect broken links.</p>
                    <div class="scanner-rules">
                        <h4>📋 Scanning Rules:</h4>
                        <ul>
                            <li>✅ Scans entire website following all internal links</li>
                            <li>❌ Excludes URLs with "#" fragments</li>
                            <li>❌ Only scans same domain (no external links)</li>
                            <li>📊 Generates Excel report with page count and broken links</li>
                        </ul>
                    </div>
                </div>
                
                <div class="scanner-form">
                    <label for="websiteUrl">Enter Website URL:</label>
                    <div class="url-input-group">
                        <span class="url-prefix">https://</span>
                        <input type="text" id="websiteUrl" placeholder="example.com" class="website-input">
                        <span class="url-suffix">.com</span>
                    </div>
                    <div class="scanner-options">
                        <div class="option-group">
                            <label for="maxPages">Max Pages:</label>
                            <select id="maxPages" class="scanner-select">
                                <option value="100">100 pages</option>
                                <option value="500" selected>500 pages</option>
                                <option value="1000">1000 pages</option>
                                <option value="2000">2000 pages</option>
                            </select>
                        </div>
                        <div class="option-group">
                            <label for="timeout">Timeout:</label>
                            <select id="timeout" class="scanner-select">
                                <option value="300">5 minutes</option>
                                <option value="600" selected>10 minutes</option>
                                <option value="900">15 minutes</option>
                            </select>
                        </div>
                    </div>
                </div>
                
                <div class="scanner-actions">
                    <button class="start-scan-btn" onclick="startWebsiteScan()">
                        <i class="fas fa-play"></i> Start Website Scan
                    </button>
                    <button class="cancel-scan-btn" onclick="closeScannerModal()">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
                
                <div class="scanner-progress" id="scannerProgress" style="display: none;">
                    <div class="progress-bar">
                        <div class="progress-fill" id="progressFill"></div>
                    </div>
                    <div class="progress-text" id="progressText">Preparing scan...</div>
                    <div class="progress-details" id="progressDetails"></div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modalOverlay);
    
    // Add scanner modal styles
    const scannerStyles = document.createElement('style');
    scannerStyles.textContent = `
        .scanner-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease;
        }
        
        .scanner-modal-content {
            background: white;
            border-radius: 12px;
            max-width: 600px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            animation: slideUp 0.3s ease;
        }
        
        .scanner-modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px;
            border-bottom: 1px solid #eee;
            background: #f8f9fa;
            border-radius: 12px 12px 0 0;
        }
        
        .scanner-modal-header h2 {
            margin: 0;
            color: #333;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .scanner-modal-close {
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: #999;
        }
        
        .scanner-modal-body {
            padding: 20px;
        }
        
        .scanner-description {
            margin-bottom: 20px;
        }
        
        .scanner-description p {
            margin-bottom: 15px;
            color: #666;
        }
        
        .scanner-rules {
            background: #f0f8ff;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #1a73e8;
        }
        
        .scanner-rules h4 {
            margin: 0 0 10px 0;
            color: #1a73e8;
        }
        
        .scanner-rules ul {
            margin: 0;
            padding-left: 20px;
        }
        
        .scanner-rules li {
            margin-bottom: 5px;
            color: #333;
        }
        
        .scanner-form {
            margin: 20px 0;
        }
        
        .scanner-form label {
            display: block;
            margin-bottom: 8px;
            font-weight: 600;
            color: #333;
        }
        
        .url-input-group {
            display: flex;
            align-items: center;
            margin-bottom: 20px;
            border: 2px solid #ddd;
            border-radius: 8px;
            overflow: hidden;
        }
        
        .url-prefix, .url-suffix {
            background: #f8f9fa;
            padding: 12px 15px;
            color: #666;
            font-weight: 500;
        }
        
        .website-input {
            flex: 1;
            border: none;
            padding: 12px 15px;
            font-size: 16px;
            outline: none;
        }
        
        .website-input:focus {
            background: #f8f9fa;
        }
        
        .scanner-options {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
        }
        
        .option-group {
            display: flex;
            flex-direction: column;
        }
        
        .scanner-select {
            padding: 10px;
            border: 2px solid #ddd;
            border-radius: 6px;
            font-size: 14px;
        }
        
        .scanner-actions {
            display: flex;
            gap: 15px;
            justify-content: center;
        }
        
        .start-scan-btn, .cancel-scan-btn {
            padding: 12px 24px;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s ease;
        }
        
        .start-scan-btn {
            background: #00c851;
            color: white;
        }
        
        .start-scan-btn:hover {
            background: #00a844;
        }
        
        .cancel-scan-btn {
            background: #6c757d;
            color: white;
        }
        
        .cancel-scan-btn:hover {
            background: #5a6268;
        }
        
        .scanner-progress {
            margin-top: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
            border: 1px solid #ddd;
        }
        
        .progress-bar {
            width: 100%;
            height: 20px;
            background: #e9ecef;
            border-radius: 10px;
            overflow: hidden;
            margin-bottom: 10px;
        }
        
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #1a73e8, #34a853);
            width: 0%;
            transition: width 0.3s ease;
        }
        
        .progress-text {
            font-weight: 600;
            color: #333;
            margin-bottom: 5px;
        }
        
        .progress-details {
            font-size: 14px;
            color: #666;
        }
    `;
    document.head.appendChild(scannerStyles);
    
    // Focus on input
    setTimeout(() => {
        document.getElementById('websiteUrl').focus();
    }, 100);
}

// Function to close scanner modal
function closeScannerModal() {
    const modal = document.querySelector('.scanner-modal-overlay');
    if (modal) {
        modal.remove();
    }
}

// Function to start website scan
async function startWebsiteScan() {
    const websiteInput = document.getElementById('websiteUrl');
    const maxPages = document.getElementById('maxPages').value;
    const timeout = document.getElementById('timeout').value;
    
    let websiteUrl = websiteInput.value.trim();
    
    // Validate input
    if (!websiteUrl) {
        alert('Please enter a website URL');
        websiteInput.focus();
        return;
    }
    
    // Remove common prefixes/suffixes and clean the URL
    websiteUrl = websiteUrl.replace(/^https?:\/\//, '').replace(/^www\./, '');
    
    // Check for invalid characters
    if (websiteUrl.includes('#') || websiteUrl.includes('?')) {
        alert('Please enter only the main domain (e.g., example.com). Do not include # or ? parameters.');
        websiteInput.focus();
        return;
    }
    
    // Check if it looks like a full URL (contains path)
    if (websiteUrl.includes('/') && !websiteUrl.endsWith('.com') && !websiteUrl.endsWith('.org') && !websiteUrl.endsWith('.net')) {
        alert('Please enter only the main domain (e.g., example.com). Do not include internal pages.');
        websiteInput.focus();
        return;
    }
    
    // Construct full URL
    const fullUrl = `https://${websiteUrl}`;
    
    // Show progress
    const progressDiv = document.getElementById('scannerProgress');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const progressDetails = document.getElementById('progressDetails');
    
    progressDiv.style.display = 'block';
    progressText.textContent = 'Starting website scan...';
    progressDetails.textContent = `Scanning ${fullUrl} (Max: ${maxPages} pages, Timeout: ${timeout}s)`;
    
    try {
        // Call the backend API
        const response = await fetch(`${API_BASE}/api/scan-website`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url: fullUrl,
                max_pages: parseInt(maxPages),
                timeout: parseInt(timeout)
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Show success
            progressFill.style.width = '100%';
            progressText.textContent = 'Scan completed successfully!';
            progressDetails.innerHTML = `
                <strong>📊 Scan Results:</strong><br>
                📄 Pages Found: ${data.results.pages_scanned}<br>
                🖼️ Total Images: ${data.results.total_images}<br>
                🔗 Broken Links: ${data.results.broken_links}<br>
                ⏱️ Time Taken: ${data.results.scan_time}s<br>
                📁 Report: ${data.results.filename}
            `;
            
            // Enable download button
            setTimeout(() => {
                const downloadBtn = document.createElement('button');
                downloadBtn.className = 'start-scan-btn';
                downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download Excel Report';
                downloadBtn.onclick = () => downloadScanReport(data.results.report_data);
                progressDiv.appendChild(downloadBtn);
            }, 1000);
            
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

// Function to download scan report
function downloadScanReport(reportData) {
    try {
        // Create CSV content
        const csvContent = [
            ['URL', 'Title', 'Image Count', 'Links Found', 'Broken Links', 'Status', 'Crawled At'],
            ...reportData.map(page => [
                page.URL || '',
                page.Title || '',
                page['Image Count'] || 0,
                page['Links Found'] || 0,
                page['Broken Links'] || 0,
                page.Status || '',
                page['Crawled At'] || ''
            ])
        ].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
        
        // Create and download the file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `website_scan_report_${new Date().toISOString().slice(0,10)}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
    } catch (error) {
        console.error('Download error:', error);
        alert('Failed to download report');
    }
}
