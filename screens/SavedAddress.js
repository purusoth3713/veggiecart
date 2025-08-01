// SavedAddress.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Modal,
  TextInput,
  Platform
} from 'react-native';
import { useAddress } from '../context/addressContext';
import AddressList from '../components/AddressList';
import { useAuth } from '../context/authContext';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

export default function SavedAddress() {
  const { mode = 'view' } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const {
    addresses,
    fetchAddresses,
    saveAddress,
    updateDefaultAddress,
    setSelectedAddressId,
  } = useAddress();

  const [modalVisible, setModalVisible] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: '',
    mobile: '',
    houseNo: '',
    street: '',
    area: '',
    pincode: '',
  });

  useEffect(() => {
    if (user?.uid) {
      fetchAddresses();
    }
  }, [user]);

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, 'addresses', id));
      await fetchAddresses();
      Alert.alert('Deleted', 'Address removed.');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleAdd = async () => {
    const { name, mobile, houseNo, street, area, pincode } = newAddress;
    if (!name || !mobile || !houseNo || !street || !area || !pincode) {
      Alert.alert('Missing Fields', 'Please fill all fields.');
      return;
    }
    if (addresses.length >= 5) {
      Alert.alert('Limit Reached', 'You can only save up to 5 addresses.');
      setModalVisible(false);
      return;
    }
    try {
      await saveAddress({ name, mobile, houseNo, street, area, pincode });
      setNewAddress({ name: '', mobile: '', houseNo: '', street: '', area: '', pincode: '' });
      setModalVisible(false);
      Alert.alert('Success', 'Address added!');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Saved Addresses</Text>
      <Text style={styles.counter}>{addresses.length}/5 addresses saved</Text>

      <Pressable
        style={[styles.addBtn, addresses.length >= 5 && { backgroundColor: '#ccc' }]}
        onPress={() => {
          if (addresses.length < 5) setModalVisible(true);
          else Alert.alert('Limit Reached', 'You can only save 5 addresses.');
        }}
      >
        <Text style={styles.addBtnText}>➕ Add New Address</Text>
      </Pressable>

      {addresses.length === 0 ? (
        <Text style={styles.empty}>No addresses saved yet.</Text>
      ) : (
        <AddressList
          addresses={addresses}
          mode={mode}
          onDelete={handleDelete}
          updateDefault={updateDefaultAddress}
          selectAddress={setSelectedAddressId}
        />
      )}

      {/* Add Address Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Address</Text>
            {Object.entries(newAddress).map(([key, val]) => (
              <TextInput
                key={key}
                placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
                value={val}
                onChangeText={text => setNewAddress(prev => ({ ...prev, [key]: text }))}
                style={styles.input}
              />
            ))}
            <View style={styles.modalActions}>
              <Pressable style={styles.saveBtn} onPress={handleAdd}>
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
              <Pressable style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 8, color: '#2E7D32' },
  counter: { marginBottom: 12, color: '#555' },
  empty: { color: '#777', marginTop: 20 },
  addBtn: {
    backgroundColor: '#4CAF50',
    padding: 10,
    borderRadius: 6,
    marginBottom: 20,
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontWeight: 'bold' },
  modalContainer: { flex: 1, justifyContent: 'center', backgroundColor: '#000000aa', padding: 20 },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 12 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  input: {
    borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: Platform.OS === 'web' ? 10 : 8, marginBottom: 10
  },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  saveBtn: { backgroundColor: '#4CAF50', padding: 10, borderRadius: 6, flex: 1, marginRight: 5, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#ccc', padding: 10, borderRadius: 6, flex: 1, marginLeft: 5, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: 'bold' },
  cancelText: { color: '#333' },
});
