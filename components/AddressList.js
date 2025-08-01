// components/AddressList.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';

export default function AddressList({ addresses, onDelete, updateDefault, mode = 'view', selectAddress }) {
  const router = useRouter();

  const handleSelect = (address) => {
    if (mode === 'order' && selectAddress) {
      selectAddress(address.id);
      router.back(); // 👈 Go back to PlaceOrder screen
    }
  };

  return (
    <View style={styles.list}>
      {addresses.map((address) => (
        <TouchableOpacity
          key={address.id}
          style={styles.card}
          onPress={() => handleSelect(address)}
        >
          <View style={styles.details}>
            <Text style={styles.name}>{address.name}</Text>
            <Text style={styles.text}>
              {address.houseNo}, {address.street}, {address.area} - {address.pincode}
            </Text>
            <Text style={styles.text}>📞 {address.mobile}</Text>
            {address.isDefault && <Text style={styles.defaultLabel}>★ Default</Text>}
          </View>

          {mode === 'view' && (
            <View style={styles.actions}>
              {!address.isDefault && (
                <TouchableOpacity onPress={() => updateDefault(address.id)}>
                  <Text style={styles.actionText}>Make Default</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => {
                Alert.alert(
                  'Delete Address',
                  'Are you sure you want to delete this address?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', style: 'destructive', onPress: () => onDelete(address.id) }
                  ]
                );
              }}>
                <Text style={[styles.actionText, { color: 'red' }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  card: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  details: { marginBottom: 8 },
  name: { fontWeight: 'bold', fontSize: 16, color: '#2E7D32' },
  text: { fontSize: 14, color: '#555' },
  defaultLabel: {
    marginTop: 4,
    backgroundColor: '#C8E6C9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    fontSize: 12,
    color: '#2E7D32',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6
  },
  actionText: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '500'
  }
});
