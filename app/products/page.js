// app/products/page.js
'use client';

import { useState, useEffect } from 'react';
import ProductCard from '../../components/ProductCard';

// Sample product data based on your file structure
const sampleProducts = [
  { 
    id: 1, 
    name: "Kids Sports Shoes", 
    price: "$29.99", 
    category: "kids-sport-shoe", 
    image: "/kids_slipper/a.png", 
    rating: 4.5, 
    reviewCount: 42,
    link: "https://www.shein.com/Kids-Sports-Shoes-2024-Spring-Autumn-Hot-Selling-Leather-Upper-Versatile-Chunky-Sneakers-Soft-Sole-Anti-Slip-Boys-Girls-Casual-Shoes-p-52865945.html"
  },
  { 
    id: 2, 
    name: "Kids Sneakers", 
    price: "$24.99", 
    category: "kids-sneaker", 
    image: "/kids_sneaker/a.png", 
    rating: 4.3, 
    reviewCount: 38,
    link: "https://www.shein.com/1-Pair-Unisex-Children-Hook-And-Loop-Casual-Comfortable-Non-Slip-Flat-Sneakers-Suitable-For-Outdoor-Wear-All-Seasons-p-51503505.html"
  },
  { 
    id: 3, 
    name: "Men's Chunky Sneakers", 
    price: "$49.99", 
    category: "man-casual-chunky-sneaker", 
    image: "/man_casual_chunky_sneaker/a.png", 
    rating: 4.7, 
    reviewCount: 72,
    link: "https://www.shein.com/Men-s-Casual-Chunky-Sneakers-Autumn-Winter-Elevator-Sneakers-Fashionable-Versatile-Popular-With-Students-p-26095143.html"
  },
  { 
    id: 4, 
    name: "Dingzu Men's Shoes", 
    price: "$54.99", 
    category: "dingzu-mens-shoe", 
    image: "/dingzu_mens_shoe/a.png", 
    rating: 4.6, 
    reviewCount: 58,
    link: "https://www.shein.com/DINGZU-Men-s-Non-Slip-Wear-Resistant-Breathable-Formal-Outdoor-Lace-Up-Low-Top-Casual-Sports-Shoes-Fashionable-Minimalist-Style-Leather-Men-s-Sports-Shoes-Running-Shoes-Solid-Color-Low-Top-Shoes-Tennis-Shoes-Rubber-Shoes-p-30448496.html"
  },
  { 
    id: 5, 
    name: "Luca Shoes", 
    price: "$52.99", 
    category: "luca-shoe", 
    image: "/luca_shoe/a.png", 
    rating: 4.9, 
    reviewCount: 64,
    link: "https://www.shein.com/SHEIN-X-Luc-a-Bellido-Vate-Women-s-Fashionable-Sporty-Mesh-Surface-White-Lace-Up-Chunky-White-Sneakers-For-Summer-Vacation-Shoes-Summer-Sports-Shoes-Casual-Shoes-Back-To-School-Shoes-College-Student-Shoes-Fall-Shoes-For-Women-Spring-Shoes-Easter-Trainers-Back-To-School-p-21285162.html"
  },
  { 
    id: 6, 
    name: "Women's Casual Shoes", 
    price: "$42.99", 
    category: "women-casual", 
    image: "/women_casual/a.png", 
    rating: 4.3, 
    reviewCount: 47,
    link: "https://www.shein.com/Women-s-Casual-Sports-Shoes-Versatile-Mesh-Breathable-Chunky-Sneakers-Leather-Patchwork-Lightweight-Running-Shoes-Fashion-Personalized-Student-Sports-Shoes-Outdoor-Street-Snap-Party-Lolita-Style-Sequin-Mesh-Shoes-New-Style-Lightweight-Walking-Shoes-For-Women-Hollow-Out-Running-Shoes-For-Vacation-Travel-4-Seasons-Women-Shoes-p-30080987.html"
  },
  { 
    id: 7, 
    name: "Autumn 2025 Sneakers", 
    price: "$59.99", 
    category: "autumn-2025", 
    image: "/autumn_2025/a.png", 
    rating: 4.6, 
    reviewCount: 31,
    link: "https://www.shein.com/2025-Autumn-Sneakers-For-Women-Women-s-Large-Size-Shoes-36-45-Spring-And-Autumn-Mesh-Sports-Shoes-Ultra-Light-Shock-Absorbing-Running-Shoes-White-Laced-Shoes-p-36246089.html"
  },
  { 
    id: 8, 
    name: "Men's Slippers", 
    price: "$19.99", 
    category: "man-slipper", 
    image: "/man_slipper/a.png", 
    rating: 4.1, 
    reviewCount: 29,
    link: "https://www.shein.com/Unisex-Slip-On-Slippers-Men-s-Sports-Slide-Sandals-Durable-Breathable-Soft-Elastic-Cooling-Beach-Slippers-Couple-Style-For-Summer-Holiday-p-100490766.html"
  },
  { 
    id: 9, 
    name: "Women's Slippers", 
    price: "$15.99", 
    category: "women-slipper", 
    image: "/women_slipper/a.png", 
    rating: 4.0, 
    reviewCount: 56,
    link: "https://www.shein.com/Women-s-Cute-Pink-House-Slippers-With-Heart-Shape-Toe-Four-Seasons-Soft-And-Lightweight-Scuffs-Indoor-Non-Slip-Bottom-Slippers-p-25452174.html"
  },
  { 
    id: 10, 
    name: "Kids Slippers", 
    price: "$12.99", 
    category: "kids-slipper", 
    image: "/kids_slipper/a.png", 
    rating: 3.9, 
    reviewCount: 18,
    link: "https://www.shein.com/Kids-Slipper-Boys-Cute-Dog-Design-Indoor-Home-Shower-Non-Slip-Toddler-Sandals-Summer-p-58878384.html"
  }
];

