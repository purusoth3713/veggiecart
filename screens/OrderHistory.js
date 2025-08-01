import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  Platform,
} from 'react-native';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/authContext';

const { width } = Dimensions.get('window');
const getFontSize = (mobile, web) => (Platform.OS === 'web' ? web : mobile);

export default function OrderHistoryScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;

      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);

        const formattedOrders = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        setOrders(formattedOrders);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>No orders found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📦 Order History</Text>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.orderCode}>Order ID: {item.orderCode}</Text>
            <Text style={styles.date}>
              {item.createdAt?.toDate().toLocaleString() ?? 'Pending...'}
            </Text>
            <Text style={styles.total}>Total: ₹{item.total}</Text>
            <Text style={styles.payment}>Payment: {item.address?.paymentMethod?.toUpperCase()}</Text>
            <Text style={styles.itemsHeader}>Items:</Text>
            {item.items.map((prod, index) => (
              <Text key={index} style={styles.itemText}>
                - {prod.name} × {prod.quantity}
              </Text>
            ))}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: width > 768 ? 40 : 20,
    backgroundColor: '#F5F5F5',
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: {
    fontSize: getFontSize(16, 20),
    color: '#888',
  },
  title: {
    fontSize: getFontSize(22, 28),
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1B5E20',
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
  },
  orderCode: {
    fontWeight: 'bold',
    fontSize: getFontSize(16, 18),
    color: '#2E7D32',
  },
  date: {
    fontSize: getFontSize(14, 16),
    color: '#666',
    marginBottom: 6,
  },
  total: {
    fontSize: getFontSize(14, 16),
    color: '#000',
  },
  payment: {
    fontSize: getFontSize(14, 16),
    marginBottom: 6,
    color: '#444',
  },
  itemsHeader: {
    fontSize: getFontSize(14, 16),
    fontWeight: 'bold',
    marginTop: 8,
  },
  itemText: {
    fontSize: getFontSize(13, 15),
    color: '#555',
  },
});
