const candidates = {
  wallet: 'https://images.unsplash.com/photo-1590247813693-5541d1c609fd?w=600&auto=format&fit=crop&q=80',
  charger: 'https://images.unsplash.com/photo-1616440347437-b1c73416efc2?w=600&auto=format&fit=crop&q=80',
  powerbank: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=600&auto=format&fit=crop&q=80',
  belt: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=600&auto=format&fit=crop&q=80'
};

async function testCandidates() {
  for (const [name, url] of Object.entries(candidates)) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      console.log(`${name}: Status ${res.status}`);
    } catch (err) {
      console.log(`${name}: Error ${err.message}`);
    }
  }
}

testCandidates();
