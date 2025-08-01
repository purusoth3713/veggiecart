import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Button,
  Alert,
  ScrollView,
  Platform,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { auth, db } from '../services/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const { width: screenWidth } = Dimensions.get('window');
const getFontSize = (mobile, web) => (Platform.OS === 'web' ? web : mobile);

export default function Address() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: '',
    mobile: '',
    houseNo: '',
    street: '',
    area: '',
    pincode: '',
  });

  const [loading, setLoading] = useState(false);

  const user = auth.currentUser;

  useEffect(() => {
    if (user) {
      const fetchAddress = async () => {
        const docRef = doc(db, 'addresses', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setForm(docSnap.data());
        }
      };
      fetchAddress();
    }
  }, [user]);

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  const validateForm = () => {
    const { name, mobile, houseNo, street, area, pincode } = form;
    if (!name || !mobile || !houseNo || !street || !area || !pincode) {
      Alert.alert('Incomplete Info', 'Please fill in all fields.');
      return false;
    }

    if (!/^\d{10}$/.test(mobile)) {
      Alert.alert('Invalid Mobile', 'Enter a valid 10-digit mobile number.');
      return false;
    }

    if (!/^\d{6}$/.test(pincode)) {
      Alert.alert('Invalid Pincode', 'Enter a 6-digit pincode.');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Error', 'User not authenticated.');
      return;
    }

    if (!validateForm()) return;

    try {
      setLoading(true);
      await setDoc(doc(db, 'addresses', user.uid), form);
      Alert.alert('Success', 'Address saved successfully!');
      router.replace('/shop');
    } catch (error) {
      console.error('Error saving address:', error);
      Alert.alert('Error', 'Failed to save address. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>📍 Delivery Address</Text>

      {Object.entries({
        name: 'Full Name',
        mobile: 'Mobile Number',
        houseNo: 'House No.',
        street: 'Street Name',
        area: 'Area / Locality',
        pincode: 'Pincode',
      }).map(([key, label]) => (
        <View key={key} style={styles.inputGroup}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            style={styles.input}
            value={form[key]}
            onChangeText={(text) => handleChange(key, text)}
            keyboardType={key === 'mobile' || key === 'pincode' ? 'numeric' : 'default'}
            maxLength={key === 'mobile' ? 10 : key === 'pincode' ? 6 : undefined}
          />
        </View>
      ))}

      <View style={styles.buttonContainer}>
        <Button
          title={loading ? 'Saving...' : 'Save & Continue to Shop'}
          color="#4CAF50"
          onPress={handleSubmit}
          disabled={loading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: screenWidth > 768 ? 60 : 20,
    backgroundColor: '#F9FAF8',
    flexGrow: 1,
  },
  heading: {
    fontSize: getFontSize(24, 32),
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#2E7D32',
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: getFontSize(14, 16),
    marginBottom: 6,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#BDBDBD',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'web' ? 10 : 8,
    fontSize: getFontSize(14, 16),
    backgroundColor: '#fff',
  },
  buttonContainer: {
    marginTop: 30,
  },
});
