from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse
import csv
import io
import base64
from datetime import datetime
import os
import time
from website_scanner import WebsiteScanner

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# ===== SEO ANALYSIS FUNCTIONS =====

def get_page(url):
    """Fetch a webpage and return its HTML content"""
    try:
        res = requests.get(url, timeout=10, headers={"User-Agent": "Mozilla/5.0"})
        if res.status_code == 200 and "text/html" in res.headers.get("Content-Type", ""):
            return res.text
    except requests.RequestException:
        pass
    return None

def get_image_info(img_url):
    """Get image information including size, format, and status"""
    try:
        head = requests.head(img_url, timeout=10, allow_redirects=True)
        size = int(head.headers.get("Content-Length", 0)) / 1024  # KB
        fmt = img_url.split(".")[-1].lower().split("?")[0]
        status = head.status_code
        return size, fmt, status
    except:
        return 0, "unknown", 0

def crawl(url):
    """Crawl a single page and analyze images"""
    html = get_page(url)
    if not html:
        return []

    soup = BeautifulSoup(html, "html.parser")
    images = soup.find_all("img")
    page_results = []

    for img in images:
        img_url = urljoin(url, img.get("src", ""))
        alt_text = img.get("alt", "").strip()
        size, fmt, status = get_image_info(img_url)
        
        page_results.append({
            "Page URL": url,
            "Image URL": img_url,
            "ALT Text": alt_text if alt_text else "❌ Missing",
            "Status": "✅ OK" if status == 200 else f"⚠️ {status}",
            "File Size (KB)": round(size, 1),
            "Format": fmt.upper(),
        })

    return page_results

def analyze_website(start_url, max_pages=None):
    """Main analysis function - your exact logic adapted for web"""
    print(f"🔍 Starting crawl on: {start_url}")
    
    domain = urlparse(start_url).netloc
    crawled = set()
    to_crawl = [start_url]
    results = []
    
    # Safety limits to prevent infinite crawling
    if max_pages is None:
        max_pages = 100  # Reasonable limit for full website analysis
    
    print(f"📊 Will analyze up to {max_pages} pages")
    
    start_time = time.time()
    max_analysis_time = 300  # 5 minutes timeout
    
    while to_crawl and len(crawled) < max_pages:
        # Check for timeout
        if time.time() - start_time > max_analysis_time:
            print(f"⏰ Analysis timeout reached ({max_analysis_time}s), stopping at {len(crawled)} pages")
            break
        current = to_crawl.pop(0)
        if current in crawled:
            continue
        crawled.add(current)
        
        page_results = crawl(current)
        results.extend(page_results)
        
        # Progress indicator
        progress = (len(crawled) / max_pages) * 100 if max_pages > 0 else 0
        print(f"Crawled: {current} ({len(crawled)}/{max_pages} pages) - {progress:.1f}% complete")
        
        # Show progress every 10 pages
        if len(crawled) % 10 == 0:
            print(f"📈 Progress: {len(crawled)} pages analyzed, {len(results)} images found")
        
        # Find more pages to crawl (internal links only)
        try:
            html = get_page(current)
            if html:
                soup = BeautifulSoup(html, "html.parser")
                for a in soup.find_all("a", href=True):
                    link = urljoin(current, a["href"])
                    
                    # Skip URLs containing '#' or non-HTML fragments
                    if '#' in link:
                        continue
                    
                    parsed = urlparse(link)
                    if parsed.netloc == domain and link not in crawled and link not in to_crawl:
                        to_crawl.append(link)
        except:
            pass
    
    # Calculate statistics
    total_images = len(results)
    images_without_alt = len([r for r in results if r["ALT Text"] == "❌ Missing"])
    broken_images = len([r for r in results if not r["Status"].startswith("✅")])
    
    # Calculate SEO score
    if total_images > 0:
        alt_score = ((total_images - images_without_alt) / total_images) * 50
        broken_score = ((total_images - broken_images) / total_images) * 50
        seo_score = round(alt_score + broken_score, 1)
    else:
        seo_score = 100
    
    # Generate recommendations
    recommendations = []
    if images_without_alt > 0:
        recommendations.append(f"Add alt text to {images_without_alt} images")
    if broken_images > 0:
        recommendations.append(f"Fix {broken_images} broken images")
    if seo_score < 70:
        recommendations.append("Overall image SEO needs improvement")
    if total_images == 0:
        recommendations.append("No images found - consider adding relevant images")
    
    # Final summary
    elapsed_time = time.time() - start_time
    print(f"✅ Analysis completed in {elapsed_time:.1f}s!")
    print(f"📊 Final Results: {len(crawled)} pages, {total_images} images")
    print(f"🔍 SEO Score: {seo_score}/100")
    
    return {
        "url": start_url,
        "domain": domain,
        "timestamp": datetime.now().isoformat(),
        "pages_analyzed": len(crawled),
        "total_images": total_images,
        "images_without_alt": images_without_alt,
        "broken_images": broken_images,
        "image_data": results,
        "seo_score": seo_score,
        "recommendations": recommendations
    }

