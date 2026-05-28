import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { ShoppingBag, User, LogOut } from 'lucide-react-native';
import { useDatabase } from '../../context/DatabaseContext';

interface HeaderProps {
  onNavigate: (view: string) => void;
  onOpenCart: () => void;
  currentView: string;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate, onOpenCart, currentView }) => {
  const { user, logout, cart } = useDatabase();
  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity onPress={() => onNavigate('home')} style={styles.logoRow}>
        <Text style={styles.logoText}>basta</Text>
        <Text style={styles.logoSub}>furniture</Text>
      </TouchableOpacity>

      <View style={styles.actionRow}>
        {/* Cart */}
        <TouchableOpacity style={styles.iconBtn} onPress={onOpenCart}>
          <ShoppingBag color="#F5F5F0" size={18} />
          {cartItemsCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cartItemsCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Profile / Login */}
        {user ? (
          <View style={styles.authRow}>
            <TouchableOpacity onPress={() => onNavigate('user-profile')} style={styles.profileBtn}>
              {user.avatar_url ? (
                <Image source={{ uri: user.avatar_url }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <User color="#C5A880" size={14} />
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={logout} style={styles.iconBtn}>
              <LogOut color="#A0A0A0" size={18} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => onNavigate('login')} style={styles.loginBtn}>
            <User color="#0A0A0A" size={14} style={{ marginRight: 4 }} />
            <Text style={styles.loginBtnText}>Login</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    height: 56,
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 8,
    zIndex: 100,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#C5A880',
    letterSpacing: 1,
  },
  logoSub: {
    fontSize: 8,
    color: '#A0A0A0',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 1,
    paddingHorizontal: 4,
    borderRadius: 3,
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#C5A880',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#0A0A0A',
    fontSize: 9,
    fontWeight: '700',
  },
  authRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileBtn: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  avatar: {
    width: 34,
    height: 34,
  },
  avatarPlaceholder: {
    width: 34,
    height: 34,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginBtn: {
    backgroundColor: '#C5A880',
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginBtnText: {
    color: '#0A0A0A',
    fontWeight: '600',
    fontSize: 12,
  },
});

export default Header;
