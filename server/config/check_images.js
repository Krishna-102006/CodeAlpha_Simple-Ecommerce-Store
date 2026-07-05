// Use global fetch
const { mockProducts } = require('./mockData');

async function checkUrls() {
  console.log('Checking product image URLs...');
  for (const product of mockProducts) {
    try {
      const res = await fetch(product.image, { method: 'HEAD' });
      if (res.status === 200) {
        console.log(`✅ [OK] ${product.title}: URL verified`);
      } else {
        console.log(`❌ [FAILED] ${product.title}: Status ${res.status} for URL: ${product.image}`);
      }
    } catch (err) {
      console.log(`❌ [ERROR] ${product.title}: ${err.message} for URL: ${product.image}`);
    }
  }
}

checkUrls();
