import { auth } from '../services/firebase'; // ✅ Import auth if not already
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  limit,
  getDocs,
} from 'firebase/firestore';
import { createContext, useContext } from 'react';
import { db } from '../services/firebase';

const OrderContext = createContext();

export const OrderProvider = ({ children }) => {
  const placeOrder = async (userId, cartItems, total, address) => {
    try {
      if (!userId) throw new Error('User ID is missing.');
      if (!cartItems || cartItems.length === 0) throw new Error('Cart is empty.');
      if (!address) throw new Error('No address selected.');

      const ordersRef = collection(db, 'orders');

      // Get last order
      const q = query(ordersRef, orderBy('createdAt', 'desc'), limit(1));
      const snapshot = await getDocs(q);

      let lastCode = 'VEG000';
      if (!snapshot.empty) {
        const latestOrder = snapshot.docs[0].data();
        if (latestOrder.orderCode) {
          lastCode = latestOrder.orderCode;
        }
      }

      const nextCodeNumber = parseInt(lastCode.replace('VEG', ''), 10) + 1;
      const nextCode = `VEG${nextCodeNumber.toString().padStart(3, '0')}`;

      // ✅ Final payload (IMPORTANT: userId must match request.auth.uid)
      const orderPayload = {
        userId, // 🔐 Must match the signed-in user
        orderCode: nextCode,
        items: cartItems,
        total,
        address,
        paymentMethod: address.paymentMethod || 'cod',
        createdAt: serverTimestamp(),
        status: 'pending',
      };

      console.log('🚀 Submitting order with payload:', orderPayload);
      console.log("📦 Final order payload", orderPayload);
      console.log("🔐 Auth UID:", auth.currentUser?.uid);


      await addDoc(ordersRef, orderPayload);

      return nextCode;
    } catch (err) {
      console.error('❌ Order placement failed:', err.message);
      throw new Error('Failed to place order: ' + err.message);
    }
  };

  return (
    <OrderContext.Provider value={{ placeOrder }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrder = () => useContext(OrderContext);
