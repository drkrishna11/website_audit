# MTSEO - Website SEO Analyzer

A powerful web-based SEO analysis tool that crawls websites and provides detailed insights about image optimization, missing alt text, and broken images.

🌐 **Live Demo**: [Deploy on Render](https://render.com) | 📊 **Features**: Image Analysis, SEO Scoring, CSV Reports

## 🚀 Features

- **Beautiful Web Interface**: Modern, responsive design with animated background
- **Comprehensive SEO Analysis**: Analyzes images, alt text, and broken links
- **Real-time Crawling**: Crawls multiple pages to provide complete analysis
- **CSV Export**: Download detailed reports in CSV format
- **SEO Scoring**: Provides overall SEO score based on image optimization
- **Actionable Recommendations**: Get specific suggestions to improve your SEO

## 📋 Prerequisites

- Python 3.7 or higher
- pip (Python package installer)

## 🚀 Quick Deploy on Render

### One-Click Deploy
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

### Manual Deploy
1. **Fork this repository** on GitHub
2. **Go to [render.com](https://render.com)** and sign up
3. **Create a new Web Service**:
   - Connect your GitHub account
   - Select this repository
   - Use these settings:
     - **Environment**: Python 3
     - **Build Command**: `pip install -r requirements.txt`
     - **Start Command**: `gunicorn app:app`
4. **Deploy** and get your live URL!

## 🛠️ Local Development

1. **Clone this repository**:
   ```bash
   git clone https://github.com/yourusername/seo-audit.git
   cd seo-audit
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run locally**:
   ```bash
   python app.py
   ```
   
   Open `http://localhost:5000` in your browser

### Analyze a Website

1. **Enter a URL** in the input field (e.g., `example.com` or `https://example.com`)
2. **Click "Analyze"** to start the SEO analysis
3. **View Results** in the popup modal showing:
   - SEO Score
   - Pages Analyzed
   - Total Images
   - Missing Alt Text
   - Broken Images
   - Recommendations
4. **Download CSV Report** for detailed analysis data

## 📊 What Gets Analyzed

- **Image Alt Text**: Checks if images have descriptive alt text
- **Image Status**: Verifies if images load properly (200 status)
- **Image Size**: Reports file sizes for optimization insights
- **Image Format**: Identifies image formats (JPG, PNG, WebP, etc.)
- **Page Coverage**: Crawls multiple pages for comprehensive analysis

## 🔧 Technical Details

### Backend (Python Flask)
- **Crawling Engine**: BeautifulSoup + Requests
- **Image Analysis**: Head requests for metadata
- **CSV Export**: Built-in CSV generation
- **CORS Support**: Cross-origin requests enabled

### Frontend (HTML/CSS/JavaScript)
- **Responsive Design**: Works on desktop and mobile
- **Animated Background**: Beautiful gradient animations
- **Modal Results**: Clean results display
- **Real-time Updates**: Live analysis progress

## 📁 Project Structure

```
seo-audit/
├── app.py              # Flask backend server
├── index.html          # Main web interface
├── styles.css          # CSS styling
├── script.js           # Frontend JavaScript
├── requirements.txt    # Python dependencies
└── README.md          # This file
```

## 🎨 Customization

### Modify Analysis Depth
Edit `max_pages = 10` in `app.py` to crawl more/fewer pages.

### Change Scoring Algorithm
Modify the SEO scoring logic in the `analyze_seo()` function.

### Update Styling
Edit `styles.css` to customize colors, fonts, and layout.

## 🐛 Troubleshooting

### "Analysis failed" Error
- Make sure the Python server is running (`python app.py`)
- Check that the URL is valid and accessible
- Ensure your internet connection is working

### Server Won't Start
- Verify Python 3.7+ is installed
- Run `pip install -r requirements.txt`
- Check if port 5000 is available

### CORS Errors
- The server includes CORS headers, but if issues persist, ensure you're accessing via `http://localhost:5000`

## 📈 Example Output

```
🔍 Starting SEO analysis for: https://example.com
Crawled: https://example.com (1 pages)
Crawled: https://example.com/about (2 pages)
✅ Analysis completed! Pages: 2, Images: 15

SEO Score: 85.2
Pages Analyzed: 2
Total Images: 15
Missing Alt Text: 2
Broken Images: 0
```

## 🤝 Contributing

Feel free to submit issues, feature requests, or pull requests to improve this tool!

## 📄 License

This project is open source and available under the MIT License.
