// components/ProductCard.js
import Image from 'next/image';
import { useState } from 'react';

export default function ProductCard({ product, imageError, onImageError }) {
  const [imgError, setImgError] = useState(imageError);
  
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={i} className="fas fa-star text-yellow-400"></i>);
    }
    
    if (hasHalfStar) {
      stars.push(<i key="half" className="fas fa-star-half-alt text-yellow-400"></i>);
    }
    
    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<i key={`empty-${i}`} className="far fa-star text-yellow-400"></i>);
    }
    
    return stars;
  };

  const handleImageError = () => {
    setImgError(true);
    onImageError();
  };

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-xl transition-shadow duration-300 overflow-hidden">
      <div className="relative aspect-[3/4] bg-gray-100">
        {!imgError ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            onError={handleImageError}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <i className="fas fa-image text-4xl text-gray-300"></i>
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.name}</h3>
        
        <div className="flex justify-between items-center mb-3">
          <span className="text-xl font-bold text-pink-600">
            {product.price}
          </span>
          <div className="flex items-center">
            <div className="flex">
              {renderStars(product.rating)}
            </div>
            <span className="ml-1 text-sm text-gray-600">({product.reviewCount})</span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <a
            href={product.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-pink-600 text-white text-center py-2 px-4 rounded-md hover:bg-pink-700 transition-colors text-sm font-medium"
          >
            View on Shein
          </a>
          {/* <button className="p-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
            <i className="fas fa-heart text-gray-600"></i>
          </button> */}
        </div>
      </div>
    </div>
  );
}