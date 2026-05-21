import React, { useState, useEffect} from 'react';
import {View,Text,FlatList,TouchableOpacity,Image,ActivityIndicator,StyleSheet, TextInput} from 'react-native';
import { db } from '../config/firebase';
import { LOCAL_MENU, CATEGORIES} from '../utils/seedData';
import { COLORS, globalStyles } from '../styles/globalStyles';

const MenuScreen = ({ navigation }) => {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [categories] = useState(CATEGORIES);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    fetchMenu();
  }, []); 

  const toggleClear = () =>{
    setSearchText('');
    }

  const fetchMenu = async () => {
    try {
      const snapshot = await db.collection('menu').get();
      if (!snapshot.empty) {
        const menuData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setDishes(menuData);
      } else {
          setDishes(LOCAL_MENU);
      }
    } catch (error) {
      console.log('Using local menu data:', error.message);
      setDishes(LOCAL_MENU);
    } finally {
      setLoading(false);
    }
  };

const filteredDishes = dishes.filter(dish => {

  const matchesCategory = selectedCategory === 'Todas' || dish.category === selectedCategory;
  
  const matchesSearch = dish.name.toLowerCase().includes(searchText.toLowerCase())

  return matchesCategory && matchesSearch;
});

  const renderDishItem = ({ item }) => (
    <TouchableOpacity
      style={styles.dishCard}
      onPress={() =>
        navigation.navigate('DishDetail', {
          dish :item
        })
      }
    >
      <Image
        source={{ uri: item.image }}
        style={styles.dishImage}
        resizeMode="cover"
      />
      <View style={styles.dishInfo}>
        <Text style={styles.dishName}>{item.name}</Text>
        <Text style={styles.dishCategory}>{item.category}</Text>
        <View style={styles.dishFooter}>
          <Text style={styles.dishPrice}>
            ${item.price.toLocaleString('es-CO')}
          </Text>
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingStar}>★</Text>
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[globalStyles.container, globalStyles.emptyState]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={globalStyles.emptyText}>Cargando menú...</Text>
      </View>
    );
  }

  return (
    <View style={globalStyles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={globalStyles.title}>FoodieApp 🍽️</Text>
        <Text style={globalStyles.bodyText}>
          {filteredDishes.length} platos disponibles
        </Text>

        <View style={styles.searchContainer}>
        <TextInput
        value={searchText}
        onChangeText={setSearchText}
        placeholder='Buscar Platos...'
        placeholderTextColor={COLORS.textSecondary}
        ></TextInput>
        <TouchableOpacity
        onPress={toggleClear}
        ><Text style={{ fontWeight: 'bold', color: COLORS.textSecondary }}>✕</Text>
        </TouchableOpacity>
        </View>
        <Text style={globalStyles.bodyText}>
          {filteredDishes.length} platos encontrados
          </Text>
      </View>
      <View>
        <FlatList
          horizontal 
          showsHorizontalScrollIndicator={false}
          data={[...categories]} 
          keyExtractor={(item) => item}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10 }}
          renderItem={({ item }) => ( // Siempre es { item }
            <TouchableOpacity
              style={[
                styles.categoryChip,
                selectedCategory === item && styles.categoryChipActive
              ]}
              onPress={() => setSelectedCategory(item)} // Usar la función SET
            >
              <Text style={[
                styles.categoryText,
                selectedCategory === item && styles.categoryTextActive
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>
      <FlatList
        data={filteredDishes}
        renderItem={renderDishItem}
        keyExtractor={(item) => item.id} 
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={globalStyles.emptyState}>
            <Text style={globalStyles.emptyText}>
              No hay platos disponibles
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  dishCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    overflow: 'hidden',
  },
  dishImage: {
    width: '100%',
    height: 160,
    backgroundColor: COLORS.border,
  },
  dishInfo: {
    padding: 14,
  },
  dishName: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  dishCategory: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  dishFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dishPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingStar: {
    fontSize: 16,
    color: COLORS.star,
    marginRight: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  categoryChip: {
  paddingHorizontal: 16,
  paddingVertical: 8,
  borderRadius: 20,
  backgroundColor: COLORS.surface, 
  marginRight: 8,
  borderWidth: 1,
  borderColor: COLORS.border,
  height: 40,
  justifyContent: 'center',
  },
  categoryChipActive: {
  backgroundColor: COLORS.primary, 
  borderColor: COLORS.primary,
  },
  categoryText: {
  color: COLORS.textSecondary,
  fontWeight: '600',
  },
  categoryTextActive: {
  color: '#FFFFFF', 
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    marginVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    height: 45,
    color: COLORS.textPrimary,
  },
  clearButton: {
    padding: 5,
  },
});

export default MenuScreen;
