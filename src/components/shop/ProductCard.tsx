import React from 'react';
import type { Product } from '../../types';
import { ShoppingCart, Eye } from 'lucide-react';
import { useDatabase } from '../../context/DatabaseContext';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick, onShowNotification }) => {
  const { addToCart, user } = useDatabase();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Choose default color if available
    const defaultColor = product.colors && product.colors.length > 0 ? product.colors[0] : undefined;
    addToCart(product, defaultColor);
    onShowNotification(`"${product.name}" added to cart!`, 'success');
  };

  return (
    <div 
      onClick={onClick}
      className="glass-panel glass-panel-hover"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '420px',
        overflow: 'hidden',
        cursor: 'pointer',
        position: 'relative'
      }}
    >
      {/* Category Tag */}
      <span style={{
        position: 'absolute',
        top: '12px',
        left: '12px',
        zIndex: 5,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        border: '1px solid var(--glass-border)',
        backdropFilter: 'blur(4px)',
        padding: '4px 10px',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.7rem',
        textTransform: 'uppercase',
        fontWeight: 600,
        letterSpacing: '0.05em',
        color: 'var(--accent-gold)'
      }}>
        {product.category}
      </span>

      {/* Product Image Panel */}
      <div style={{
        width: '100%',
        height: '240px',
        overflow: 'hidden',
        backgroundColor: '#1E1D1D',
        position: 'relative'
      }}>
        <img 
          src={product.image_url} 
          alt={product.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform var(--transition-slow)'
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        />
        
        {/* Hover Overlay Actions */}
        <div 
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '12px',
            display: 'flex',
            gap: '8px',
            zIndex: 4
          }}
        >
          {(!user || user.role === 'user') && (
            <button 
              onClick={handleAddToCart}
              className="btn-primary"
              style={{
                width: '36px',
                height: '36px',
                padding: 0,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
              title="Add to Cart"
            >
              <ShoppingCart size={16} />
            </button>
          )}
          <button 
            className="btn-glass"
            style={{
              width: '36px',
              height: '36px',
              padding: 0,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(0,0,0,0.5)'
            }}
            title="View Details"
          >
            <Eye size={16} />
          </button>
        </div>
      </div>

      {/* Details Container */}
      <div style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
        justifyContent: 'space-between'
      }}>
        <div>
          <h3 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.15rem',
            fontWeight: 500,
            marginBottom: '8px',
            color: 'var(--text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            height: '2.4em',
            lineHeight: '1.2'
          }}>
            {product.name}
          </h3>
          
          {/* Color Indicators Preview */}
          <div style={{ display: 'flex', gap: '6px', marginTop: '12px' }}>
            {product.colors && product.colors.map((c, idx) => (
              <div 
                key={idx}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: c,
                  border: '1px solid rgba(255,255,255,0.2)'
                }}
              />
            ))}
          </div>
        </div>

        {/* Pricing */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '12px'
        }}>
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.25rem',
            fontWeight: 600,
            color: 'var(--accent-gold)'
          }}>
            ${product.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)'
          }}>
            Free Shipping
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
