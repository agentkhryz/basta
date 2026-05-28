import React, { useState } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { ArrowLeft, ShoppingCart, CreditCard, Sparkles, Check } from 'lucide-react';

interface ProductDetailProps {
  productId: string;
  onNavigate: (view: string) => void;
  onOpenCart: () => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ 
  productId, 
  onNavigate, 
  onOpenCart,
  onShowNotification 
}) => {
  const { products, addToCart, user, checkout } = useDatabase();

  // Find product by id
  const product = products.find(p => p.id === productId);

  // Fallback selected color
  const [selectedColor, setSelectedColor] = useState<string>(
    product?.colors && product.colors.length > 0 ? product.colors[0] : ''
  );

  const [quantity, setQuantity] = useState<number>(1);
  const [buyingNow, setBuyingNow] = useState<boolean>(false);

  if (!product) {
    return (
      <div className="page-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>Furniture item not found.</p>
          <button onClick={() => onNavigate('home')} className="btn btn-primary">
            Back to Shop
          </button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    // Requirements: "Add to Cart button"
    addToCart(product, selectedColor || undefined, quantity);
    onShowNotification(`"${product.name}" (${selectedColor || 'Default Color'}) added to cart!`, 'success');
  };

  const handleBuyNow = async () => {
    // Requirements: "Buy Now button"
    // Adds to cart, opens cart/triggers simulated checkout
    addToCart(product, selectedColor || undefined, quantity);
    onOpenCart();
    setBuyingNow(true);
    try {
      onShowNotification('Processing checkout...', 'success');
      const res = await checkout();
      if (res.success) {
        onShowNotification(res.message, 'success');
        onNavigate('home');
      }
    } catch {
      onShowNotification('Failed to complete purchase.', 'error');
    } finally {
      setBuyingNow(false);
    }
  };

  return (
    <div className="page-container anim-fade-in" style={{ paddingBottom: '80px' }}>
      <div className="content-width">
        
        {/* Back Button */}
        <button 
          onClick={() => onNavigate('home')}
          className="btn-glass"
          style={{
            marginBottom: '32px',
            padding: '8px 16px',
            fontSize: '0.85rem'
          }}
        >
          <ArrowLeft size={16} />
          Back to Shop
        </button>

        {/* Product Details Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '48px',
          alignItems: 'start'
        }}>
          
          {/* Left Column: Image */}
          <div className="glass-panel" style={{
            overflow: 'hidden',
            padding: '16px',
            borderRadius: 'var(--radius-lg)'
          }}>
            <div style={{
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              height: '500px',
              background: 'var(--bg-tertiary)'
            }}>
              <img 
                src={product.image_url} 
                alt={product.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            </div>
          </div>

          {/* Right Column: Info */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}>
            
            {/* Tag & Category */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                background: 'var(--accent-gold-light)',
                border: '1px solid var(--accent-gold)',
                color: 'var(--accent-gold)',
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.75rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                {product.category}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Premium Craftsmanship
              </span>
            </div>

            {/* Title & Price */}
            <div>
              <h1 style={{
                fontSize: '2.5rem',
                lineHeight: '1.2',
                marginBottom: '12px',
                color: 'var(--text-primary)'
              }}>
                {product.name}
              </h1>
              
              <div style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '12px'
              }}>
                <span style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '2rem',
                  fontWeight: 600,
                  color: 'var(--accent-gold)'
                }}>
                  ${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                  ${(product.price * 1.2).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </span>
              </div>
            </div>

            <hr style={{ border: 'none', borderBottom: '1px solid var(--glass-border)' }} />

            {/* Description */}
            <div>
              <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Description
              </h3>
              <p style={{
                color: 'var(--text-secondary)',
                fontSize: '1rem',
                lineHeight: '1.7',
                margin: 0
              }}>
                {product.description}
              </p>
            </div>

            {/* Color Variations (Optional Feature implementation) */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                  Color Variation
                </h3>
                <div style={{ display: 'flex', gap: '12px' }}>
                  {product.colors.map((color, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedColor(color)}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: color,
                        border: selectedColor === color ? '2px solid var(--text-primary)' : '2px solid transparent',
                        boxShadow: selectedColor === color ? '0 0 10px rgba(255,255,255,0.4)' : 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'transform var(--transition-fast)'
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.1)')}
                      onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    >
                      {selectedColor === color && (
                        <Check 
                          size={16} 
                          color={
                            // Contrast calculation
                            color === '#F5F5F0' || color === '#EAD8C0' || color === '#E1C7A5' ? '#000000' : '#FFFFFF'
                          } 
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            {(!user || user.role === 'user') && (
              <div>
                <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  Quantity
                </h3>
                <div style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-sm)' }}>
                  <button 
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    style={{ width: '40px', height: '40px', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--text-secondary)' }}
                  >
                    -
                  </button>
                  <span style={{ width: '40px', textAlign: 'center', fontWeight: 'bold' }}>
                    {quantity}
                  </span>
                  <button 
                    onClick={() => setQuantity(q => q + 1)}
                    style={{ width: '40px', height: '40px', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--text-secondary)' }}
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {(!user || user.role === 'user') ? (
              <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                <button 
                  onClick={handleAddToCart}
                  className="btn btn-secondary"
                  style={{ flex: 1, height: '54px' }}
                >
                  <ShoppingCart size={18} />
                  Add to Cart
                </button>
                
                <button 
                  onClick={handleBuyNow}
                  className="btn btn-primary"
                  disabled={buyingNow}
                  style={{ flex: 1, height: '54px' }}
                >
                  <CreditCard size={18} />
                  {buyingNow ? 'Processing...' : 'Buy Now'}
                </button>
              </div>
            ) : (
              <div 
                className="glass-panel" 
                style={{ 
                  padding: '16px 20px', 
                  marginTop: '16px', 
                  borderLeft: '4px solid var(--accent-gold)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <Sparkles size={18} className="text-gold" />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  You are logged in as an Administrator. Purchase options are disabled.
                </span>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};

export default ProductDetail;
