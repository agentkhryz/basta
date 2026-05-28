import React, { useState } from 'react';
import { StyleSheet, View, Text, Image, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useDatabase } from '../../context/DatabaseContext';
import { Trash2, ShoppingBag, ArrowRight, X } from 'lucide-react-native';

interface CartScreenProps {
  onClose: () => void;
  onNavigate: (view: string) => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const CartScreen: React.FC<CartScreenProps> = ({ onClose, onNavigate, onShowNotification }) => {
  const { cart, updateCartQuantity, removeFromCart, checkout } = useDatabase();
  const [checkingOut, setCheckingOut] = useState(false);

  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const shipping = 0; // Free Shipping
  const tax = subtotal * 0.08; // 8% Tax
  const total = subtotal + shipping + tax;

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      const res = await checkout();
      if (res.success) {
        onShowNotification(res.message, 'success');
        onClose();
      } else {
        onShowNotification(res.message, 'error');
      }
    } catch {
      onShowNotification('An error occurred during checkout.', 'error');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <ShoppingBag color="#C5A880" size={20} />
            <Text style={styles.headerTitle}>Shopping Bag</Text>
            <View style={styles.itemCountBadge}>
              <Text style={styles.itemCountText}>
                {cart.reduce((sum, i) => sum + i.quantity, 0)}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <X color="#A0A0A0" size={20} />
          </TouchableOpacity>
        </View>

        {/* Cart Item List */}
        {cart.length > 0 ? (
          <>
            <ScrollView style={styles.itemsList} contentContainerStyle={styles.itemsScrollContent}>
              {cart.map((item, idx) => (
                <View key={`${item.product.id}-${item.selectedColor || 'default'}-${idx}`} style={styles.itemCard}>
                  <Image source={{ uri: item.product.image_url }} style={styles.itemImg} />
                  
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.product.name}</Text>
                    
                    <View style={styles.itemMetaRow}>
                      <Text style={styles.itemCategory}>{item.product.category}</Text>
                      {item.selectedColor && (
                        <View style={styles.colorIndicator}>
                          <Text style={styles.colorIndicatorLabel}>Color:</Text>
                          <View style={[styles.colorIndicatorDot, { backgroundColor: item.selectedColor }]} />
                        </View>
                      )}
                    </View>

                    <Text style={styles.itemPrice}>
                      ${(item.product.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </Text>

                    <View style={styles.qtyRow}>
                      <View style={styles.qtySelector}>
                        <TouchableOpacity 
                          style={styles.qtyBtn} 
                          onPress={() => updateCartQuantity(item.product.id, item.quantity - 1, item.selectedColor)}
                        >
                          <Text style={styles.qtyBtnText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.qtyValue}>{item.quantity}</Text>
                        <TouchableOpacity 
                          style={styles.qtyBtn} 
                          onPress={() => updateCartQuantity(item.product.id, item.quantity + 1, item.selectedColor)}
                        >
                          <Text style={styles.qtyBtnText}>+</Text>
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity 
                        style={styles.removeBtn} 
                        onPress={() => removeFromCart(item.product.id, item.selectedColor)}
                      >
                        <Trash2 color="#F56C6C" size={16} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>

            {/* Pricing Summary */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Shipping</Text>
                <Text style={styles.summaryValue}>Free</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Estimated Tax</Text>
                <Text style={styles.summaryValue}>${tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</Text>
              </View>

              <TouchableOpacity 
                style={[styles.checkoutBtn, checkingOut ? styles.checkoutBtnDisabled : null]}
                onPress={handleCheckout}
                disabled={checkingOut}
              >
                {checkingOut ? (
                  <ActivityIndicator color="#0A0A0A" />
                ) : (
                  <View style={styles.checkoutBtnContent}>
                    <Text style={styles.checkoutBtnText}>Complete Checkout</Text>
                    <ArrowRight color="#0A0A0A" size={16} style={{ marginLeft: 6 }} />
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <ShoppingBag color="#666" size={48} style={{ marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>Your bag is empty</Text>
            <Text style={styles.emptyDesc}>Add curated furniture to start designing your home layout.</Text>
            <TouchableOpacity style={styles.browseBtn} onPress={onClose}>
              <Text style={styles.browseBtnText}>Browse Furniture</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0A0A0A',
    zIndex: 999,
  },
  modalContent: {
    flex: 1,
    paddingTop: 80, // Spacing for layout
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F5F5F0',
    marginLeft: 8,
  },
  itemCountBadge: {
    backgroundColor: 'rgba(197, 168, 128, 0.12)',
    borderWidth: 1,
    borderColor: '#C5A880',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
    marginLeft: 8,
  },
  itemCountText: {
    color: '#C5A880',
    fontSize: 10,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 6,
  },
  itemsList: {
    flex: 1,
  },
  itemsScrollContent: {
    padding: 16,
    gap: 16,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  itemImg: {
    width: 90,
    height: 90,
    borderRadius: 8,
    resizeMode: 'cover',
    backgroundColor: '#1E1D1D',
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F5F5F0',
  },
  itemMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemCategory: {
    fontSize: 11,
    color: '#777',
  },
  colorIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  colorIndicatorLabel: {
    fontSize: 11,
    color: '#777',
  },
  colorIndicatorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  itemPrice: {
    fontSize: 14,
    color: '#C5A880',
    fontWeight: '600',
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  qtySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 6,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: {
    fontSize: 14,
    color: '#A0A0A0',
  },
  qtyValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F5F5F0',
    width: 24,
    textAlign: 'center',
  },
  removeBtn: {
    padding: 6,
  },
  summaryCard: {
    backgroundColor: 'rgba(21, 20, 20, 0.98)',
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
    color: '#A0A0A0',
  },
  summaryValue: {
    fontSize: 13,
    color: '#F5F5F0',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F5F5F0',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#C5A880',
  },
  checkoutBtn: {
    backgroundColor: '#C5A880',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  checkoutBtnDisabled: {
    opacity: 0.5,
  },
  checkoutBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkoutBtnText: {
    color: '#0A0A0A',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    color: '#F5F5F0',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyDesc: {
    color: '#777',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  browseBtn: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  browseBtnText: {
    color: '#C5A880',
    fontWeight: '600',
    fontSize: 13,
  },
});

export default CartScreen;
