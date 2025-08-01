import { View, Text, Image, Button, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import products from '../../constants/products';

export default function ProductDetails() {
  const { id } = useLocalSearchParams();
  const product = products.find((p) => p.id === parseInt(id));

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text style={{ fontSize: 18 }}>Product not found</Text>
      </View>
    );
  }

  const handleAddToCart = () => {
    // Cart logic will go here later
    Alert.alert('Added to Cart', `${product.name} added to cart!`);
    router.push('/cart'); // optional: navigate to cart
  };

  return (
    <View style={styles.container}>
      <Image source={{ uri: product.image }} style={styles.image} />
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>₹{product.price}</Text>
      <Text style={styles.description}>
        Fresh and organic {product.name.toLowerCase()} delivered to your doorstep.
      </Text>

      <View style={styles.buttonContainer}>
        <Button title="Add to Cart" onPress={handleAddToCart} color="#4CAF50" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
    backgroundColor: '#fff',
  },
  image: {
    height: 250,
    borderRadius: 12,
    resizeMode: 'cover',
    marginBottom: 20,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 10,
  },
  price: {
    fontSize: 22,
    color: '#555',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  buttonContainer: {
    marginTop: 'auto',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
