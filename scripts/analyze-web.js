const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function analyzeWebsite(url) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`Analyzing: ${url}`);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

    const analysis = {
      url,
      brand: {},
      content: {},
      competitors: [],
      businessType: 'unknown',
      timestamp: new Date().toISOString()
    };

    // Extract basic page info
    analysis.brand.title = await page.title();
    analysis.brand.description = await page.evaluate(() => {
      const meta = document.querySelector('meta[name="description"]');
      return meta ? meta.content : '';
    });

    // Extract colors from CSS
    analysis.brand.colors = await page.evaluate(() => {
      const elements = document.querySelectorAll('*');
      const colors = new Set();
      for (let el of elements) {
        const style = window.getComputedStyle(el);
        if (style.color) colors.add(style.color);
        if (style.backgroundColor && style.backgroundColor !== 'rgba(0, 0, 0, 0)') {
          colors.add(style.backgroundColor);
        }
        if (colors.size > 10) break;
      }
      return Array.from(colors).slice(0, 5);
    });

    // Extract headlines and content
    analysis.content.headlines = await page.evaluate(() => {
      const headers = document.querySelectorAll('h1, h2, h3');
      return Array.from(headers).map(h => h.textContent.trim()).slice(0, 10);
    });

    // Look for features, pricing, testimonials
    analysis.content.features = await page.evaluate(() => {
      const features = [];
      const elements = document.querySelectorAll('li, p, div');
      elements.forEach(el => {
        const text = el.textContent.trim();
        if (text.length > 20 && text.length < 200) {
          features.push(text);
        }
      });
      return features.slice(0, 15);
    });

    // Detect business type
    const bodyText = await page.evaluate(() => document.body.textContent.toLowerCase());
    if (bodyText.includes('saas') || bodyText.includes('software')) {
      analysis.businessType = 'saas';
    } else if (bodyText.includes('shop') || bodyText.includes('cart') || bodyText.includes('product')) {
      analysis.businessType = 'ecommerce';
    } else if (bodyText.includes('app')) {
      analysis.businessType = 'app';
    }

    // Save analysis
    const outputPath = path.join('/tmp', 'carousel', 'analysis.json');
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(analysis, null, 2));
    console.log(`Analysis saved to: ${outputPath}`);

    return analysis;
  } finally {
    await browser.close();
  }
}

const url = process.argv[2];
if (!url) {
  console.error('Usage: node analyze-web.js <url>');
  process.exit(1);
}

analyzeWebsite(url).catch(console.error);
