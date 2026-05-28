import React, { useState } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { X, Trash2, CreditCard, ShoppingBag } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ 
  isOpen, 
  onClose, 
  onNavigate,
  onShowNotification 
}) => {
  const { cart, updateCartQuantity, removeFromCart, checkout } = useDatabase();
  const [checkingOut, setCheckingOut] = useState(false);

  if (!isOpen) return null;

  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    setCheckingOut(true);
    try {
      const res = await checkout();
      if (res.success) {
        onShowNotification(res.message, 'success');
        onClose();
        onNavigate('home');
      } else {
        onShowNotification(res.message, 'error');
      }
    } catch {
      onShowNotification('Checkout failed. Please try again.', 'error');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      zIndex: 1000,
      display: 'flex',
      justifyContent: 'flex-end',
      animation: 'fadeIn 0.2s ease forwards'
    }}>
      {/* Backdrop */}
      <div 
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 0
        }}
      />

      {/* Drawer Panel */}
      <div 
        className="glass-panel"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '450px',
          height: '100%',
          zIndex: 1,
          borderRadius: 0,
          borderLeft: '1px solid var(--glass-border)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          animation: 'slideInRight 0.3s cubic-bezier(0.25, 0.8, 0.25, 1) forwards'
        }}
      >
        {/* Header */}
        <div style={{
          padding: '24px',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingBag size={20} className="text-gold" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Your Shopping Cart</h2>
            <span style={{
              background: 'rgba(255,255,255,0.06)',
              fontSize: '0.75rem',
              padding: '2px 8px',
              borderRadius: '10px',
              color: 'var(--text-secondary)'
            }}>
              {cart.length}
            </span>
          </div>

          <button 
            onClick={onClose} 
            className="btn-glass"
            style={{ width: '36px', height: '36px', padding: 0, borderRadius: '50%' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Cart Item List */}
        <div style={{
          flexGrow: 1,
          overflowY: 'auto',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          {cart.length > 0 ? (
            cart.map((item, idx) => (
              <div 
                key={`${item.product.id}-${item.selectedColor || 'default'}-${idx}`}
                style={{
                  display: 'flex',
                  gap: '16px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px',
                  position: 'relative'
                }}
              >
                {/* Image */}
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  background: 'var(--bg-tertiary)',
                  flexShrink: 0
                }}>
                  <img 
                    src={item.product.image_url} 
                    alt={item.product.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {/* Info */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  flexGrow: 1
                }}>
                  <div>
                    <h4 style={{
                      fontSize: '0.95rem',
                      fontWeight: 500,
                      color: 'var(--text-primary)',
                      lineHeight: '1.2',
                      marginBottom: '4px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 1,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {item.product.name}
                    </h4>

                    {/* Color display */}
                    {item.selectedColor && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Color:</span>
                        <div style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          backgroundColor: item.selectedColor,
                          border: '1px solid rgba(255,255,255,0.2)'
                        }} />
                      </div>
                    )}
                  </div>

                  {/* Quantity Actions & Pricing */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    
                    {/* Qty adjustments */}
                    <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '4px' }}>
                      <button 
                        onClick={() => updateCartQuantity(item.product.id, item.quantity - 1, item.selectedColor)}
                        style={{ padding: '2px 8px', cursor: 'pointer', fontSize: '0.8rem' }}
                      >
                        -
                      </button>
                      <span style={{ padding: '0 8px', fontSize: '0.8rem', fontWeight: 600 }}>
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => updateCartQuantity(item.product.id, item.quantity + 1, item.selectedColor)}
                        style={{ padding: '2px 8px', cursor: 'pointer', fontSize: '0.8rem' }}
                      >
                        +
                      </button>
                    </div>

                    {/* Price */}
                    <span style={{ fontWeight: 600, color: 'var(--accent-gold)', fontSize: '0.95rem' }}>
                      ${(item.product.price * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>

                  </div>
                </div>

                {/* Remove Trash Button */}
                <button 
                  onClick={() => removeFromCart(item.product.id, item.selectedColor)}
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    color: 'var(--text-muted)',
                    cursor: 'pointer'
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.color = 'var(--danger)')}
                  onMouseOut={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
                  title="Remove Item"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              gap: '12px',
              color: 'var(--text-secondary)'
            }}>
              <ShoppingBag size={48} style={{ strokeWidth: 1, color: 'var(--text-muted)' }} />
              <p style={{ fontSize: '0.95rem' }}>Your shopping bag is empty.</p>
              <button 
                onClick={onClose} 
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '8px 16px' }}
              >
                Go Shop Items
              </button>
            </div>
          )}
        </div>

        {/* Footer Billing Details */}
        <div style={{
          padding: '24px',
          borderTop: '1px solid var(--glass-border)',
          background: 'rgba(0,0,0,0.2)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          {/* Subtotal row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Subtotal:</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-gold)' }}>
              ${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>

          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
            Taxes and shipping fees calculated at checkout. Secure SSL simulated connection.
          </p>

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0 || checkingOut}
            className="btn btn-primary"
            style={{
              width: '100%',
              height: '48px',
              marginTop: '8px'
            }}
          >
            {checkingOut ? 'Authorizing Payment...' : (
              <>
                <CreditCard size={18} />
                Proceed to Checkout
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default CartDrawer;
