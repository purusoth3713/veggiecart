import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Button,
  Alert,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { useCart } from '../context/cartContext';
import { useAddress } from '../context/addressContext';
import { useAuth } from '../context/authContext';
import { useOrder } from '../context/orderContext';
import { AntDesign } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width: screenWidth } = Dimensions.get('window');
const getFontSize = (mobileSize, webSize) => (Platform.OS === 'web' ? webSize : mobileSize);

export default function Cart() {
  const { cartItems, removeFromCart, clearCart } = useCart();
  const { addresses } = useAddress();
  const { user } = useAuth();
  const { placeOrder } = useOrder();
  const router = useRouter();

  const baseTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const platformFee = parseFloat((baseTotal * 0.02).toFixed(2));
  const serviceCharge = 2;
  const grandTotal = (baseTotal + platformFee + serviceCharge).toFixed(2);

  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];

  const handleCheckout = async () => {
    if (!user) {
      return Alert.alert('Login required', 'Please log in to place your order.');
    }

    if (!addresses || addresses.length === 0) {
      Alert.alert('No address found', 'Please add a delivery address first.');
      return router.replace('/saved-address');
    }

    try {
      const code = await placeOrder(user.uid, cartItems, grandTotal, defaultAddress);
      clearCart();
      Alert.alert('Order Successful', `Your order ID is ${code}`);
      router.replace('/screens/OrderHistory');
    } catch (e) {
      Alert.alert('Error', e.message || 'Something went wrong during checkout.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>🛒 Your Cart</Text>

      {cartItems.length === 0 ? (
        <Text style={styles.empty}>Your cart is empty.</Text>
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <View>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.price}>
                    ₹{item.price} × {item.quantity}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => removeFromCart(item.id)}
                  style={styles.deleteButton}
                >
                  <AntDesign name="delete" size={20} color="#D32F2F" />
                </TouchableOpacity>
              </View>
            )}
          />

          <View style={styles.footer}>
            <Text style={styles.total}>Subtotal: ₹{baseTotal.toFixed(2)}</Text>
            <Text style={styles.fee}>+ Platform Fee (2%): ₹{platformFee}</Text>
            <Text style={styles.fee}>+ Service Charge: ₹{serviceCharge}</Text>
            <Text style={styles.grandTotal}>Total: ₹{grandTotal}</Text>

            <View style={styles.buttons}>
              <View style={{ marginBottom: 10 }}>
                <Button
                  title="Continue Shopping"
                  onPress={() => router.push('/shop')}
                  color="#1976D2"
                />
              </View>
              <Button
                title="Proceed to Checkout"
                onPress={() => router.push('/place-order')}
                color="#4CAF50"
              />
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: screenWidth > 768 ? 50 : 20,
    flex: 1,
    backgroundColor: '#F4F6F3',
  },
  heading: {
    fontSize: getFontSize(24, 32),
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#2E7D32',
  },
  item: {
    backgroundColor: '#fff',
    padding: screenWidth > 768 ? 20 : 14,
    borderRadius: 10,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  name: {
    fontSize: getFontSize(16, 20),
    fontWeight: '500',
    color: '#333',
  },
  price: {
    fontSize: getFontSize(14, 18),
    color: '#666',
    marginTop: 4,
  },
  deleteButton: {
    padding: 8,
  },
  footer: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingTop: 16,
  },
  total: {
    fontSize: getFontSize(16, 20),
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 6,
  },
  fee: {
    fontSize: getFontSize(14, 16),
    color: '#757575',
    marginBottom: 4,
  },
  grandTotal: {
    fontSize: getFontSize(18, 24),
    fontWeight: 'bold',
    color: '#1B5E20',
    marginTop: 8,
    marginBottom: 14,
  },
  empty: {
    fontSize: getFontSize(15, 18),
    color: '#888',
    textAlign: 'center',
    marginTop: 50,
  },
  buttons: {
    marginTop: 10,
  },
});
