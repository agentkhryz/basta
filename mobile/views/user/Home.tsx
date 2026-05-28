import React, { useState, useMemo } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList, ImageBackground, Dimensions, ScrollView } from 'react-native';
import { useDatabase } from '../../context/DatabaseContext';
import ProductCard from '../../components/ProductCard';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react-native';

const { width } = Dimensions.get('window');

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
      if (product.is_deleted) return false;
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const renderItem = ({ item }: { item: any }) => (
    <ProductCard
      product={item}
      onClick={() => onNavigate(`product-${item.id}`)}
      onShowNotification={onShowNotification}
    />
  );

  return (
    <FlatList
      data={filteredProducts}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.container}
      ListHeaderComponent={
        <View>
          {/* Hero Section */}
          <ImageBackground
            source={{ uri: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80' }}
            style={styles.hero}
            imageStyle={styles.heroImage}
          >
            <View style={styles.heroOverlay}>
              <View style={styles.promoTag}>
                <Sparkles color="#C5A880" size={12} style={{ marginRight: 6 }} />
                <Text style={styles.promoText}>Exclusive Summer Collection</Text>
              </View>
              <Text style={styles.heroTitle}>Spaces Designed to Inspire.</Text>
              <Text style={styles.heroSubtitle}>
                Handcrafted European furniture showcasing sustainable wood finishes, premium organic fabrics, and architectural silhouettes.
              </Text>
              <View style={styles.heroButtons}>
                <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={() => onNavigate('visualizer')}>
                  <Text style={styles.btnPrimaryText}>Room Visualizer</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ImageBackground>

          {/* Search bar & utilities */}
          <View style={styles.filterCard}>
            <View style={styles.searchRow}>
              <View style={styles.searchWrapper}>
                <Search color="#666" size={18} style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search furniture items..."
                  placeholderTextColor="#666"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Category tabs */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsScroll}
            >
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.tab,
                    selectedCategory === cat ? styles.tabActive : null
                  ]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text style={[
                    styles.tabText,
                    selectedCategory === cat ? styles.tabTextActive : null
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.showingRow}>
              <SlidersHorizontal color="#A0A0A0" size={14} style={{ marginRight: 6 }} />
              <Text style={styles.showingText}>Showing {filteredProducts.length} items</Text>
            </View>
          </View>
        </View>
      }
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No furniture items found.</Text>
          <Text style={styles.emptyDesc}>Try adjusting your filters or search keywords.</Text>
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 80,
    backgroundColor: '#0A0A0A',
    paddingTop: 80, // header spacing
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  hero: {
    height: 300,
    marginBottom: 20,
    marginHorizontal: 14,
    borderRadius: 16,
    overflow: 'hidden',
  },
  heroImage: {
    borderRadius: 16,
  },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 10, 0.65)',
    justifyContent: 'center',
    padding: 20,
  },
  promoTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(197, 168, 128, 0.12)',
    borderWidth: 1,
    borderColor: '#C5A880',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  promoText: {
    color: '#C5A880',
    fontSize: 9,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#F5F5F0',
    lineHeight: 32,
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#D0D0D0',
    lineHeight: 16,
    marginBottom: 16,
  },
  heroButtons: {
    flexDirection: 'row',
  },
  btn: {
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  btnPrimary: {
    backgroundColor: '#C5A880',
  },
  btnPrimaryText: {
    color: '#0A0A0A',
    fontWeight: '600',
    fontSize: 12,
  },
  filterCard: {
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 14,
    marginBottom: 14,
  },
  searchRow: {
    marginBottom: 12,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#F5F5F0',
    fontSize: 13,
    height: '100%',
  },
  tabsScroll: {
    paddingBottom: 6,
  },
  tab: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
    marginRight: 6,
  },
  tabActive: {
    backgroundColor: '#C5A880',
    borderColor: '#C5A880',
  },
  tabText: {
    color: '#A0A0A0',
    fontSize: 12,
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#0A0A0A',
    fontWeight: '600',
  },
  showingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  showingText: {
    color: '#A0A0A0',
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 50,
    margin: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
  },
  emptyTitle: {
    color: '#F5F5F0',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  emptyDesc: {
    color: '#777',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default Home;
