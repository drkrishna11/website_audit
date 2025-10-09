#!/usr/bin/env python3
"""
Example usage of the Website Scanner
"""

from website_scanner import WebsiteScanner

def scan_website_example(url):
    """Example function to scan a website"""
    
    print("🚀 Website Scanner Example")
    print("=" * 50)
    
    # Initialize scanner with custom settings
    scanner = WebsiteScanner(
        start_url=url,
        max_pages=500,  # Limit to 500 pages
        timeout=600     # 10 minutes timeout
    )
    
    # Start scanning
    results = scanner.scan_website()
    
    # Print summary
    scanner.print_summary()
    
    # Save CSV report
    if results:
        filename = scanner.save_csv_report()
        print(f"\n✅ Scan completed! Report saved as: {filename}")
        return filename
    else:
        print("\n❌ No results found")
        return None

if __name__ == "__main__":
    # Example usage
    website_url = "https://example.com"  # Change this to your target website
    
    print("Enter website URL to scan:")
    url = input("URL: ").strip()
    
    if not url:
        url = website_url
        print(f"Using default URL: {url}")
    
    # Scan the website
    report_file = scan_website_example(url)
    
    if report_file:
        print(f"\n📊 Open {report_file} to view the complete scan results!")
