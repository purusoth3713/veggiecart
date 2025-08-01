import React, { useState, useEffect } from 'react';
import {
  View, Text, Button, TextInput, StyleSheet, Alert, TouchableOpacity
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/authContext';
import { useAddress } from '../context/addressContext';
import { db } from '../services/firebase';
import {
  collection, query, where, getDocs, updateDoc, doc
} from 'firebase/firestore';

export default function ProfileScreen() {
  const { user } = useAuth();
  const { addresses, fetchAddresses } = useAddress();
  const router = useRouter();

  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (addresses.length && addresses[0].name) {
      setName(addresses[0].name);
    }
  }, [addresses]);

  const handleNameUpdate = async () => {
    try {
      const q = query(collection(db, 'addresses'), where('uid', '==', user.uid));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const docRef = doc(db, 'addresses', snapshot.docs[0].id);
        await updateDoc(docRef, { name });
        await fetchAddresses(user.uid);
        setEditing(false);
        Alert.alert('Success', 'Name updated successfully.');
      } else {
        Alert.alert('Error', 'Address not found.');
      }
    } catch (err) {
      Alert.alert('Update Failed', err.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👤 Profile</Text>

      <View style={styles.section}>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user?.email}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Mobile</Text>
        <Text style={styles.value}>{addresses?.[0]?.mobile || 'N/A'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Name</Text>
        {editing ? (
          <View style={styles.inputRow}>
            <TextInput
              value={name}
              onChangeText={setName}
              style={styles.input}
              placeholder="Enter your name"
            />
            <Button title="Save" onPress={handleNameUpdate} />
          </View>
        ) : (
          <View style={styles.inputRow}>
            <Text style={styles.value}>{name || 'N/A'}</Text>
            <TouchableOpacity onPress={() => setEditing(true)}>
              <Text style={styles.editLink}>Edit</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <TouchableOpacity
        style={styles.linkButton}
        onPress={() => router.push('/saved-address')}
      >
        <Text style={styles.linkText}>View Saved Addresses ➜</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 24,
    color: '#333',
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#777',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
    color: '#222',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 8,
    fontSize: 16,
  },
  editLink: {
    color: '#4CAF50',
    fontWeight: '600',
    fontSize: 14,
  },
  linkButton: {
    marginTop: 40,
    backgroundColor: '#f1f1f1',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 16,
    color: '#2E7D32',
    fontWeight: '600',
  },
});
