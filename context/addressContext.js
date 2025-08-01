// context/addressContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  collection,
  getDocs,
  query,
  where,
  addDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './authContext';

const AddressContext = createContext();

export const AddressProvider = ({ children }) => {
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null); // ✅ NEW
  const { user } = useAuth();

  const fetchAddresses = async () => {
    if (!user?.uid) return;
    try {
      const q = query(collection(db, 'addresses'), where('uid', '==', user.uid));
      const querySnapshot = await getDocs(q);
      const results = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAddresses(results);

      // ✅ Auto-select default address if none selected yet
      if (!selectedAddressId && results.length > 0) {
        const defaultAddress = results.find((addr) => addr.isDefault) || results[0];
        setSelectedAddressId(defaultAddress.id);
      }

    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  const saveAddress = async (address) => {
    if (!user?.uid || !address) return;
    try {
      const newAddress = { ...address, uid: user.uid, createdAt: new Date(), isDefault: false };
      await addDoc(collection(db, 'addresses'), newAddress);
      await fetchAddresses(); // Refresh after save
    } catch (error) {
      console.error('Error saving address:', error);
    }
  };

  const updateDefaultAddress = async (selectedId) => {
    if (!user?.uid) return;
    try {
      const q = query(collection(db, 'addresses'), where('uid', '==', user.uid));
      const snapshot = await getDocs(q);

      const updates = snapshot.docs.map((doc) =>
        updateDoc(doc.ref, {
          isDefault: doc.id === selectedId,
        })
      );

      await Promise.all(updates);
      await fetchAddresses();
      setSelectedAddressId(selectedId); // ✅ Update selection
    } catch (error) {
      console.error('Error updating default address:', error);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [user]);

  return (
    <AddressContext.Provider
      value={{
        addresses,
        selectedAddressId,          // ✅ Expose to consumers
        setSelectedAddressId,       // ✅ Expose setter
        fetchAddresses,
        saveAddress,
        updateDefaultAddress,
      }}
    >
      {children}
    </AddressContext.Provider>
  );
};

export const useAddress = () => useContext(AddressContext);
