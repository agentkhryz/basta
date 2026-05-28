import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, Image, ScrollView, TouchableOpacity, Dimensions, ImageBackground } from 'react-native';
import { useDatabase } from '../../context/DatabaseContext';
import type { Product } from '../../types';
import { 
  Plus, Trash2, RotateCw, ZoomIn, ZoomOut, 
  ShoppingCart, RefreshCw, Layers
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface PlacedItem {
  id: string;
  product: Product;
  x: number; // percentage (0 - 100)
  y: number; // percentage (0 - 100)
  scale: number; // 0.3 to 2.0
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
  const { products, addToCart } = useDatabase();
  
  const [backgroundUrl, setBackgroundUrl] = useState<string>(ROOM_TEMPLATES[0].url);
  const [placedItems, setPlacedItems] = useState<PlacedItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'room' | 'furniture'>('room');
  
  const [canvasLayout, setCanvasLayout] = useState({ width: 300, height: 300 });

  // Ref tracking for dragging
  const dragStartPos = useRef({ x: 0, y: 0 });
  const itemStartPos = useRef({ x: 0, y: 0 });

  // Add furniture to canvas
  const handleAddFurniture = (product: Product) => {
    const newItem: PlacedItem = {
      id: `placed_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      product,
      x: 35 + (placedItems.length * 5) % 30, // center offset
      y: 40 + (placedItems.length * 5) % 20,
      scale: product.category === 'Decor' ? 0.6 : 1.0,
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
  const handleRotate = (id: string) => {
    setPlacedItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      return { ...item, rotation: (item.rotation + 45) % 360 };
    }));
  };

  const handleScale = (id: string, factor: 'inc' | 'dec') => {
    setPlacedItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      const step = factor === 'inc' ? 0.15 : -0.15;
      const newScale = Math.max(0.3, Math.min(2.5, item.scale + step));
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

  // Touch Dragging Event Handlers
  const handleTouchStart = (e: any, item: PlacedItem) => {
    setSelectedItemId(item.id);
    const touch = e.nativeEvent;
    dragStartPos.current = { x: touch.pageX, y: touch.pageY };
    itemStartPos.current = { x: item.x, y: item.y };
  };

  const handleTouchMove = (e: any, id: string) => {
    if (!canvasLayout.width || !canvasLayout.height) return;
    const touch = e.nativeEvent;
    const dx = touch.pageX - dragStartPos.current.x;
    const dy = touch.pageY - dragStartPos.current.y;

    const pctDx = (dx / canvasLayout.width) * 100;
    const pctDy = (dy / canvasLayout.height) * 100;

    setPlacedItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      
      const newX = Math.max(0, Math.min(90, itemStartPos.current.x + pctDx));
      const newY = Math.max(0, Math.min(90, itemStartPos.current.y + pctDy));
      
      return { ...item, x: newX, y: newY };
    }));
  };

  // Add all placed items to cart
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

  const selectedItem = placedItems.find(item => item.id === selectedItemId);

  return (
    <View style={styles.container}>
      {/* Title Header */}
      <View style={styles.titleContainer}>
        <Text style={styles.pageTitle}>Room Visualizer</Text>
        <Text style={styles.pageSubtitle}>Drag, rotate, and scale furniture onto backdrops</Text>
      </View>

      {/* Toolbar */}
      <View style={styles.toolbar}>
        <Text style={styles.placedText}>
          Placed: <Text style={styles.placedCount}>{placedItems.length}</Text> items
        </Text>
        <View style={styles.toolbarActions}>
          <TouchableOpacity 
            onPress={handleClearWorkspace} 
            style={[styles.toolBtn, placedItems.length === 0 ? styles.toolBtnDisabled : null]}
            disabled={placedItems.length === 0}
          >
            <RefreshCw size={14} color={placedItems.length === 0 ? '#555' : '#F5F5F0'} />
            <Text style={[styles.toolBtnText, placedItems.length === 0 ? styles.toolBtnTextDisabled : null]}>Clear</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={handleAddAllToCart} 
            style={[styles.toolBtnPrimary, placedItems.length === 0 ? styles.toolBtnDisabled : null]}
            disabled={placedItems.length === 0}
          >
            <ShoppingCart size={14} color="#0A0A0A" />
            <Text style={styles.toolBtnTextPrimary}>Add All</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Canvas */}
      <View 
        onLayout={(e) => {
          const { width: w, height: h } = e.nativeEvent.layout;
          setCanvasLayout({ width: w, height: h });
        }}
        style={styles.canvasContainer}
      >
        <ImageBackground 
          source={{ uri: backgroundUrl }} 
          style={styles.canvasBackground}
          resizeMode="cover"
        >
          {/* Tap backdrop to deselect */}
          <TouchableOpacity 
            activeOpacity={1} 
            style={StyleSheet.absoluteFill} 
            onPress={() => setSelectedItemId(null)}
          />

          {placedItems.map((item) => {
            const isSelected = selectedItemId === item.id;
            const size = item.scale * 100;

            return (
              <View
                key={item.id}
                onStartShouldSetResponder={() => true}
                onResponderGrant={(e) => handleTouchStart(e, item)}
                onResponderMove={(e) => handleTouchMove(e, item.id)}
                style={[
                  styles.placedItem,
                  {
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    width: size,
                    height: size,
                    zIndex: item.zIndex,
                    borderColor: isSelected ? '#C5A880' : 'transparent',
                    borderWidth: isSelected ? 1 : 0,
                  }
                ]}
              >
                <Image 
                  source={{ uri: item.product.image_url }} 
                  style={[
                    styles.itemImage,
                    { transform: [{ rotate: `${item.rotation}deg` }] }
                  ]} 
                />
              </View>
            );
          })}
        </ImageBackground>
      </View>

      {/* Selected Item Controls overlay */}
      {selectedItem && (
        <View style={styles.transformBar}>
          <Text style={styles.selectedName} numberOfLines={1}>
            Editing: {selectedItem.product.name}
          </Text>
          <View style={styles.transformActions}>
            <TouchableOpacity onPress={() => handleScale(selectedItem.id, 'inc')} style={styles.actionCircle}>
              <ZoomIn color="#F5F5F0" size={16} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleScale(selectedItem.id, 'dec')} style={styles.actionCircle}>
              <ZoomOut color="#F5F5F0" size={16} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleRotate(selectedItem.id)} style={styles.actionCircle}>
              <RotateCw color="#F5F5F0" size={16} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleBringToFront(selectedItem.id)} style={styles.actionCircle}>
              <Layers color="#F5F5F0" size={16} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleRemoveItem(selectedItem.id)} style={[styles.actionCircle, styles.deleteAction]}>
              <Trash2 color="#F56C6C" size={16} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Bottom Setup Drawer */}
      <View style={styles.drawer}>
        <View style={styles.tabsRow}>
          <TouchableOpacity 
            style={[styles.tabBtn, sidebarTab === 'room' ? styles.tabBtnActive : null]}
            onPress={() => setSidebarTab('room')}
          >
            <Text style={[styles.tabBtnText, sidebarTab === 'room' ? styles.tabBtnTextActive : null]}>
              1. Backdrops
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabBtn, sidebarTab === 'furniture' ? styles.tabBtnActive : null]}
            onPress={() => setSidebarTab('furniture')}
          >
            <Text style={[styles.tabBtnText, sidebarTab === 'furniture' ? styles.tabBtnTextActive : null]}>
              2. Furniture
            </Text>
          </TouchableOpacity>
        </View>

        {sidebarTab === 'room' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.roomTemplatesRow}>
            {ROOM_TEMPLATES.map((tmpl, idx) => (
              <TouchableOpacity 
                key={idx} 
                style={[
                  styles.roomCard,
                  backgroundUrl === tmpl.url ? styles.roomCardSelected : null
                ]}
                onPress={() => setBackgroundUrl(tmpl.url)}
              >
                <Image source={{ uri: tmpl.url }} style={styles.roomThumb} />
                <View style={styles.roomCardLabelWrapper}>
                  <Text style={styles.roomCardLabel} numberOfLines={1}>{tmpl.name}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.furnitureTemplatesRow}>
            {products.length > 0 ? (
              products.map((prod) => (
                <TouchableOpacity 
                  key={prod.id} 
                  style={styles.furnitureThumbCard}
                  onPress={() => handleAddFurniture(prod)}
                >
                  <Image source={{ uri: prod.image_url }} style={styles.furnitureThumb} />
                  <View style={styles.furnitureThumbInfo}>
                    <Text style={styles.furnitureThumbName} numberOfLines={1}>{prod.name}</Text>
                    <Text style={styles.furnitureThumbPrice}>${prod.price}</Text>
                  </View>
                  <View style={styles.addThumbIcon}>
                    <Plus color="#0A0A0A" size={12} />
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyProducts}>
                <Text style={styles.emptyProductsText}>No items available</Text>
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    paddingTop: 80, // Header spacing
  },
  titleContainer: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#C5A880',
    marginBottom: 2,
  },
  pageSubtitle: {
    fontSize: 11,
    color: '#777',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  placedText: {
    fontSize: 12,
    color: '#A0A0A0',
  },
  placedCount: {
    color: '#C5A880',
    fontWeight: '700',
  },
  toolbarActions: {
    flexDirection: 'row',
    gap: 8,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    gap: 4,
  },
  toolBtnDisabled: {
    opacity: 0.3,
  },
  toolBtnText: {
    color: '#F5F5F0',
    fontSize: 11,
    fontWeight: '600',
  },
  toolBtnTextDisabled: {
    color: '#555',
  },
  toolBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C5A880',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    gap: 4,
  },
  toolBtnTextPrimary: {
    color: '#0A0A0A',
    fontSize: 11,
    fontWeight: '600',
  },
  canvasContainer: {
    flex: 1,
    margin: 16,
    backgroundColor: '#151414',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    overflow: 'hidden',
  },
  canvasBackground: {
    flex: 1,
  },
  placedItem: {
    position: 'absolute',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  itemImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  transformBar: {
    backgroundColor: 'rgba(21, 20, 20, 0.98)',
    borderWidth: 1,
    borderColor: '#C5A880',
    borderRadius: 8,
    marginHorizontal: 16,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'absolute',
    bottom: 140,
    left: 0,
    right: 0,
    zIndex: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  },
  selectedName: {
    color: '#C5A880',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    marginRight: 10,
  },
  transformActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteAction: {
    backgroundColor: 'rgba(245, 108, 108, 0.12)',
    borderColor: 'rgba(245, 108, 108, 0.2)',
  },
  drawer: {
    height: 120,
    backgroundColor: 'rgba(21, 20, 20, 0.98)',
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingTop: 10,
    paddingBottom: 14,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 10,
    gap: 12,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 2,
    borderColor: 'transparent',
  },
  tabBtnActive: {
    borderColor: '#C5A880',
  },
  tabBtnText: {
    color: '#777',
    fontSize: 12,
    fontWeight: '600',
  },
  tabBtnTextActive: {
    color: '#C5A880',
  },
  roomTemplatesRow: {
    paddingHorizontal: 16,
    gap: 12,
  },
  roomCard: {
    width: 100,
    height: 60,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000',
  },
  roomCardSelected: {
    borderColor: '#C5A880',
    borderWidth: 2,
  },
  roomThumb: {
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
  roomCardLabelWrapper: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  roomCardLabel: {
    color: '#F5F5F0',
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  furnitureTemplatesRow: {
    paddingHorizontal: 16,
    gap: 12,
  },
  furnitureThumbCard: {
    width: 130,
    height: 60,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    position: 'relative',
  },
  furnitureThumb: {
    width: 48,
    height: 48,
    borderRadius: 4,
    backgroundColor: '#1E1D1D',
  },
  furnitureThumbInfo: {
    flex: 1,
    marginLeft: 8,
    justifyContent: 'center',
  },
  furnitureThumbName: {
    fontSize: 10,
    fontWeight: '500',
    color: '#F5F5F0',
  },
  furnitureThumbPrice: {
    fontSize: 9,
    fontWeight: '600',
    color: '#C5A880',
    marginTop: 2,
  },
  addThumbIcon: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#C5A880',
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyProducts: {
    width: width - 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyProductsText: {
    color: '#666',
    fontSize: 12,
  },
});

export default RoomVisualizer;
