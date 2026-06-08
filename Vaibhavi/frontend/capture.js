import puppeteer from 'puppeteer-core';
import fs from 'fs';

const EDGE_PATH = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
].find(p => fs.existsSync(p));

if (!EDGE_PATH) {
  console.error('Edge or Chrome not found.');
  process.exit(1);
}

const capture = async () => {
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    defaultViewport: { width: 1280, height: 800 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  
  const urls = [
    { url: 'http://localhost:5173/', name: 'home.png' },
    { url: 'http://localhost:5173/blogs', name: 'blogs.png' }
  ];

  for (const { url, name } of urls) {
    try {
      console.log(`Navigating to ${url}...`);
      await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
      // wait a bit for animations
      await new Promise(r => setTimeout(r, 2000));
      await page.screenshot({ path: name, fullPage: true });
      console.log(`Saved ${name}`);
    } catch (e) {
      console.error(`Failed ${url}:`, e);
    }
  }

  await browser.close();
};

capture();