// Category data based on your folder structure
const categories = [
  { id: 'all', name: 'All Products', icon: 'fas fa-grid' },
  { id: 'autumn-2025', name: 'Autumn 2025', icon: 'fas fa-leaf' },
  { id: 'dingzu-mens-shoe', name: "Dingzu Men's Shoes", icon: 'fas fa-shoe-prints' },
  { id: 'kids-slipper', name: 'Kids Slippers', icon: 'fas fa-child' },
  { id: 'kids-sneaker', name: 'Kids Sneakers', icon: 'fas fa-child' },
  { id: 'kids-sport-shoe', name: 'Kids Sport Shoes', icon: 'fas fa-child' },
  { id: 'luca-shoe', name: 'Luca Shoes', icon: 'fas fa-shoe-prints' },
  { id: 'man-casual-chunky-sneaker', name: "Men's Chunky Sneakers", icon: 'fas fa-shoe-prints' },
  { id: 'man-slipper', name: "Men's Slippers", icon: 'fas fa-socks' },
  { id: 'women-casual', name: "Women's Casual", icon: 'fas fa-female' },
  { id: 'women-slipper', name: "Women's Slippers", icon: 'fas fa-socks' }
];

export default function Products() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [products, setProducts] = useState(sampleProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState(60);
  const [imageError, setImageError] = useState({});

  // Function to handle image loading errors
  const handleImageError = (id) => {
    setImageError(prev => ({ ...prev, [id]: true }));
  };

  // Filter products based on active category, search query, and price range
  useEffect(() => {
    let filteredProducts = sampleProducts;
    
    // Apply category filter
    if (activeCategory !== 'all') {
      filteredProducts = filteredProducts.filter(product => product.category === activeCategory);
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filteredProducts = filteredProducts.filter(product => 
        product.name.toLowerCase().includes(query)
      );
    }
    
    // Apply price filter
    const maxPrice = parseFloat(priceRange);
    filteredProducts = filteredProducts.filter(product => {
      const productPrice = parseFloat(product.price.replace('$', ''));
      return productPrice <= maxPrice;
    });
    
    // Apply sorting
    filteredProducts = [...filteredProducts].sort((a, b) => {
      switch(sortBy) {
        case 'price-low':
          return parseFloat(a.price.replace('$', '')) - parseFloat(b.price.replace('$', ''));
        case 'price-high':
          return parseFloat(b.price.replace('$', '')) - parseFloat(a.price.replace('$', ''));
        case 'rating':
          return b.rating - a.rating;
        default:
          return a.id - b.id; // newest first (by ID)
      }
    });
    
    setProducts(filteredProducts);
  }, [activeCategory, searchQuery, sortBy, priceRange]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Shein Product Gallery</h1>
        <p className="text-gray-600 mt-2">Browse our collection of stylish products</p>
      </header>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar with categories */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white rounded-lg shadow p-4 sticky top-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Categories</h2>
            <div className="space-y-2">
              {categories.map(category => (
                <button
                  key={category.id}
                  className={`w-full text-left px-3 py-2 rounded-md hover:bg-pink-50 transition-colors flex items-center ${
                    activeCategory === category.id ? 'bg-pink-500 text-white' : ''
                  }`}
                  onClick={() => setActiveCategory(category.id)}
                >
                  <i className={`${category.icon} mr-2`}></i>
                  {category.name}
                </button>
              ))}
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter by</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Price Range</h3>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>$5</span>
                    <span>${priceRange}</span>
                  </div>
                  <input 
                    type="range" 
                    min="5" 
                    max="120" 
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                    className="w-full h-2 bg-pink-100 rounded-lg appearance-none cursor-pointer" 
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1">
          {/* Search and filters */}
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-lg">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="fas fa-search text-gray-400"></i>
                </div>
                <input 
                  type="text" 
                  placeholder="Search for products..." 
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-md w-full focus:ring-pink-500 focus:border-pink-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">Sort by:</span>
                <select 
                  className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:ring-pink-500 focus:border-pink-500"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Rating</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product grid */}
          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map(product => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  imageError={imageError[product.id]} 
                  onImageError={() => handleImageError(product.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-search text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">No products found matching your criteria</p>
            </div>
          )}

          {/* Pagination */}
          <div className="mt-8 flex justify-center">
            <nav className="flex items-center gap-1">
              <button className="px-3 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-50">
                <i className="fas fa-chevron-left"></i>
              </button>
              <button className="px-3 py-1 rounded border border-pink-500 bg-pink-500 text-white">1</button>
              <button className="px-3 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-50">2</button>
              <button className="px-3 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-50">3</button>
              <span className="px-2 text-gray-500">...</span>
              <button className="px-3 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-50">8</button>
              <button className="px-3 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-50">
                <i className="fas fa-chevron-right"></i>
              </button>
            </nav>
          </div>
        </main>
      </div>
    </div>
  );
}