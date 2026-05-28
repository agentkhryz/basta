import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { ShoppingCart } from 'lucide-react-native';
import { useDatabase } from '../context/DatabaseContext';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick, onShowNotification }) => {
  const { addToCart } = useDatabase();

  const handleAddToCart = () => {
    const defaultColor = product.colors && product.colors.length > 0 ? product.colors[0] : undefined;
    addToCart(product, defaultColor, 1);
    onShowNotification(`"${product.name}" added to cart!`, 'success');
  };

  return (
    <TouchableOpacity onPress={onClick} style={styles.card} activeOpacity={0.85}>
      <View style={styles.imageWrapper}>
        <Image source={{ uri: product.image_url }} style={styles.image} />
        
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{product.category}</Text>
        </View>

        <View style={styles.floatActions}>
          <TouchableOpacity style={styles.floatBtnPrimary} onPress={handleAddToCart}>
            <ShoppingCart color="#0A0A0A" size={14} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.infoWrapper}>
        <Text style={styles.title} numberOfLines={2}>{product.name}</Text>
        
        <View style={styles.colorsRow}>
          {product.colors && product.colors.map((color, idx) => (
            <View key={idx} style={[styles.colorDot, { backgroundColor: color }]} />
          ))}
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>${product.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
          <Text style={styles.shipping}>Free Shipping</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 12,
    overflow: 'hidden',
    height: 310,
  },
  imageWrapper: {
    height: 160,
    position: 'relative',
    backgroundColor: '#1E1D1D',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  categoryText: {
    color: '#C5A880',
    fontSize: 9,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  floatActions: {
    position: 'absolute',
    bottom: 8,
    right: 8,
  },
  floatBtnPrimary: {
    backgroundColor: '#C5A880',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  infoWrapper: {
    padding: 10,
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 13,
    fontWeight: '500',
    color: '#F5F5F0',
    lineHeight: 16,
    height: 32,
  },
  colorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginVertical: 4,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#C5A880',
  },
  shipping: {
    fontSize: 9,
    color: '#777',
  },
});

export default ProductCard;
