const puppeteer = require('puppeteer');

async function scrapeSheinSearch({ query, pageNumber = 1 }) {
	let browser;
	try {
		browser = await puppeteer.launch({
			headless: true,
			args: ['--no-sandbox', '--disable-setuid-sandbox'],
		});

		const page = await browser.newPage();
		await page.setUserAgent(
			'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'
		);

		// Capture JSON API responses to extract products reliably
		const captured = [];
		page.on('response', async (res) => {
			try {
				const ct = res.headers()['content-type'] || '';
				const url = res.url();
				if (!ct.includes('application/json')) return;
				if (!/search|goods|product|api/i.test(url)) return;
				const json = await res.json();
				const collect = (node) => {
					if (!node) return;
					if (Array.isArray(node)) { node.forEach(collect); return; }
					if (typeof node === 'object') {
						const id = node.goods_id || node.goodsId || node.product_id || node.productId || node.id;
						const name = node.goods_name || node.goodsName || node.name || node.title;
						const image = node.goods_img || node.goodsImg || node.image || node.img_url || node.cover;
						const priceRaw = node.sale_price || node.salePrice || node.price || node.salePriceAmount;
						const urlField = node.goods_url || node.url || node.link;
						if (id && (name || image)) {
							captured.push({ id, name, image, priceRaw, url: urlField });
						}
						for (const k in node) collect(node[k]);
					}
				};
				collect(json);
			} catch {}
		});

		// Go to homepage then perform search interaction to get consistent DOM
        await page.goto('https://www.shein.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });

		// Try to accept cookie/region popups if present
		try {
			await page.waitForSelector('button, [role="button"]', { timeout: 5000 });
			await page.evaluate(() => {
				const btns = Array.from(document.querySelectorAll('button, [role="button"]'));
				const accept = btns.find(b => /accept|agree|continue|got it|ok/i.test(b.textContent || ''));
				if (accept) accept.click();
			});
		} catch {}

        // Perform search in-page to navigate to results
        try {
            await page.waitForSelector('input[type="search"], input[name="search"], [data-e2e="header-search-input"]', { timeout: 8000 });
            await page.evaluate((q) => {
                const input = document.querySelector('input[type="search"], input[name="search"], [data-e2e="header-search-input"]');
                if (input) {
                    input.focus();
                    input.value = '';
                }
            }, query);
            await page.type('input[type="search"], input[name="search"], [data-e2e="header-search-input"]', query, { delay: 50 });
            await page.keyboard.press('Enter');
            await page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 });
            // Try to navigate to a specific page if provided
            if (pageNumber && pageNumber > 1) {
                const url = new URL(page.url());
                url.searchParams.set('page', String(pageNumber));
                await page.goto(url.toString(), { waitUntil: 'domcontentloaded', timeout: 20000 });
            }
        } catch {}

		// Auto-scroll to load more products
		await page.evaluate(async () => {
			await new Promise((resolve) => {
				let scrolled = 0;
				const distance = 600;
				const timer = setInterval(() => {
					window.scrollBy(0, distance);
					scrolled += distance;
					if (scrolled > 8000) {
						clearInterval(timer);
						resolve();
					}
				}, 300);
			});
		});
		await new Promise(resolve => setTimeout(resolve, 800));

		// Debug: dump HTML and screenshot to inspect DOM (dev only)
		try {
			const fs = require('fs');
			if (!fs.existsSync('tmp')) fs.mkdirSync('tmp');
			const html = await page.content();
			fs.writeFileSync(`tmp/shein_search_${Date.now()}.html`, html);
			await page.screenshot({ path: `tmp/shein_search_${Date.now()}.png`, fullPage: true });
		} catch {}

		// Attempt internal search API call from within page context
		try {
			const apiProducts = await page.evaluate(async (query, pageNumber) => {
				try {
					const params = new URLSearchParams({ keyword: query, page: String(pageNumber), pageSize: '60' });
					const res = await fetch(`/api/search/v2?${params.toString()}`, { credentials: 'include' });
					if (!res.ok) return [];
					const data = await res.json();
					const list = data?.info?.goods || data?.goods || data?.items || [];
					return list.map((p) => {
						const id = p.goods_id || p.goodsId || p.product_id || p.id;
						const name = p.goods_name || p.goodsName || p.name;
						const image = p.goods_img || p.goodsImg || p.image;
						const price = parseFloat((p.sale_price || p.salePrice || p.price || '').toString().replace(/[^0-9.]/g, '')) || 0;
						const originalPrice = p.ori_price || p.originalPrice || null;
						const url = p.goods_url || p.url || '';
						return { id, name, price, originalPrice, image, url };
					}).filter(Boolean);
				} catch {
					return [];
				}
			}, query, pageNumber);

			if (Array.isArray(apiProducts) && apiProducts.length > 0) {
				await browser.close();
				// Normalize URLs for images starting with //
				return apiProducts.map(p => ({
					...p,
					image: p.image ? (p.image.startsWith('http') ? p.image : p.image.startsWith('//') ? 'https:' + p.image : p.image) : '',
				}));
			}
		} catch {}

		// Adjust selectors as Shein DOM changes frequently; don't hard fail
		try {
			await page.waitForSelector('a[href*="/p-"] img, [data-e2e="product-card"] img, .S-product-item img', { timeout: 15000 });
		} catch {}

		const products = await page.evaluate(() => {
			const toAbs = (u) => {
				if (!u) return '';
				if (u.startsWith('http')) return u;
				if (u.startsWith('//')) return 'https:' + u;
				return u;
			};
			const nodeSet = new Set();
			for (const sel of ['[data-e2e="product-card"]', '.S-product-item', 'a[href*="/p-"]']) {
				for (const el of document.querySelectorAll(sel)) nodeSet.add(el);
			}
			const cardNodes = Array.from(nodeSet);
			return cardNodes
				.map((card) => {
					try {
						const scope = card.closest('[data-e2e="product-card"]') || card;
						const linkEl = scope.querySelector('a[href*="/p-"]') || (scope.tagName === 'A' ? scope : null);
						const imgEl = scope.querySelector('img');
						const nameEl = scope.querySelector('[data-e2e="product-card-name"], .S-product-item__name');
						const priceEl = scope.querySelector('[data-e2e="product-card-price"], .S-product-item__price');
						const origPriceEl = scope.querySelector('.S-product-item__ori-price');

						const url = toAbs(linkEl?.href || '');
						const idMatch = url.match(/\/(p|product)-?(\d+)/i) || url.match(/-(\d+)\.html/);
						const id = (idMatch && (idMatch[2] || idMatch[1])) || scope.getAttribute('data-id') || String(Date.now() + Math.random());
						const name = (imgEl?.alt && imgEl.alt.trim()) || (nameEl?.textContent && nameEl.textContent.trim()) || linkEl?.getAttribute('title') || linkEl?.getAttribute('aria-label') || 'Unnamed';
						const priceText = priceEl ? priceEl.textContent : scope.textContent;
						const price = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;
						const originalPrice = origPriceEl ? parseFloat(origPriceEl.textContent.replace(/[^0-9.]/g, '')) : null;
						const image = toAbs(imgEl?.getAttribute('src') || imgEl?.getAttribute('data-src') || imgEl?.getAttribute('data-lazy-src') || '');

						return { id, name, price, originalPrice, image, url };
					} catch (e) {
						return null;
					}
				})
				.filter(Boolean);
		});

		// Fallback: try to parse embedded JSON state (Next.js data)
		let jsonProducts = [];
		try {
			const state = await page.evaluate(() => {
				try {
					const el = document.querySelector('#__NEXT_DATA__');
					if (el && el.textContent) return JSON.parse(el.textContent);
					if (window.__NEXT_DATA__) return window.__NEXT_DATA__;
				} catch {}
				return null;
			});
			if (state) {
				// Recursively find product-like arrays
				const found = [];
				const visit = (node) => {
					if (!node) return;
					if (Array.isArray(node)) {
						for (const item of node) visit(item);
						return;
					}
					if (typeof node === 'object') {
						const keys = Object.keys(node);
						// Heuristic: product card fields commonly present
						if (
							('goods_id' in node || 'goodsId' in node || 'product_id' in node) &&
							('goods_name' in node || 'name' in node || 'goodsName' in node)
						) {
							found.push(node);
						}
						for (const k of keys) visit(node[k]);
					}
				};
				visit(state);
				jsonProducts = found.map((p) => {
					const id = p.goods_id || p.goodsId || p.product_id || p.id || String(Date.now() + Math.random());
					const name = p.goods_name || p.goodsName || p.name || 'Unnamed';
					const image = (p.goods_img || p.goodsImg || p.image || '').replace(/^\/+/, '//');
					const price = parseFloat((p.sale_price || p.salePrice || p.price || '').toString().replace(/[^0-9.]/g, '')) || 0;
					const originalPrice = p.ori_price || p.originalPrice || null;
					const url = p.goods_url || p.url || '';
					return { id, name, price, originalPrice, image: image ? (image.startsWith('http') ? image : 'https:' + image) : '', url };
				});
			}
		} catch {}

		// Merge network-captured items
		const capturedMapped = captured.map((p) => {
			const toAbs = (u) => {
				if (!u) return '';
				const s = String(u);
				if (s.startsWith('http')) return s;
				if (s.startsWith('//')) return 'https:' + s;
				return s;
			};
			const price = parseFloat((p.priceRaw || '').toString().replace(/[^0-9.]/g, '')) || 0;
			return { id: String(p.id), name: p.name || 'Unnamed', price, originalPrice: null, image: toAbs(p.image || ''), url: toAbs(p.url || '') };
		});

		const combined = [...capturedMapped, ...products, ...jsonProducts];
		// Deduplicate by URL/id to avoid repeats
		const seen = new Set();
		const unique = [];
		for (const p of combined) {
			const key = (p.id || '') + '|' + (p.url || '') + '|' + (p.image || '');
			if (!seen.has(key)) { seen.add(key); unique.push(p); }
		}

		await browser.close();
		return unique;
	} catch (error) {
		if (browser) await browser.close();
		throw error;
	}
}

module.exports = { scrapeSheinSearch };


