import React, { useState } from 'react';
import { StyleSheet, View, Text, Image, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useDatabase } from '../../context/DatabaseContext';
import { ArrowLeft, ShoppingCart, CreditCard, Check } from 'lucide-react-native';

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
  const { products, addToCart, checkout } = useDatabase();

  const product = products.find(p => p.id === productId);

  const [selectedColor, setSelectedColor] = useState<string>(
    product?.colors && product.colors.length > 0 ? product.colors[0] : ''
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [buyingNow, setBuyingNow] = useState<boolean>(false);

  if (!product) {
    return (
      <View style={styles.centeredContainer}>
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>Furniture item not found.</Text>
          <TouchableOpacity style={styles.errorBtn} onPress={() => onNavigate('home')}>
            <Text style={styles.errorBtnText}>Back to Shop</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleAddToCart = async () => {
    await addToCart(product, selectedColor || undefined, quantity);
    onShowNotification(`"${product.name}" added to cart!`, 'success');
  };

  const handleBuyNow = async () => {
    await addToCart(product, selectedColor || undefined, quantity);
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
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => onNavigate('home')}>
        <ArrowLeft color="#C5A880" size={18} />
        <Text style={styles.backText}>Back to Shop</Text>
      </TouchableOpacity>

      {/* Image Panel */}
      <View style={styles.imageCard}>
        <Image source={{ uri: product.image_url }} style={styles.productImage} />
      </View>

      {/* Info Column */}
      <View style={styles.infoCard}>
        <View style={styles.categoryRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{product.category}</Text>
          </View>
          <Text style={styles.premiumLabel}>Premium Craftsmanship</Text>
        </View>

        <Text style={styles.productName}>{product.name}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</Text>
          <Text style={styles.discountPrice}>
            ${(product.price * 1.2).toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>
        </View>

        {/* Color picker */}
        {product.colors && product.colors.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Color</Text>
            <View style={styles.colorsRow}>
              {product.colors.map((color, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedColor === color ? styles.colorOptionSelected : null
                  ]}
                  onPress={() => setSelectedColor(color)}
                >
                  {selectedColor === color && (
                    <Check 
                      size={16} 
                      color={
                        color === '#F5F5F0' || color === '#EAD8C0' || color === '#E1C7A5' ? '#000000' : '#FFFFFF'
                      } 
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Quantity selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quantity</Text>
          <View style={styles.qtySelector}>
            <TouchableOpacity 
              style={styles.qtyBtn}
              onPress={() => setQuantity(q => Math.max(1, q - 1))}
            >
              <Text style={styles.qtyBtnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <TouchableOpacity 
              style={styles.qtyBtn}
              onPress={() => setQuantity(q => q + 1)}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={handleAddToCart}>
            <ShoppingCart color="#F5F5F0" size={16} style={{ marginRight: 8 }} />
            <Text style={styles.btnSecondaryText}>Add to Cart</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.btn, styles.btnPrimary, buyingNow ? styles.btnDisabled : null]}
            onPress={handleBuyNow}
            disabled={buyingNow}
          >
            {buyingNow ? (
              <ActivityIndicator color="#0A0A0A" />
            ) : (
              <>
                <CreditCard color="#0A0A0A" size={16} style={{ marginRight: 8 }} />
                <Text style={styles.btnPrimaryText}>Buy Now</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scrollContent: {
    paddingTop: 80, // Header spacing
    paddingBottom: 40,
    paddingHorizontal: 16,
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorCard: {
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  errorText: {
    color: '#A0A0A0',
    fontSize: 14,
    marginBottom: 16,
  },
  errorBtn: {
    backgroundColor: '#C5A880',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  errorBtnText: {
    color: '#0A0A0A',
    fontWeight: '600',
    fontSize: 13,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  backText: {
    color: '#F5F5F0',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  imageCard: {
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
    height: 320,
  },
  productImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    resizeMode: 'cover',
  },
  infoCard: {
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 24,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  categoryBadge: {
    backgroundColor: 'rgba(197, 168, 128, 0.12)',
    borderWidth: 1,
    borderColor: '#C5A880',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  categoryText: {
    color: '#C5A880',
    fontSize: 9,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  premiumLabel: {
    fontSize: 11,
    color: '#777',
  },
  productName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5F5F0',
    lineHeight: 30,
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 16,
  },
  price: {
    fontSize: 22,
    fontWeight: '600',
    color: '#C5A880',
  },
  discountPrice: {
    fontSize: 14,
    color: '#777',
    textDecorationLine: 'line-through',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#A0A0A0',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: '#D0D0D0',
    lineHeight: 20,
  },
  colorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorOptionSelected: {
    borderColor: '#F5F5F0',
  },
  qtySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  qtyBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: {
    fontSize: 16,
    color: '#A0A0A0',
  },
  qtyValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F5F5F0',
    width: 36,
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  btn: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnPrimary: {
    backgroundColor: '#C5A880',
  },
  btnPrimaryText: {
    color: '#0A0A0A',
    fontWeight: '600',
    fontSize: 13,
  },
  btnSecondary: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  btnSecondaryText: {
    color: '#F5F5F0',
    fontWeight: '600',
    fontSize: 13,
  },
  btnDisabled: {
    opacity: 0.5,
  },
});

export default ProductDetail;
