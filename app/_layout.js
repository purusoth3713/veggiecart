import React, { useState } from 'react'; 
import { Stack } from 'expo-router';
import { CartProvider } from '../context/cartContext';
import { AddressProvider } from '../context/addressContext';
import { AuthProvider } from '../context/authContext';
import { OrderProvider } from '../context/orderContext'; // ✅ Add this
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Font from 'expo-font';
import AppLoading from 'expo-app-loading';

const fetchFonts = () =>
  Font.loadAsync({
    'Poppins-Regular': require('../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-Bold': require('../assets/fonts/Poppins-Bold.ttf'),
  });

export default function Layout() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  if (!fontsLoaded) {
    return (
      <AppLoading
        startAsync={fetchFonts}
        onFinish={() => setFontsLoaded(true)}
        onError={console.warn}
      />
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <CartProvider>
          <AddressProvider>
            <OrderProvider> {/* ✅ Add OrderProvider here */}
              <Stack screenOptions={{ headerShown: false }} />
            </OrderProvider>
          </AddressProvider>
        </CartProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
