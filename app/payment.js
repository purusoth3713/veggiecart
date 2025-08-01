import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Platform,
  ScrollView,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import Modal from 'react-native-modal';
import { useCart } from '../context/cartContext';
import { useAddress } from '../context/addressContext';
import { useRouter } from 'expo-router';

const { width: screenWidth } = Dimensions.get('window');
const getFontSize = (mobile, web) => (Platform.OS === 'web' ? web : mobile);

export default function Payment() {
  const { cartItems } = useCart();
  const { address } = useAddress();
  const router = useRouter();
  const [isModalVisible, setModalVisible] = useState(false);

  const baseTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const platformFee = parseFloat((baseTotal * 0.02).toFixed(2));
  const serviceCharge = 2;
  const grandTotal = (baseTotal + platformFee + serviceCharge).toFixed(2);

  const scale = useState(new Animated.Value(0))[0];

  const animatePopup = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 6,
      tension: 80,
    }).start();
  };

  const handlePlaceOrder = () => {
    setModalVisible(true);
    animatePopup();
    setTimeout(() => {
      setModalVisible(false);
      router.replace('/shop');
    }, 3000);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>💳 Payment Summary</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>📦 Delivery Address</Text>
        {address ? (
          <View style={styles.addressBox}>
            <Text style={styles.infoText}>{address.name}</Text>
            <Text style={styles.infoText}>📞 {address.mobile}</Text>
            <Text style={styles.infoText}>
              🏠 {address.houseNo}, {address.street}, {address.area} - {address.pincode}
            </Text>
          </View>
        ) : (
          <Text style={styles.warningText}>No address provided.</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>🧾 Order Details</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.label}>Subtotal</Text>
          <Text style={styles.value}>₹{baseTotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.label}>Platform Fee (2%)</Text>
          <Text style={styles.value}>₹{platformFee}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.label}>Service Charge</Text>
          <Text style={styles.value}>₹{serviceCharge}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Grand Total</Text>
          <Text style={styles.totalValue}>₹{grandTotal}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>💵 Payment Method</Text>
        <Text style={styles.infoText}>Cash on Delivery (CoD)</Text>
      </View>

      <TouchableOpacity onPress={handlePlaceOrder} style={styles.placeOrderButton}>
        <Text style={styles.buttonText}>Place Order</Text>
      </TouchableOpacity>

      <Modal isVisible={isModalVisible} animationIn="bounceIn" animationOut="fadeOut">
        <Animated.View style={[styles.modalContainer, { transform: [{ scale }] }]}>
          <Text style={styles.modalTitle}>🎉 Thank You!</Text>
          <Text style={styles.modalText}>
            Your order has been placed successfully. We’ll deliver your items soon. 🚚
          </Text>
        </Animated.View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: screenWidth > 768 ? 60 : 20,
    backgroundColor: '#F9F9F9',
    flexGrow: 1,
  },
  heading: {
    fontSize: getFontSize(26, 34),
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 30,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: getFontSize(18, 22),
    fontWeight: '600',
    color: '#1B5E20',
    marginBottom: 10,
  },
  infoText: {
    fontSize: getFontSize(14, 16),
    color: '#333',
    marginBottom: 6,
  },
  warningText: {
    color: '#D32F2F',
    fontSize: getFontSize(14, 16),
  },
  addressBox: {
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: {
    fontSize: getFontSize(14, 16),
    color: '#666',
  },
  value: {
    fontSize: getFontSize(14, 16),
    color: '#333',
  },
  divider: {
    borderBottomWidth: 1,
    borderColor: '#DDD',
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: getFontSize(16, 18),
    fontWeight: '700',
    color: '#1B5E20',
  },
  totalValue: {
    fontSize: getFontSize(16, 18),
    fontWeight: '700',
    color: '#1B5E20',
  },
  placeOrderButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    elevation: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: getFontSize(16, 18),
    fontWeight: '600',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: getFontSize(22, 28),
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalText: {
    fontSize: getFontSize(14, 16),
    textAlign: 'center',
    color: '#555',
  },
});
