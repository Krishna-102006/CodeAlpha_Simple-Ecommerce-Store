const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/product.model');

// Load env vars
dotenv.config();

const products = [
  {
    title: 'Premium Smart Watch',
    description: 'Sleek and elegant design featuring fitness tracking, heart rate monitor, sleep analysis, and notifications on a gorgeous high-definition display.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=600&auto=format&fit=crop&q=80',
    price: 3999.00,
    stock: 25
  },
  {
    title: 'Wireless Noise-Cancelling Headphones',
    description: 'Experience rich, immersive audio with active noise-cancellation. Features ergonomic memory foam earcups and up to 40 hours of playtime.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    price: 9999.00,
    stock: 15
  },
  {
    title: 'Bluetooth Portable Speaker',
    description: 'Compact but powerful speaker with deep bass, IPX7 waterproof rating, and 24-hour battery life. Perfect for outdoor gatherings.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop&q=80',
    price: 2499.00,
    stock: 50
  },
  {
    title: 'Classic Casual Hoodie',
    description: 'Super soft cotton-blend hoodie with double-layer drawstring hood, front kangaroo pocket, and ribbed cuffs. Comfortable and stylish.',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80',
    price: 1499.00,
    stock: 30
  },
  {
    title: 'Summer Breeze Sun Dress',
    description: 'Lightweight, breathable floral dress featuring adjustable shoulder straps and elegant silhouette. Perfect for warm sunny days.',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&auto=format&fit=crop&q=80',
    price: 1299.00,
    stock: 20
  },
  {
    title: 'Vintage Denim Jacket',
    description: 'Rugged and timeless denim jacket with metal buttons, chest flap pockets, and side welt pockets. A true wardrobe staple.',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&auto=format&fit=crop&q=80',
    price: 2499.00,
    stock: 18
  },
  {
    title: 'Pro-Lite Running Sneakers',
    description: 'Engineered with breathable mesh upper and responsive cushioned sole for peak performance and ultimate all-day comfort.',
    category: 'Shoes',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
    price: 4999.00,
    stock: 40
  },
  {
    title: 'Handcrafted Leather Boots',
    description: 'Premium full-grain leather boots with durable rubber outsoles. Built to withstand elements while offering sophisticated style.',
    category: 'Shoes',
    image: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=600&auto=format&fit=crop&q=80',
    price: 5999.00,
    stock: 12
  },
  {
    title: 'Minimalist Leather Wallet',
    description: 'Slim bifold wallet crafted from genuine leather, offering RFID blocking technology and multiple card slots without bulk.',
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1590247813693-5541d1c609fd?w=600&auto=format&fit=crop&q=80',
    price: 799.00,
    stock: 60
  },
  {
    title: 'Classic Designer Sunglasses',
    description: 'Features polarized UV400 lenses and lightweight metal frames, combining high-grade eye protection with timeless look.',
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80',
    price: 1199.00,
    stock: 35
  },
  {
    title: 'Wireless Charging Pad',
    description: 'Fast wireless charger compatible with Qi-enabled smartphones and earbuds. Sleek anti-slip design with indicator LED.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1616440347437-b1c73416efc2?w=600&auto=format&fit=crop&q=80',
    price: 1299.00,
    stock: 40
  },
  {
    title: 'Slim Fit Chinos',
    description: 'Comfortable stretch cotton chinos in classic khaki. Designed with flat-front styling and side pockets for casual or formal wear.',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?w=600&auto=format&fit=crop&q=80',
    price: 1799.00,
    stock: 22
  },
  {
    title: 'Slip-On Loafers',
    description: 'Casual and elegant canvas loafers with soft cushioned insoles. Lightweight construction perfect for everyday comfort.',
    category: 'Shoes',
    image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&auto=format&fit=crop&q=80',
    price: 1999.00,
    stock: 15
  },
  {
    title: 'Waterproof Travel Backpack',
    description: 'Spacious multi-compartment backpack with dedicated 15.6-inch laptop sleeve and built-in USB charging port. Durable and weather-resistant.',
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
    price: 2999.00,
    stock: 25
  },
  {
    title: 'Stainless Steel Water Bottle',
    description: 'Double-walled vacuum insulated flask that keeps drinks ice cold for 24 hours or piping hot for 12. Durable powder coated finish.',
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80',
    price: 999.00,
    stock: 45
  },
  {
    title: 'Fast-Charging Power Bank',
    description: '20,000mAh high-capacity portable charger with dual USB-C Power Delivery ports. Fast charges phones up to 4 times.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=600&auto=format&fit=crop&q=80',
    price: 1999.00,
    stock: 60
  },
  {
    title: 'RGB Gaming Mouse',
    description: 'Ergonomic wired gaming mouse with adjustable DPI up to 16,000, customizable RGB lighting, and 7 programmable buttons.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80',
    price: 1499.00,
    stock: 30
  },
  {
    title: 'Crewneck Cotton Sweatshirt',
    description: 'Classic crewneck pullover sweatshirt made from premium organic cotton fleece. Breathable warmth and tailored fit.',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1578932750294-f5075e85f44a?w=600&auto=format&fit=crop&q=80',
    price: 1199.00,
    stock: 40
  },
  {
    title: 'Premium Polo Shirt',
    description: 'Stylish knitted polo shirt with a flat-knit collar and three-button placket. Crafted from soft, breathable pique cotton.',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=600&auto=format&fit=crop&q=80',
    price: 899.00,
    stock: 55
  },
  {
    title: 'Cargo Utility Pants',
    description: 'Durable multi-pocket cargo pants built with ripstop cotton fabric. Comfort-fit waistband, perfect for outdoor excursions.',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1517423568366-8b83523034fd?w=600&auto=format&fit=crop&q=80',
    price: 2199.00,
    stock: 20
  },
  {
    title: 'Lightweight Cushion Runners',
    description: 'Highly flexible road running shoes with ultra-cushioned midsoles and durable rubber grids for superior shock absorption.',
    category: 'Shoes',
    image: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&auto=format&fit=crop&q=80',
    price: 3499.00,
    stock: 28
  },
  {
    title: 'Suede Chelsea Boots',
    description: 'Elegant Chelsea boots crafted from premium water-resistant suede leather with elasticated side gussets and pull tabs.',
    category: 'Shoes',
    image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&auto=format&fit=crop&q=80',
    price: 4999.00,
    stock: 14
  },
  {
    title: 'Polarized Aviator Sunglasses',
    description: 'Timeless aviator shades featuring polarized scratch-resistant lenses and double-bridge lightweight alloy frames.',
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80',
    price: 1399.00,
    stock: 30
  },
  {
    title: 'Full-Grain Leather Belt',
    description: 'Classic formal belt handmade from genuine full-grain leather, featuring a heavy-duty polished steel buckle.',
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=600&auto=format&fit=crop&q=80',
    price: 999.00,
    stock: 50
  },
  {
    title: 'Smart Key Organizer',
    description: 'Compact key holder made of aerospace-grade aluminum. Eliminates key jingle and holds up to 8 keys neatly.',
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=600&auto=format&fit=crop&q=80',
    price: 699.00,
    stock: 70
  }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';
    console.log('Connecting to database for seeding...');
    await mongoose.connect(mongoUri);
    console.log('Database connected.');

    console.log('Clearing existing products...');
    await Product.deleteMany({});
    console.log('Existing products cleared.');

    console.log('Inserting seed products...');
    await Product.insertMany(products);
    console.log('Database seeded successfully with 25 products!');

    await mongoose.disconnect();
    console.log('Database disconnected.');
    process.exit(0);
  } catch (error) {
    console.error('Error during database seeding:', error);
    process.exit(1);
  }
};

const runSeed = async () => {
  await seedDB();
};

runSeed();
