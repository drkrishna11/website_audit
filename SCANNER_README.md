# Website Scanner Module

A comprehensive Python module for scanning entire websites and generating detailed CSV reports.

## 🎯 Features

- **Complete Website Crawling**: Scans entire website following all internal links
- **Smart URL Filtering**: Automatically excludes URLs with "#" fragments
- **Page Counting**: Counts total pages found and scanned
- **CSV Export**: Generates detailed CSV reports with page information
- **Progress Tracking**: Real-time progress updates and statistics
- **Timeout Protection**: Prevents infinite crawling with configurable timeouts
- **Error Handling**: Robust error handling and reporting

## 📋 What Gets Scanned

For each page, the scanner collects:
- **URL**: Full page URL
- **Title**: Page title from HTML
- **Image Count**: Number of images on the page
- **Links Found**: Number of internal links discovered
- **Status**: Success/error status
- **Crawled At**: Timestamp of when page was scanned

## 🚀 Usage

### Command Line Interface

```bash
# Basic usage
python website_scanner.py https://example.com

# With custom settings
python website_scanner.py https://example.com -m 1000 -t 600 -o my_report.csv

# Help
python website_scanner.py -h
```

### Python Module Usage

```python
from website_scanner import WebsiteScanner

# Initialize scanner
scanner = WebsiteScanner(
    start_url="https://example.com",
    max_pages=1000,
    timeout=300
)

# Scan website
results = scanner.scan_website()

# Print summary
scanner.print_summary()

# Save CSV report
filename = scanner.save_csv_report("my_report.csv")
```

### Simple Example

```bash
# Run the example script
python scan_example.py
```

## ⚙️ Configuration Options

- **max_pages**: Maximum number of pages to scan (default: 1000)
- **timeout**: Maximum time in seconds (default: 300 = 5 minutes)
- **output**: Custom CSV filename (default: auto-generated with timestamp)

## 📊 CSV Report Format

| Column | Description |
|--------|-------------|
| URL | Full page URL |
| Title | Page title |
| Image Count | Number of images found |
| Links Found | Number of internal links |
| Status | Success/error status |
| Crawled At | Scan timestamp |

## 🔧 Installation

```bash
# Install dependencies
pip install -r scanner_requirements.txt

# Or install individually
pip install requests beautifulsoup4 lxml
```

## 🎯 URL Filtering Rules

The scanner automatically filters URLs based on these rules:

✅ **Included:**
- Same domain as starting URL
- HTTP/HTTPS protocols
- Internal links only

❌ **Excluded:**
- URLs containing "#" (fragments)
- External domains
- Already crawled pages
- Non-HTML content

## 📈 Progress Tracking

The scanner provides real-time updates:
- Current page being scanned
- Progress percentage
- Pages remaining in queue
- Elapsed time
- Summary every 20 pages

## 🛡️ Safety Features

- **Timeout Protection**: Stops after specified time limit
- **Page Limit**: Prevents infinite crawling
- **Error Handling**: Continues scanning even if some pages fail
- **Memory Management**: Efficient queue management
- **Rate Limiting**: Built-in delays to be respectful to servers

## 📝 Example Output

```
🔍 Starting complete website scan...
📍 Target: https://example.com
🌐 Domain: example.com
📊 Max pages: 1000
⏰ Timeout: 300s
============================================================
📄 [  1/1000] https://example.com/
    Title: Example Domain
    Images: 0, Links: 5
    Queue: 5 pending, Progress: 0.1%, Time: 1.2s

📄 [  2/1000] https://example.com/about
    Title: About Us
    Images: 3, Links: 8
    Queue: 12 pending, Progress: 0.2%, Time: 2.1s

...

📊 WEBSITE SCAN SUMMARY
============================================================
🌐 Website: https://example.com
📄 Pages Scanned: 45
⏱️  Time Taken: 23.4 seconds
🖼️  Total Images: 156
🔗 Total Links Found: 234
❌ Error Pages: 2
✅ Success Rate: 95.6%
📋 Queue Remaining: 12
============================================================

📁 Report saved as: website_scan_report_20241009_123456.csv
🎉 Scan completed successfully!
```

## 🔍 Use Cases

- **SEO Audits**: Complete website structure analysis
- **Site Mapping**: Generate comprehensive site maps
- **Content Inventory**: Count pages, images, and links
- **Technical Analysis**: Identify crawling issues and errors
- **Migration Planning**: Understand site structure before moving
- **Performance Monitoring**: Track site growth over time
