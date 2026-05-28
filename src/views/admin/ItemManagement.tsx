import React, { useState, useEffect } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import type { Product } from '../../types';
import { 
  ArrowLeft, Plus, Edit2, EyeOff, Eye, Shield, X, Save, Box
} from 'lucide-react';

interface ItemManagementProps {
  onNavigate: (view: string) => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const ItemManagement: React.FC<ItemManagementProps> = ({ onNavigate, onShowNotification }) => {
  const { products, addProduct, editProduct, hideProduct, refreshProducts, user } = useDatabase();
  
  // Reload all products (including hidden/soft-deleted ones)
  useEffect(() => {
    refreshProducts(true);
  }, []);

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState<Product['category']>('Chairs');
  const [colorsInput, setColorsInput] = useState(''); // Comma separated Hex
  const [submitting, setSubmitting] = useState(false);

  if (!user || user.role !== 'admin') {
    return (
      <div className="page-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Access denied. Administrators only.</p>
      </div>
    );
  }

  // Parse colors preview in real-time
  const parsedColors = colorsInput
    .split(',')
    .map(c => c.trim())
    .filter(c => /^#[0-9A-F]{6}$/i.test(c) || /^#[0-9A-F]{3}$/i.test(c));

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setName('');
    setPrice('');
    setDescription('');
    setImageUrl('');
    setCategory('Chairs');
    setColorsInput('#FAF8F5, #C5A880, #1E1E1E');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setPrice(product.price.toString());
    setDescription(product.description);
    setImageUrl(product.image_url);
    setCategory(product.category);
    setColorsInput(product.colors.join(', '));
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!name.trim() || !price || !imageUrl.trim() || !description.trim()) {
      onShowNotification('Please fill in all required fields.', 'error');
      return;
    }
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice < 0) {
      onShowNotification('Please enter a valid positive price.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const productPayload = {
        name,
        price: numPrice,
        description,
        image_url: imageUrl,
        category,
        colors: parsedColors.length > 0 ? parsedColors : ['#FFFFFF']
      };

      let res;
      if (editingProduct) {
        // Edit Mode
        res = await editProduct(editingProduct.id, productPayload);
        if (res.success) {
          onShowNotification(`"${name}" updated successfully!`, 'success');
        }
      } else {
        // Create Mode
        res = await addProduct(productPayload);
        if (res.success) {
          onShowNotification(`"${name}" added to inventory!`, 'success');
        }
      }

      if (res && res.success) {
        setIsModalOpen(false);
        // Refresh products including hidden
        await refreshProducts(true);
      } else {
        onShowNotification(res?.error || 'Database operation failed.', 'error');
      }
    } catch {
      onShowNotification('An unexpected error occurred.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleHideProduct = async (product: Product) => {
    if (window.confirm(`Are you sure you want to hide "${product.name}" from customers?`)) {
      const res = await hideProduct(product.id);
      if (res.success) {
        onShowNotification(`"${product.name}" hidden from customer catalog.`, 'success');
        await refreshProducts(true);
      } else {
        onShowNotification(res.error || 'Failed to hide product.', 'error');
      }
    }
  };

  const handleRestoreProduct = async (product: Product) => {
    // Restoring soft deleted item (updating is_deleted = false)
    const res = await editProduct(product.id, { is_deleted: false });
    if (res.success) {
      onShowNotification(`"${product.name}" restored to storefront catalog!`, 'success');
      await refreshProducts(true);
    } else {
      onShowNotification(res.error || 'Failed to restore product.', 'error');
    }
  };

  return (
    <div className="page-container anim-fade-in" style={{ paddingBottom: '80px' }}>
      <div className="content-width">
        
        {/* Back navigation */}
        <button 
          onClick={() => onNavigate('admin-dashboard')}
          className="btn-glass"
          style={{
            marginBottom: '32px',
            padding: '8px 16px',
            fontSize: '0.85rem'
          }}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>

        {/* Dashboard Title Card */}
        <div className="glass-panel" style={{
          padding: '24px 32px',
          marginBottom: '32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-gold)', marginBottom: '4px' }}>
              <Shield size={16} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Inventory Management
              </span>
            </div>
            <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>
              Furniture Listings Console
            </h2>
          </div>

          <button 
            onClick={handleOpenAddModal}
            className="btn btn-primary"
          >
            <Plus size={18} />
            Add New Furniture
          </button>
        </div>

        {/* Products Table Display */}
        <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: '0.9rem'
          }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '16px 8px' }}>Image</th>
                <th style={{ padding: '16px 8px' }}>Furniture Name</th>
                <th style={{ padding: '16px 8px' }}>Category</th>
                <th style={{ padding: '16px 8px' }}>Price</th>
                <th style={{ padding: '16px 8px' }}>Colors</th>
                <th style={{ padding: '16px 8px' }}>Status</th>
                <th style={{ padding: '16px 8px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? (
                products.map((prod) => (
                  <tr 
                    key={prod.id} 
                    style={{ 
                      borderBottom: '1px solid var(--glass-border)',
                      opacity: prod.is_deleted ? 0.5 : 1,
                      backgroundColor: prod.is_deleted ? 'rgba(255,255,255,0.01)' : 'transparent',
                      transition: 'all 0.2s'
                    }}
                  >
                    {/* Image */}
                    <td style={{ padding: '12px 8px' }}>
                      <img 
                        src={prod.image_url} 
                        alt={prod.name}
                        style={{
                          width: '54px',
                          height: '54px',
                          borderRadius: '6px',
                          objectFit: 'cover',
                          background: 'var(--bg-tertiary)'
                        }}
                      />
                    </td>
                    
                    {/* Name */}
                    <td style={{ padding: '12px 8px', fontWeight: 500, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {prod.name}
                    </td>
                    
                    {/* Category */}
                    <td style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>
                      {prod.category}
                    </td>
                    
                    {/* Price */}
                    <td style={{ padding: '12px 8px', color: 'var(--accent-gold)', fontWeight: 600 }}>
                      ${prod.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    
                    {/* Colors */}
                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {prod.colors.map((c, i) => (
                          <div 
                            key={i}
                            style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '50%',
                              backgroundColor: c,
                              border: '1px solid rgba(255,255,255,0.2)'
                            }}
                          />
                        ))}
                      </div>
                    </td>
                    
                    {/* Status (Active / Soft Deleted) */}
                    <td style={{ padding: '12px 8px' }}>
                      {prod.is_deleted ? (
                        <span style={{
                          background: 'rgba(245,108,108,0.1)',
                          color: 'var(--danger)',
                          border: '1px solid rgba(245,108,108,0.2)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 500
                        }}>
                          Hidden
                        </span>
                      ) : (
                        <span style={{
                          background: 'rgba(103,194,58,0.1)',
                          color: 'var(--success)',
                          border: '1px solid rgba(103,194,58,0.2)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 500
                        }}>
                          Active Storefront
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => handleOpenEditModal(prod)}
                          className="btn-glass"
                          style={{ width: '32px', height: '32px', padding: 0 }}
                          title="Edit Info"
                        >
                          <Edit2 size={12} />
                        </button>
                        
                        {prod.is_deleted ? (
                          <button 
                            onClick={() => handleRestoreProduct(prod)}
                            className="btn-glass"
                            style={{ width: '32px', height: '32px', padding: 0, color: 'var(--success)' }}
                            title="Restore / Show"
                          >
                            <Eye size={12} />
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleHideProduct(prod)}
                            className="btn-glass"
                            style={{ width: '32px', height: '32px', padding: 0, color: 'var(--danger)' }}
                            title="Soft-Delete / Hide"
                          >
                            <EyeOff size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                    No furniture items registered. Click "Add New" to populate products.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* MODAL DIALOG CONTAINER */}
        {isModalOpen && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'fadeIn 0.2s ease forwards'
          }}>
            {/* Backdrop */}
            <div 
              onClick={() => setIsModalOpen(false)}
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

            {/* Modal Body */}
            <div 
              className="glass-panel anim-scale-up"
              style={{
                position: 'relative',
                width: '90%',
                maxWidth: '650px',
                maxHeight: '90vh',
                overflowY: 'auto',
                zIndex: 1,
                padding: '32px',
                border: '1px solid var(--accent-gold-light)',
                boxShadow: '0 12px 50px rgba(0,0,0,0.8)'
              }}
            >
              {/* Close Button */}
              <button 
                onClick={() => setIsModalOpen(false)}
                style={{
                  position: 'absolute',
                  top: '24px',
                  right: '24px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
                onMouseOver={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
                onMouseOut={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                <X size={20} />
              </button>

              <h3 style={{ 
                fontFamily: 'var(--font-heading)', 
                fontSize: '1.75rem', 
                color: 'var(--accent-gold)', 
                marginBottom: '24px' 
              }}>
                {editingProduct ? 'Edit Furniture Information' : 'Add New Furniture Item'}
              </h3>

              <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
                {/* Left Form Column */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  
                  <div className="input-group">
                    <label className="input-label">Furniture Name *</label>
                    <input 
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field"
                      placeholder="e.g. Modern Bouclé Accent Chair"
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '12px' }}>
                    <div className="input-group">
                      <label className="input-label">Price ($) *</label>
                      <input 
                        type="number"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="input-field"
                        placeholder="349.99"
                        required
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Category *</label>
                      <select 
                        value={category}
                        onChange={(e) => setCategory(e.target.value as Product['category'])}
                        className="input-field"
                        style={{ background: 'var(--bg-tertiary)', cursor: 'pointer' }}
                      >
                        <option value="Chairs">Chairs</option>
                        <option value="Sofas">Sofas</option>
                        <option value="Tables">Tables</option>
                        <option value="Beds">Beds</option>
                        <option value="Storage">Storage</option>
                        <option value="Decor">Decor</option>
                      </select>
                    </div>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Image URL *</label>
                    <input 
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="input-field"
                      placeholder="https://images.unsplash.com/photo-..."
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Color Variations (Hex Codes, Comma Separated)</label>
                    <input 
                      type="text"
                      value={colorsInput}
                      onChange={(e) => setColorsInput(e.target.value)}
                      className="input-field"
                      placeholder="e.g. #FAF8F5, #C5A880"
                    />
                    <div style={{ display: 'flex', gap: '6px', marginTop: '6px', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Preview Colors:</span>
                      {parsedColors.map((color, i) => (
                        <div 
                          key={i} 
                          style={{
                            width: '14px',
                            height: '14px',
                            borderRadius: '50%',
                            backgroundColor: color,
                            border: '1px solid rgba(255,255,255,0.3)'
                          }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>

                </div>

                {/* Right Form Column: Image Preview & Description */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  
                  {/* Image Preview Canvas */}
                  <div>
                    <label className="input-label" style={{ marginBottom: '8px', display: 'block' }}>Visual Preview</label>
                    <div style={{
                      height: '160px',
                      background: 'var(--bg-tertiary)',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px dashed var(--glass-border)',
                      position: 'relative'
                    }}>
                      {imageUrl.trim() ? (
                        <img 
                          src={imageUrl} 
                          alt="Form preview" 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            const el = document.getElementById('preview-error-msg');
                            if (el) el.style.display = 'block';
                          }}
                        />
                      ) : (
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <Box size={24} />
                          No Image Loaded
                        </div>
                      )}
                      <div 
                        id="preview-error-msg" 
                        style={{ 
                          display: 'none', 
                          color: 'var(--danger)', 
                          fontSize: '0.75rem', 
                          textAlign: 'center', 
                          padding: '10px', 
                          position: 'absolute' 
                        }}
                      >
                        Failed to render image URL. Check string path.
                      </div>
                    </div>
                  </div>

                  <div className="input-group" style={{ flexGrow: 1, marginBottom: 0 }}>
                    <label className="input-label">Description *</label>
                    <textarea 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="input-field"
                      style={{ height: 'calc(100% - 24px)', minHeight: '120px', resize: 'none' }}
                      placeholder="Input short description about the furniture materials, scale, design aesthetic..."
                      required
                    />
                  </div>

                </div>

                {/* Footer Controls */}
                <div style={{ gridColumn: 'span 2', display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    <Save size={16} />
                    {submitting ? 'Saving...' : 'Save Product'}
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ItemManagement;
