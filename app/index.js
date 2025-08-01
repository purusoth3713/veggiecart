// app/index.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  Platform,
} from 'react-native';
import { Link } from 'expo-router';

const { width } = Dimensions.get('window');
const clamp = (size, min, max) => Math.min(Math.max(size, min), max);

export default function Index() {
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <Text style={styles.title}>🥕 VeggieCart</Text>
        <Text style={styles.subtitle}>
          Bringing farm-fresh fruits & vegetables straight to your door.
        </Text>

        <View style={styles.buttonsContainer}>
          {/* ✅ Redirects to screens/LoginScreen.js via app/login.js */}
          <Link href="/login" asChild>
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>Login / Register</Text>
            </Pressable>
          </Link>

          <Link href="/shop" asChild>
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>Start Shopping</Text>
            </Pressable>
          </Link>

          <Link href="/order-history" asChild>
            <Pressable style={styles.buttonOutline}>
              <Text style={styles.buttonOutlineText}>Order History</Text>
            </Pressable>
          </Link>
        </View>

        <Text style={styles.footer}>
          © 2025 VeggieCart — Supporting local farmers 🌱
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#F1F8E9',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'web' ? 40 : 0,
  },
  container: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: '#ffffffdd',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  title: {
    fontSize: clamp(width * 0.075, 22, 32),
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: clamp(width * 0.045, 13, 17),
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 32,
  },
  buttonsContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 14,
  },
  button: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: clamp(width * 0.045, 14, 18),
    fontWeight: '600',
  },
  buttonOutline: {
    borderWidth: 1.5,
    borderColor: '#4CAF50',
    paddingVertical: 13,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonOutlineText: {
    color: '#4CAF50',
    fontSize: clamp(width * 0.045, 14, 18),
    fontWeight: '600',
  },
  footer: {
    marginTop: 40,
    fontSize: clamp(width * 0.03, 12, 14),
    color: '#8BC34A',
    textAlign: 'center',
  },
});
