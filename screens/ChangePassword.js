import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
import { useAuth } from '../context/authContext';

export default function ChangePasswordScreen() {
  const { user } = useAuth();
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  const handleChange = async () => {
    if (!newPwd || newPwd !== confirmPwd) {
      Alert.alert('Error', 'Passwords must match and not be empty.');
      return;
    }

    try {
      await user.updatePassword(newPwd);
      Alert.alert('Success', 'Password changed successfully');
      setNewPwd('');
      setConfirmPwd('');
    } catch (e) {
      Alert.alert('Failed', e.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Change Password</Text>
      <TextInput
        placeholder="New Password"
        value={newPwd}
        onChangeText={setNewPwd}
        secureTextEntry
        style={styles.input}
      />
      <TextInput
        placeholder="Confirm Password"
        value={confirmPwd}
        onChangeText={setConfirmPwd}
        secureTextEntry
        style={styles.input}
      />
      <Button title="Update Password" onPress={handleChange} color="#2E7D32" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 12 },
});
