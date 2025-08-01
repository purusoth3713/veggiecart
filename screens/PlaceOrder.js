import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Platform,
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import { useCart } from '../context/cartContext';
import { useAuth } from '../context/authContext';
import { useAddress } from '../context/addressContext';
import { useOrder } from '../context/orderContext';
import { useRouter, useLocalSearchParams } from 'expo-router';

const { width: screenWidth } = Dimensions.get('window');
const getFontSize = (mobile, web) => (Platform.OS === 'web' ? web : mobile);

export default function PlaceOrderScreen() {
  const { cartItems, clearCart } = useCart();
  const { user } = useAuth();
  const {
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    fetchAddresses, // if you have this to keep data fresh
  } = useAddress();
  const { placeOrder } = useOrder();
  const router = useRouter();
  const params = useLocalSearchParams();

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;

    if (addresses.length === 0) {
      router.replace('/saved-address?mode=order');
    } else if (!selectedAddressId) {
      const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddress.id);
    }
  }, [addresses, selectedAddressId]);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  const baseTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const platformFee = parseFloat((baseTotal * 0.02).toFixed(2));
  const serviceCharge = 2;
  const grandTotal = Math.round((baseTotal + platformFee + serviceCharge) * 100) / 100;

  const handlePlaceOrder = async () => {
    if (!user || !user.uid) {
      Alert.alert('Error', 'User is not authenticated.');
      return;
    }

    if (!selectedAddress) {
      Alert.alert('Error', 'Please select a delivery address.');
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert('Cart is empty', 'Please add items to your cart.');
      return;
    }

    try {
      setLoading(true);

      const orderCode = await placeOrder(user.uid, cartItems, grandTotal, {
        ...selectedAddress,
        paymentMethod,
      });

      clearCart();
      setLoading(false);

      Alert.alert(
        '✅ Order Placed!',
        `Your order (${orderCode}) has been placed successfully.`,
        [{ text: 'Go to Orders', onPress: () => router.replace('/order-history') }]
      );
    } catch (error) {
      setLoading(false);
      console.error('❌ Order placement failed:', error);
      Alert.alert('Order Failed', error.message || 'Something went wrong.');
    }
  };

  const goToAddressSelection = () => {
    router.push({ pathname: '/saved-addresses', params: { mode: 'order' } });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>🧾 Review Order</Text>

        {/* Cart Items */}
        <FlatList
          data={cartItems}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.detail}>₹{item.price} × {item.quantity}</Text>
            </View>
          )}
          ListEmptyComponent={<Text>Your cart is empty</Text>}
        />

        {/* Address Section */}
        <View style={styles.section}>
          <Text style={styles.subheading}>📍 Delivery Address</Text>

          {selectedAddress ? (
            <View style={styles.addressCard}>
              <Text style={styles.detail}>Name: {selectedAddress.name}</Text>
              <Text style={styles.detail}>
                {selectedAddress.houseNo}, {selectedAddress.street}, {selectedAddress.area} - {selectedAddress.pincode}
              </Text>
              <Text style={styles.detail}>Mobile: {selectedAddress.mobile}</Text>
            </View>
          ) : (
            <Text style={{ color: '#888' }}>No address selected</Text>
          )}

          <TouchableOpacity onPress={goToAddressSelection} style={styles.changeBtn}>
            <Text style={styles.changeBtnText}>Change Address</Text>
          </TouchableOpacity>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.subheading}>💳 Payment Method</Text>
          {['cod', 'upi', 'card'].map((method) => (
            <TouchableOpacity
              key={method}
              onPress={() => setPaymentMethod(method)}
              style={styles.radioRow}
            >
              <View style={styles.radioCircle}>
                {paymentMethod === method && <View style={styles.radioSelected} />}
              </View>
              <Text style={styles.radioLabel}>
                {method === 'cod' ? 'Cash on Delivery' : method.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.section}>
          <Text style={styles.detail}>Subtotal: ₹{baseTotal.toFixed(2)}</Text>
          <Text style={styles.detail}>Platform Fee: ₹{platformFee}</Text>
          <Text style={styles.detail}>Service Charge: ₹{serviceCharge}</Text>
          <Text style={styles.total}>Total: ₹{grandTotal}</Text>
        </View>

        {/* Place Order Button */}
        <TouchableOpacity
          onPress={handlePlaceOrder}
          style={styles.placeOrderButton}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.placeOrderText}>Place Order</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: screenWidth > 768 ? 40 : 20,
    backgroundColor: '#FAFAFA',
  },
  heading: {
    fontSize: getFontSize(22, 30),
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#2E7D32',
  },
  item: {
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderColor: '#ccc',
  },
  name: {
    fontSize: getFontSize(16, 20),
    fontWeight: '500',
    color: '#333',
  },
  detail: {
    fontSize: getFontSize(14, 16),
    color: '#555',
  },
  section: {
    marginVertical: 18,
  },
  subheading: {
    fontSize: getFontSize(16, 18),
    fontWeight: '600',
    marginBottom: 8,
    color: '#1B5E20',
  },
  total: {
    fontSize: getFontSize(18, 22),
    fontWeight: 'bold',
    color: '#1B5E20',
    marginTop: 6,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#1B5E20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioSelected: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: '#1B5E20',
  },
  radioLabel: {
    fontSize: getFontSize(14, 16),
    color: '#333',
  },
  addressCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  changeBtn: {
    marginTop: 10,
    backgroundColor: '#1976D2',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  changeBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
  placeOrderButton: {
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  placeOrderText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
