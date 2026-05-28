import React, { useState, useMemo } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import ProductCard from '../../components/shop/ProductCard';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';

interface HomeProps {
  onNavigate: (view: string) => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate, onShowNotification }) => {
  const { products } = useDatabase();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = ['All', 'Chairs', 'Sofas', 'Tables', 'Beds', 'Storage', 'Decor'];

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // 1. Filter by soft delete (already handled in databaseService, but safe to verify)
      if (product.is_deleted) return false;
      
      // 2. Filter by category
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      
      // 3. Filter by search query
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());
                            
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="page-container anim-fade-in" style={{ paddingBottom: '80px' }}>
      
      {/* Hero Section */}
      <header style={{
        position: 'relative',
        width: '100%',
        height: '420px',
        backgroundColor: '#0A0A0A',
        backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(15,14,14,1)), url("https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        marginBottom: '40px'
      }}>
        {/* Shadow Overlay */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle, rgba(0,0,0,0.1) 0%, rgba(15,14,14,0.9) 100%)',
          zIndex: 0
        }} />

        <div className="content-width" style={{ zIndex: 1, padding: '0 24px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--accent-gold-light)',
            border: '1px solid var(--accent-gold)',
            color: 'var(--accent-gold)',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.8rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            marginBottom: '20px'
          }}>
            <Sparkles size={14} />
            Exclusive Summer Collection
          </div>
          
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '3.5rem',
            fontWeight: 700,
            lineHeight: '1.15',
            color: 'var(--text-primary)',
            maxWidth: '800px',
            margin: '0 auto 16px auto',
            letterSpacing: '-0.02em'
          }}>
            Spaces Designed to Inspire.
          </h1>
          
          <p style={{
            fontSize: '1.05rem',
            color: 'var(--text-secondary)',
            maxWidth: '600px',
            margin: '0 auto 32px auto',
            lineHeight: '1.6'
          }}>
            Handcrafted European furniture showcasing sustainable wood finishes, premium organic fabrics, and architectural silhouettes.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <button 
              onClick={() => {
                const element = document.getElementById('catalog-start');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn btn-primary"
            >
              Browse Catalog
            </button>
            <button 
              onClick={() => onNavigate('visualizer')}
              className="btn btn-secondary"
            >
              Room Visualizer
            </button>
          </div>
        </div>
      </header>

      {/* Catalog Search & Filters */}
      <section id="catalog-start" className="content-width">
        <div 
          className="glass-panel" 
          style={{
            padding: '24px',
            marginBottom: '32px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}
        >
          {/* Search bar & utility row */}
          <div style={{
            display: 'flex',
            gap: '16px',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            {/* Search Input */}
            <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '44px' }}
                placeholder="Search furniture item, description..."
              />
              <Search size={18} style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--text-muted)' }} />
            </div>

            {/* Filter Metadata */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              fontSize: '0.85rem', 
              color: 'var(--text-secondary)' 
            }}>
              <SlidersHorizontal size={16} />
              <span>Showing {filteredProducts.length} items</span>
            </div>
          </div>

          {/* Category Tabs */}
          <div style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '4px',
            scrollbarWidth: 'none', // Firefox
          }}>
            {/* Hide scrollbar for webkit */}
            <style>{`
              div::-webkit-scrollbar { display: none; }
            `}</style>
            {categories.map((cat) => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-glass'}`}
                style={{
                  padding: '8px 16px',
                  fontSize: '0.75rem',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '32px'
          }}>
            {filteredProducts.map((prod) => (
              <ProductCard 
                key={prod.id}
                product={prod}
                onClick={() => onNavigate(`product-${prod.id}`)}
                onShowNotification={onShowNotification}
              />
            ))}
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '80px 24px',
            background: 'rgba(255,255,255,0.01)',
            border: '1px dashed var(--glass-border)',
            borderRadius: 'var(--radius-md)'
          }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '8px' }}>
              No furniture items found.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Try adjusting your filters or search keywords.
            </p>
          </div>
        )}
      </section>

    </div>
  );
};

export default Home;
