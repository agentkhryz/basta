import React, { useState, useRef } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import type { Product } from '../../types';
import { 
  Upload, Plus, Trash2, RotateCw, ZoomIn, ZoomOut, 
  ShoppingCart, RefreshCw, Layers, Download
} from 'lucide-react';

interface PlacedItem {
  id: string;
  product: Product;
  x: number; // percentage (0 - 100)
  y: number; // percentage (0 - 100)
  scale: number; // 0.2 to 2.0
  rotation: number; // degrees
  zIndex: number;
}

const ROOM_TEMPLATES = [
  {
    name: 'Modern Living Room',
    url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80'
  },
  {
    name: 'Cozy Bedroom Space',
    url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=80'
  },
  {
    name: 'Architectural Office',
    url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80'
  }
];

interface RoomVisualizerProps {
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const RoomVisualizer: React.FC<RoomVisualizerProps> = ({ onShowNotification }) => {
  const { products, addToCart, user } = useDatabase();
  
  const [backgroundUrl, setBackgroundUrl] = useState<string>(ROOM_TEMPLATES[0].url);
  const [placedItems, setPlacedItems] = useState<PlacedItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'room' | 'furniture'>('room');
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Dragging states
  const draggingItemRef = useRef<string | null>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const itemStartPos = useRef({ x: 0, y: 0 });

  // Handle custom room photo upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setBackgroundUrl(event.target.result as string);
          onShowNotification('Custom room photo uploaded successfully!', 'success');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Add furniture to canvas
  const handleAddFurniture = (product: Product) => {
    const newItem: PlacedItem = {
      id: `placed_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      product,
      x: 35 + (placedItems.length * 5) % 30, // center offset
      y: 40 + (placedItems.length * 5) % 20,
      scale: product.category === 'Decor' ? 0.4 : 0.7,
      rotation: 0,
      zIndex: placedItems.length + 1
    };

    setPlacedItems(prev => [...prev, newItem]);
    setSelectedItemId(newItem.id);
    onShowNotification(`Placed "${product.name}" onto the canvas.`, 'success');
  };

  // Remove furniture from canvas
  const handleRemoveItem = (id: string) => {
    setPlacedItems(prev => prev.filter(item => item.id !== id));
    if (selectedItemId === id) setSelectedItemId(null);
  };

  // Clear workspace
  const handleClearWorkspace = () => {
    setPlacedItems([]);
    setSelectedItemId(null);
    onShowNotification('Workspace cleared.', 'success');
  };

  // Transformations
  const handleRotate = (id: string, dir: 'left' | 'right') => {
    setPlacedItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      const angle = dir === 'right' ? 15 : -15;
      return { ...item, rotation: (item.rotation + angle) % 360 };
    }));
  };

  const handleScale = (id: string, factor: 'inc' | 'dec') => {
    setPlacedItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      const step = factor === 'inc' ? 0.05 : -0.05;
      const newScale = Math.max(0.15, Math.min(2.5, item.scale + step));
      return { ...item, scale: parseFloat(newScale.toFixed(2)) };
    }));
  };

  const handleBringToFront = (id: string) => {
    const maxZ = placedItems.reduce((max, item) => item.zIndex > max ? item.zIndex : max, 0);
    setPlacedItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      return { ...item, zIndex: maxZ + 1 };
    }));
  };

  // Dragging event handlers
  const handlePointerDown = (e: React.PointerEvent, item: PlacedItem) => {
    e.stopPropagation();
    setSelectedItemId(item.id);
    draggingItemRef.current = item.id;
    
    // Track pointer start coords
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    
    // Store current position of the element
    itemStartPos.current = { x: item.x, y: item.y };
    
    // Set active pointer capture to handle mouse leaving element
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent, id: string) => {
    if (draggingItemRef.current !== id || !canvasRef.current) return;
    e.stopPropagation();

    const dx = e.clientX - dragStartPos.current.x;
    const dy = e.clientY - dragStartPos.current.y;

    const canvasWidth = canvasRef.current.clientWidth;
    const canvasHeight = canvasRef.current.clientHeight;

    // Convert pixel movement to percentages
    const pctDx = (dx / canvasWidth) * 100;
    const pctDy = (dy / canvasHeight) * 100;

    setPlacedItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      
      // Enforce boundary values (0 to 100)
      const newX = Math.max(0, Math.min(95, itemStartPos.current.x + pctDx));
      const newY = Math.max(0, Math.min(95, itemStartPos.current.y + pctDy));
      
      return { ...item, x: newX, y: newY };
    }));
  };

  const handlePointerUp = (e: React.PointerEvent, id: string) => {
    if (draggingItemRef.current === id) {
      draggingItemRef.current = null;
      const target = e.currentTarget as HTMLElement;
      target.releasePointerCapture(e.pointerId);
    }
  };

  // Bulk add placed items to shopping cart
  const handleAddAllToCart = () => {
    if (placedItems.length === 0) {
      onShowNotification('Workspace is empty. Place furniture first.', 'error');
      return;
    }
    placedItems.forEach(item => {
      const defaultColor = item.product.colors && item.product.colors.length > 0 ? item.product.colors[0] : undefined;
      addToCart(item.product, defaultColor, 1);
    });
    onShowNotification(`Added all ${placedItems.length} items to your cart!`, 'success');
  };

  // Simulate print/export action
  const handleExport = () => {
    if (placedItems.length === 0) {
      onShowNotification('Place furniture on the canvas to export.', 'error');
      return;
    }
    window.print();
  };

  // Click outside to deselect
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setSelectedItemId(null);
    }
  };

  return (
    <div className="page-container anim-fade-in" style={{ paddingBottom: '80px' }}>
      <div className="content-width">
        
        {/* Page Title */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.5rem', fontFamily: 'var(--font-heading)', color: 'var(--accent-gold)', marginBottom: '8px' }}>
            Room Visualizer
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            Mock up your interior layout. Drag, rotate, and scale furniture onto room mockups.
          </p>
        </div>

        {/* Visualizer Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 340px',
          gap: '32px',
          alignItems: 'start'
        }}>
          
          {/* Left Column: Canvas Area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Top Toolbar */}
            <div className="glass-panel" style={{
              padding: '12px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Placed: <strong style={{ color: 'var(--accent-gold)' }}>{placedItems.length}</strong> items
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={handleClearWorkspace}
                  disabled={placedItems.length === 0}
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                >
                  <RefreshCw size={14} />
                  Clear
                </button>
                <button 
                  onClick={handleExport}
                  disabled={placedItems.length === 0}
                  className="btn btn-glass"
                  style={{ padding: '6px 12px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Download size={14} />
                  Export PDF
                </button>
                {(!user || user.role === 'user') && (
                  <button 
                    onClick={handleAddAllToCart}
                    disabled={placedItems.length === 0}
                    className="btn btn-primary"
                    style={{ padding: '6px 16px', fontSize: '0.75rem' }}
                  >
                    <ShoppingCart size={14} />
                    Add All to Cart
                  </button>
                )}
              </div>
            </div>

            {/* Draggable Canvas container */}
            <div 
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="visualizer-canvas-container"
              style={{ 
                backgroundImage: `url(${backgroundUrl})`,
                position: 'relative'
              }}
            >
              {placedItems.map((item) => {
                const isSelected = selectedItemId === item.id;
                
                return (
                  <div
                    key={item.id}
                    onPointerDown={(e) => handlePointerDown(e, item)}
                    onPointerMove={(e) => handlePointerMove(e, item.id)}
                    onPointerUp={(e) => handlePointerUp(e, item.id)}
                    className={`visualizer-item ${isSelected ? 'selected' : ''}`}
                    style={{
                      left: `${item.x}%`,
                      top: `${item.y}%`,
                      width: `${item.scale * 180}px`,
                      height: `${item.scale * 180}px`,
                      transform: `rotate(${item.rotation}deg)`,
                      zIndex: item.zIndex,
                      position: 'absolute'
                    }}
                  >
                    <img 
                      src={item.product.image_url} 
                      alt={item.product.name} 
                    />

                    {/* Draggable Transform Tooltip Controls */}
                    {isSelected && (
                      <div 
                        className="visualizer-controls"
                        style={{
                          position: 'absolute',
                          top: '-42px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          display: 'flex',
                          background: 'var(--bg-tertiary)',
                          border: '1px solid var(--accent-gold)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '4px',
                          gap: '6px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                          pointerEvents: 'all' // vital so controls can be clicked
                        }}
                        onPointerDown={(e) => e.stopPropagation()} // stop drag triggering on control click
                      >
                        <button 
                          onClick={() => handleScale(item.id, 'inc')} 
                          className="control-btn"
                          title="Scale Up"
                        >
                          <ZoomIn size={14} />
                        </button>
                        <button 
                          onClick={() => handleScale(item.id, 'dec')} 
                          className="control-btn"
                          title="Scale Down"
                        >
                          <ZoomOut size={14} />
                        </button>
                        <button 
                          onClick={() => handleRotate(item.id, 'right')} 
                          className="control-btn"
                          title="Rotate 15°"
                        >
                          <RotateCw size={14} />
                        </button>
                        <button 
                          onClick={() => handleBringToFront(item.id)} 
                          className="control-btn"
                          title="Bring to Front"
                        >
                          <Layers size={14} />
                        </button>
                        <button 
                          onClick={() => handleRemoveItem(item.id)} 
                          className="control-btn"
                          style={{ color: 'var(--danger)' }}
                          title="Remove Furniture"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Control Sidebar */}
          <div className="glass-panel" style={{ padding: '24px', minHeight: '550px', display: 'flex', flexDirection: 'column' }}>
            
            {/* Sidebar Tabs */}
            <div style={{
              display: 'flex',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '2px',
              marginBottom: '20px'
            }}>
              <button
                onClick={() => setSidebarTab('room')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '4px',
                  background: sidebarTab === 'room' ? 'var(--accent-gold)' : 'transparent',
                  color: sidebarTab === 'room' ? 'var(--bg-primary)' : 'var(--text-secondary)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  cursor: 'pointer'
                }}
              >
                1. Room Setup
              </button>
              <button
                onClick={() => setSidebarTab('furniture')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '4px',
                  background: sidebarTab === 'furniture' ? 'var(--accent-gold)' : 'transparent',
                  color: sidebarTab === 'furniture' ? 'var(--bg-primary)' : 'var(--text-secondary)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  cursor: 'pointer'
                }}
              >
                2. Furniture
              </button>
            </div>

            {/* TAB CONTENT: ROOM SELECTION */}
            {sidebarTab === 'room' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flexGrow: 1 }}>
                <h3 style={{ fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
                  Room Backdrop
                </h3>

                {/* Templates */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {ROOM_TEMPLATES.map((tmpl, idx) => (
                    <div 
                      key={idx}
                      onClick={() => setBackgroundUrl(tmpl.url)}
                      style={{
                        position: 'relative',
                        height: '74px',
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: backgroundUrl === tmpl.url ? '2px solid var(--accent-gold)' : '1px solid var(--glass-border)',
                        boxShadow: backgroundUrl === tmpl.url ? '0 0 10px rgba(197, 168, 128, 0.2)' : 'none'
                      }}
                    >
                      <img 
                        src={tmpl.url} 
                        alt={tmpl.name} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }}
                      />
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '0.85rem'
                      }}>
                        {tmpl.name}
                      </div>
                    </div>
                  ))}
                </div>

                <hr style={{ border: 'none', borderBottom: '1px solid var(--glass-border)' }} />

                {/* Upload own photo */}
                <div>
                  <h3 style={{ fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    Use Your Own Room
                  </h3>
                  
                  <input 
                    type="file"
                    ref={fileInputRef}
                    onChange={handlePhotoUpload}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />

                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-secondary"
                    style={{ width: '100%', gap: '10px' }}
                  >
                    <Upload size={16} />
                    Upload Room Photo
                  </button>
                </div>
              </div>
            )}

            {/* TAB CONTENT: PLACE FURNITURE */}
            {sidebarTab === 'furniture' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flexGrow: 1, overflowY: 'auto', maxHeight: '420px', paddingRight: '4px' }}>
                <h3 style={{ fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Select Furniture Item
                </h3>

                {products.length > 0 ? (
                  products.map((prod) => (
                    <div 
                      key={prod.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '8px',
                        position: 'relative'
                      }}
                    >
                      <img 
                        src={prod.image_url} 
                        alt={prod.name} 
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '4px',
                          objectFit: 'cover',
                          background: 'var(--bg-tertiary)'
                        }}
                      />
                      
                      <div style={{ flexGrow: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: '0.85rem',
                          fontWeight: 500,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          color: 'var(--text-primary)'
                        }}>
                          {prod.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-gold)', fontWeight: 600 }}>
                          ${prod.price.toLocaleString()}
                        </div>
                      </div>

                      <button 
                        onClick={() => handleAddFurniture(prod)}
                        className="btn-glass"
                        style={{
                          width: '28px',
                          height: '28px',
                          padding: 0,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                        title="Add to Room Canvas"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '20px' }}>
                    No furniture items in inventory.
                  </p>
                )}
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};

export default RoomVisualizer;
