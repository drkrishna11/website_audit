#!/usr/bin/env python3
"""
Website Scanner - Complete Website Analysis Tool
Scans entire website and counts all pages, downloads CSV report
"""

import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse
import csv
import time
from datetime import datetime
import sys
import argparse

class WebsiteScanner:
    def __init__(self, start_url, max_pages=None, timeout=300):
        """
        Initialize the website scanner
        
        Args:
            start_url (str): Starting URL to scan
            max_pages (int): Maximum pages to scan (None for unlimited)
            timeout (int): Timeout in seconds (default 5 minutes)
        """
        self.start_url = start_url
        self.domain = urlparse(start_url).netloc
        self.max_pages = max_pages or 1000  # Reasonable default
        self.timeout = timeout
        self.crawled = set()
        self.to_crawl = [start_url]
        self.results = []
        self.start_time = None
        
    def get_page(self, url):
        """Fetch a webpage and return its HTML content"""
        try:
            headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
            res = requests.get(url, timeout=10, headers=headers)
            if res.status_code == 200 and "text/html" in res.headers.get("Content-Type", ""):
                return res.text
        except requests.RequestException as e:
            print(f"❌ Error fetching {url}: {e}")
        return None
    
    def is_valid_url(self, url):
        """
        Check if URL is valid for crawling
        
        Rules:
        - Must be same domain
        - Cannot contain '#' (fragments)
        - Must be HTTP/HTTPS
        - Cannot be already crawled
        """
        try:
            parsed = urlparse(url)
            
            # Check if same domain
            if parsed.netloc != self.domain:
                return False
            
            # Check if contains fragment (#)
            if '#' in url:
                return False
            
            # Check if already crawled
            if url in self.crawled:
                return False
            
            # Check if already in queue
            if url in self.to_crawl:
                return False
            
            # Must be HTTP/HTTPS
            if not url.startswith(('http://', 'https://')):
                return False
                
            return True
            
        except Exception:
            return False
    
    def extract_links(self, url, html):
        """Extract all internal links from HTML content"""
        try:
            soup = BeautifulSoup(html, "html.parser")
            links = []
            
            # Find all anchor tags with href
            for a in soup.find_all("a", href=True):
                link = urljoin(url, a["href"])
                
                # Clean the URL (remove fragments, query params for comparison)
                clean_link = link.split('#')[0].split('?')[0]
                
                if self.is_valid_url(clean_link):
                    links.append(clean_link)
            
            return links
            
        except Exception as e:
            print(f"❌ Error extracting links from {url}: {e}")
            return []
    
    def check_link_status(self, url):
        """Check if a link is broken (returns 404 or fails)"""
        try:
            response = requests.head(url, timeout=5, allow_redirects=True)
            return response.status_code
        except:
            return 0  # Failed to connect
    
    def scan_page(self, url):
        """Scan a single page and extract information"""
        try:
            html = self.get_page(url)
            if not html:
                return None
            
            # Extract links for further crawling and check for broken links
            links = self.extract_links(url, html)
            broken_links = []
            
            # Check each link for broken status
            for link in links:
                status_code = self.check_link_status(link)
                if status_code == 404 or status_code == 0:
                    broken_links.append(link)
            
            # Get page title
            soup = BeautifulSoup(html, "html.parser")
            title = soup.find("title")
            title_text = title.get_text().strip() if title else "No Title"
            
            # Count images
            images = soup.find_all("img")
            image_count = len(images)
            
            # Page info
            page_info = {
                "URL": url,
                "Title": title_text,
                "Image Count": image_count,
                "Links Found": len(links),
                "Broken Links": len(broken_links),
                "Status": "✅ OK",
                "Crawled At": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
            
            # Add new links to crawl queue
            for link in links:
                if link not in self.to_crawl:
                    self.to_crawl.append(link)
            
            return page_info
            
        except Exception as e:
            print(f"❌ Error scanning {url}: {e}")
            return {
                "URL": url,
                "Title": "Error",
                "Image Count": 0,
                "Links Found": 0,
                "Broken Links": 0,
                "Status": f"❌ Error: {str(e)[:50]}",
                "Crawled At": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
    
    def scan_website(self):
        """Main scanning function"""
        print(f"🔍 Starting complete website scan...")
        print(f"📍 Target: {self.start_url}")
        print(f"🌐 Domain: {self.domain}")
        print(f"📊 Max pages: {self.max_pages}")
        print(f"⏰ Timeout: {self.timeout}s")
        print("=" * 60)
        
        self.start_time = time.time()
        pages_scanned = 0
        
        while self.to_crawl and pages_scanned < self.max_pages:
            # Check timeout
            if time.time() - self.start_time > self.timeout:
                print(f"\n⏰ Timeout reached ({self.timeout}s), stopping scan")
                break
            
            # Get next URL to scan
            current_url = self.to_crawl.pop(0)
            
            if current_url in self.crawled:
                continue
            
            # Mark as crawled
            self.crawled.add(current_url)
            pages_scanned += 1
            
            # Scan the page
            page_info = self.scan_page(current_url)
            if page_info:
                self.results.append(page_info)
            
            # Progress indicator
            progress = (pages_scanned / self.max_pages) * 100
            elapsed = time.time() - self.start_time
            
            print(f"📄 [{pages_scanned:3d}/{self.max_pages}] {current_url}")
            print(f"    Title: {page_info['Title'][:60] if page_info else 'Error'}")
            print(f"    Images: {page_info['Image Count'] if page_info else 0}, Links: {page_info['Links Found'] if page_info else 0}")
            print(f"    Queue: {len(self.to_crawl)} pending, Progress: {progress:.1f}%, Time: {elapsed:.1f}s")
            print()
            
            # Progress summary every 20 pages
            if pages_scanned % 20 == 0:
                print(f"📈 Progress Update: {pages_scanned} pages scanned, {len(self.to_crawl)} in queue")
                print("-" * 60)
        
        return self.results
    
    def save_csv_report(self, filename=None):
        """Save results to CSV file"""
        if not filename:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"website_scan_report_{timestamp}.csv"
        
        try:
            with open(filename, 'w', newline='', encoding='utf-8') as csvfile:
                if self.results:
                    fieldnames = self.results[0].keys()
                    writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
                    writer.writeheader()
                    writer.writerows(self.results)
            
            print(f"📁 Report saved as: {filename}")
            return filename
            
        except Exception as e:
            print(f"❌ Error saving CSV: {e}")
            return None
    
    def print_summary(self):
        """Print scan summary"""
        elapsed = time.time() - self.start_time
        total_images = sum(r.get('Image Count', 0) for r in self.results)
        total_links = sum(r.get('Links Found', 0) for r in self.results)
        total_broken_links = sum(r.get('Broken Links', 0) for r in self.results)
        error_pages = len([r for r in self.results if '❌' in r.get('Status', '')])
        
        print("\n" + "=" * 60)
        print("📊 WEBSITE SCAN SUMMARY")
        print("=" * 60)
        print(f"🌐 Website: {self.start_url}")
        print(f"📄 Pages Scanned: {len(self.results)}")
        print(f"⏱️  Time Taken: {elapsed:.1f} seconds")
        print(f"🖼️  Total Images: {total_images}")
        print(f"🔗 Total Links Found: {total_links}")
        print(f"🔴 Broken Links: {total_broken_links}")
        print(f"❌ Error Pages: {error_pages}")
        print(f"✅ Success Rate: {((len(self.results) - error_pages) / len(self.results) * 100):.1f}%" if self.results else "0%")
        print(f"📋 Queue Remaining: {len(self.to_crawl)}")
        print("=" * 60)

def main():
    """Main function with command line interface"""
    parser = argparse.ArgumentParser(description="Complete Website Scanner")
    parser.add_argument("url", help="Website URL to scan")
    parser.add_argument("-m", "--max-pages", type=int, default=1000, 
                       help="Maximum pages to scan (default: 1000)")
    parser.add_argument("-t", "--timeout", type=int, default=300,
                       help="Timeout in seconds (default: 300)")
    parser.add_argument("-o", "--output", help="Output CSV filename")
    
    args = parser.parse_args()
    
    # Validate URL
    if not args.url.startswith(('http://', 'https://')):
        args.url = 'https://' + args.url
    
    try:
        # Initialize scanner
        scanner = WebsiteScanner(args.url, args.max_pages, args.timeout)
        
        # Start scanning
        results = scanner.scan_website()
        
        # Print summary
        scanner.print_summary()
        
        # Save CSV report
        if results:
            filename = scanner.save_csv_report(args.output)
            print(f"\n🎉 Scan completed successfully!")
            print(f"📁 CSV report: {filename}")
        else:
            print("\n❌ No pages were scanned")
            
    except KeyboardInterrupt:
        print("\n\n⚠️  Scan interrupted by user")
        if hasattr(scanner, 'results') and scanner.results:
            filename = scanner.save_csv_report(args.output)
            print(f"📁 Partial report saved: {filename}")
    except Exception as e:
        print(f"\n❌ Error: {e}")

if __name__ == "__main__":
    main()
