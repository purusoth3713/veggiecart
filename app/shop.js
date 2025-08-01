// app/shop.js

import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, Pressable, Dimensions, Platform,
  TextInput, Button, ScrollView, TouchableWithoutFeedback, Keyboard
} from 'react-native';
import { AntDesign, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCart } from '../context/cartContext';
import { useAuth } from '../context/authContext';
import { useAddress } from '../context/addressContext';
import products from '../constants/products';

const { width } = Dimensions.get('window');
const CARD_COUNT = Platform.OS === 'web' ? (width > 1000 ? 3 : width > 700 ? 2 : 1) : 1;
const CARD_WIDTH = (width - 32 - (CARD_COUNT - 1) * 16) / CARD_COUNT;

export default function Shop() {
  const { user, logout } = useAuth();
  const { cartItems, addToCart } = useCart();
  const { addresses, fetchAddresses } = useAddress();
  const router = useRouter();

  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (user?.uid) {
      fetchAddresses(user.uid);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    setShowMenu(false);
    alert('Logged out.');
    router.replace('/');
  };

  const closeMenuIfOpen = () => {
    if (showMenu) setShowMenu(false);
    Keyboard.dismiss();
  };

  return (
    <TouchableWithoutFeedback onPress={closeMenuIfOpen}>
      <View style={styles.container}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.welcome}>
            WELCOME, {addresses?.[0]?.name?.toUpperCase() || 'GUEST'}
          </Text>

          <TouchableOpacity
            onPress={() => setShowMenu(prev => !prev)}
            style={styles.profileIcon}
          >
            <MaterialIcons
              name="account-circle"
              size={Platform.OS === 'web' ? 32 : 24}
              color="#fff"
            />
          </TouchableOpacity>
        </View>

        {/* Dropdown Menu */}
        {showMenu && (
          <View style={styles.dropdown}>
            <Pressable onPress={() => { setShowMenu(false); router.push('/profile'); }}>
              <Text style={styles.menuItem}>Profile</Text>
            </Pressable>
            <Pressable onPress={() => { setShowMenu(false); router.push('/saved-address'); }}>
              <Text style={styles.menuItem}>Saved Addresses</Text>
            </Pressable>
            <Pressable onPress={() => { setShowMenu(false); router.push('/change-password'); }}>
              <Text style={styles.menuItem}>Change Password</Text>
            </Pressable>
            <Pressable onPress={() => { setShowMenu(false); router.push('/order-history'); }}>
              <Text style={styles.menuItem}>Order History</Text>
            </Pressable>
            <Pressable onPress={handleLogout}>
              <Text style={[styles.menuItem, { color: '#d32f2f' }]}>Logout</Text>
            </Pressable>
          </View>
        )}

        {/* Product List */}
        <FlatList
          data={products}
          numColumns={CARD_COUNT}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          columnWrapperStyle={CARD_COUNT > 1 ? { justifyContent: 'space-between' } : null}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Image source={{ uri: item.image }} style={styles.image} />
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.price}>₹{item.price}</Text>
              </View>
              <Pressable onPress={() => addToCart(item)} style={styles.cartBtn}>
                <AntDesign name="shoppingcart" size={18} color="#fff" />
              </Pressable>
            </View>
          )}
        />

        {/* Cart Summary Bar */}
        {cartItems.length > 0 && (
          <View style={styles.cartBar}>
            <Text style={styles.cartText}>{cartItems.length} items in cart</Text>
            <Pressable style={styles.viewCart} onPress={() => router.push('/cart')}>
              <Text style={styles.viewCartText}>View Cart</Text>
            </Pressable>
          </View>
        )}

      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
    zIndex: 10,
  },
  welcome: { fontSize: 18, fontWeight: '600', color: '#2E7D32' },
  profileIcon: {
    backgroundColor: '#4CAF50',
    borderRadius: 20,
    padding: 6,
  },
  dropdown: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 60 : 55,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 8,
    width: 180,
    elevation: 5,
    zIndex: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 1, height: 2 },
    shadowRadius: 6,
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#333',
  },
  list: { paddingBottom: 80 },
  card: {
    width: CARD_WIDTH,
    marginBottom: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: { width: '100%', height: 120 },
  info: { padding: 8 },
  name: { fontSize: 16, fontWeight: '500' },
  price: { color: '#4CAF50', fontWeight: 'bold' },
  cartBtn: {
    backgroundColor: '#4CAF50',
    padding: 8,
    alignItems: 'center',
  },
  cartBar: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff',
    padding: 12,
    borderTopWidth: 1,
    borderColor: '#ddd',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartText: { fontSize: 16 },
  viewCart: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  viewCartText: { color: '#fff', fontWeight: 'bold' },
});
