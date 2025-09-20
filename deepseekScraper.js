const puppeteer = require('puppeteer');
const fs = require('fs');

async function scrapeSheinShoes() {
    console.log('Launching browser...');
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    // Set a realistic user agent
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
    
    try {
        console.log('Navigating to Shein...');
        await page.goto('https://www.shein.com/pdsearch/shoes/', { 
            waitUntil: 'networkidle2',
            timeout: 60000 
        });
        
        console.log('Waiting for product elements to load...');
        // Wait for product elements to be present
        await page.waitForSelector('.S-product-item', { timeout: 30000 });
        
        // Scroll page to load more products
        console.log('Scrolling to load more products...');
        await autoScroll(page);
        
        console.log('Extracting product data...');
        // Extract product data
        const products = await page.evaluate(() => {
            const productElements = document.querySelectorAll('.S-product-item');
            const results = [];
            
            productElements.forEach((element) => {
                // Extract product name
                const nameElement = element.querySelector('.product-name');
                const name = nameElement ? nameElement.innerText.trim() : 'Unknown Product';
                
                // Extract price
                const priceElement = element.querySelector('.normal-price-ctr .amount');
                const price = priceElement ? priceElement.innerText.trim() : 'Price not available';
                
                // Extract image URL
                const imgElement = element.querySelector('img');
                const imageUrl = imgElement ? imgElement.src : '';
                
                // Extract product link
                const linkElement = element.querySelector('a');
                const productUrl = linkElement ? linkElement.href : '';
                
                // Extract rating if available
                const ratingElement = element.querySelector('.product-star');
                const rating = ratingElement ? ratingElement.getAttribute('aria-label') : 'No rating';
                
                if (name !== 'Unknown Product') {
                    results.push({
                        name,
                        price,
                        imageUrl,
                        productUrl,
                        rating,
                        scrapedAt: new Date().toISOString()
                    });
                }
            });
            
            return results;
        });
        
        console.log(`Successfully scraped ${products.length} products`);
        
        // Limit to 20 products
        const limitedProducts = products.slice(0, 20);
        
        // Save to JSON file
        const fileName = `shein-shoes-${Date.now()}.json`;
        fs.writeFileSync(fileName, JSON.stringify(limitedProducts, null, 2));
        console.log(`Data saved to ${fileName}`);
        
        // Also save to a fixed filename for easy access
        fs.writeFileSync('shein-shoes-latest.json', JSON.stringify(limitedProducts, null, 2));
        console.log('Data also saved to shein-shoes-latest.json');
        
        await browser.close();
        return limitedProducts;
        
    } catch (error) {
        console.error('Error during scraping:', error);
        await browser.close();
        throw error;
    }
}

// Helper function to auto-scroll the page
async function autoScroll(page) {
    await page.evaluate(async () => {
        await new Promise((resolve) => {
            let totalHeight = 0;
            const distance = 500;
            const timer = setInterval(() => {
                const scrollHeight = document.body.scrollHeight;
                window.scrollBy(0, distance);
                totalHeight += distance;
                
                if (totalHeight >= scrollHeight) {
                    clearInterval(timer);
                    resolve();
                }
            }, 200);
        });
    });
}

// Run the scraper
scrapeSheinShoes()
    .then(products => {
        console.log('Scraping completed successfully!');
        console.log('Sample product:', products[0]);
    })
    .catch(error => {
        console.error('Scraping failed:', error);
    });