import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import { auth } from '../services/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');
const getFontSize = (mobile, web) => (Platform.OS === 'web' ? web : mobile);

export default function LoginScreen() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password.');
      return;
    }

    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
        Alert.alert('Success', 'Account created successfully!');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        Alert.alert('Welcome', 'Logged in successfully!');
      }

      router.replace('/shop'); // 👈 Go directly to shop after login/register
    } catch (err) {
      console.error('Auth Error:', err);
      Alert.alert('Authentication Error', err.message || 'Something went wrong.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{isRegister ? 'Register' : 'Login'}</Text>

      <TextInput
        placeholder="Email"
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        placeholder="Password"
        style={styles.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <View style={styles.buttonContainer}>
        <Button
          title={isRegister ? 'Register' : 'Login'}
          onPress={handleAuth}
          color="#4CAF50"
        />
      </View>

      <TouchableOpacity onPress={() => setIsRegister(!isRegister)} style={styles.switchMode}>
        <Text style={styles.switchText}>
          {isRegister
            ? 'Already have an account? Login'
            : "Don't have an account? Register"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: width > 768 ? 60 : 24,
    justifyContent: 'center',
    backgroundColor: '#F4F6F3',
  },
  heading: {
    fontSize: getFontSize(24, 30),
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
    color: '#2E7D32',
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    fontSize: getFontSize(14, 16),
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  buttonContainer: {
    marginTop: 12,
    marginBottom: 24,
  },
  switchMode: {
    alignItems: 'center',
  },
  switchText: {
    fontSize: getFontSize(14, 16),
    color: '#1E88E5',
  },
});