# ===== API ROUTES =====

@app.route('/')
def index():
    """Serve the main HTML page"""
    try:
        with open('index.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "HTML file not found", 404

@app.route('/<path:filename>')
def serve_static(filename):
    """Serve static files (CSS, JS)"""
    try:
        return send_from_directory('.', filename)
    except FileNotFoundError:
        return "File not found", 404

@app.route('/api/analyze', methods=['POST'])
def analyze_website_api():
    """API endpoint to analyze a website"""
    try:
        data = request.get_json()
        url = data.get('url', '').strip()
        
        if not url:
            return jsonify({'error': 'URL is required'}), 400
        
        # Add protocol if missing
        if not url.startswith(('http://', 'https://')):
            url = 'https://' + url
        
        # Validate URL
        try:
            parsed = urlparse(url)
            if not parsed.netloc:
                return jsonify({'error': 'Invalid URL format'}), 400
        except:
            return jsonify({'error': 'Invalid URL format'}), 400
        
        # Perform SEO analysis
        results = analyze_website(url)
        
        return jsonify({
            'success': True,
            'results': results
        })
        
    except Exception as e:
        print(f"Error in analyze_website_api: {e}")
        return jsonify({'error': 'Analysis failed. Please try again.'}), 500

@app.route('/api/download-report', methods=['POST'])
def download_report():
    """Download CSV report of the analysis"""
    try:
        data = request.get_json()
        image_data = data.get('image_data', [])
        
        # Create CSV content
        output = io.StringIO()
        fieldnames = ["Page URL", "Image URL", "ALT Text", "Status", "File Size (KB)", "Format"]
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(image_data)
        
        csv_content = output.getvalue()
        output.close()
        
        # Encode CSV content as base64
        csv_base64 = base64.b64encode(csv_content.encode()).decode()
        
        return jsonify({
            'success': True,
            'csv_data': csv_base64,
            'filename': f'image_audit_report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
        })
        
    except Exception as e:
        print(f"Error in download_report: {e}")
        return jsonify({'error': 'Failed to generate report'}), 500

@app.route('/api/scan-website', methods=['POST'])
def scan_website_api():
    """API endpoint to scan entire website"""
    try:
        data = request.get_json()
        url = data.get('url', '').strip()
        max_pages = data.get('max_pages', 500)
        timeout = data.get('timeout', 600)
        
        if not url:
            return jsonify({'error': 'URL is required'}), 400
        
        # Add protocol if missing
        if not url.startswith(('http://', 'https://')):
            url = 'https://' + url
        
        # Validate URL
        try:
            parsed = urlparse(url)
            if not parsed.netloc:
                return jsonify({'error': 'Invalid URL format'}), 400
        except:
            return jsonify({'error': 'Invalid URL format'}), 400
        
        print(f"🌐 Starting website scan for: {url}")
        
        # Initialize scanner
        scanner = WebsiteScanner(url, max_pages, timeout)
        
        # Start scanning
        start_time = time.time()
        results = scanner.scan_website()
        scan_time = round(time.time() - start_time, 1)
        
        # Calculate totals
        total_images = sum(r.get('Image Count', 0) for r in results)
        total_broken_links = sum(r.get('Broken Links', 0) for r in results)
        
        # Generate filename
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"website_scan_report_{timestamp}.csv"
        
        return jsonify({
            'success': True,
            'results': {
                'pages_scanned': len(results),
                'total_images': total_images,
                'broken_links': total_broken_links,
                'scan_time': scan_time,
                'filename': filename,
                'report_data': results
            }
        })
        
    except Exception as e:
        print(f"Error in scan_website_api: {e}")
        return jsonify({'error': 'Website scan failed. Please try again.'}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_ENV') != 'production'
    
    print("🚀 Starting MTSEO Analyzer Server...")
    print("📊 SEO Analysis Tool Ready!")
    print(f"🌐 Server will be available at: http://0.0.0.0:{port}")
    
    app.run(debug=debug, host='0.0.0.0', port=port)