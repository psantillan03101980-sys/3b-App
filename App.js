// App.js
import React, { useEffect, useState } from 'react';
import { View, Text, Button, TextInput, FlatList, StyleSheet, Alert } from 'react-native';
import { database } from './firebase';
import { ref, set, push, onValue, update, remove } from 'firebase/database';
import colors from './styles/colors';

export default function App() {
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [productCode, setProductCode] = useState('');
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productSupplier, setProductSupplier] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const productsRef = ref(database, 'products');
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const productList = [];
        Object.keys(data).forEach((key) => {
          productList.push({
            id: key,
            ...data[key]
          });
        });
        setProducts(productList);
      } else {
        setProducts([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const addProduct = () => {
    if (!productName || !productName.trim()) {
      Alert.alert('Error', 'El nombre del producto es obligatorio.');
      return;
    }
    if (!productPrice || isNaN(parseFloat(productPrice)) || parseFloat(productPrice) <= 0) {
      Alert.alert('Error', 'Ingresa un precio válido (mayor que 0).');
      return;
    }
    const productsRef = ref(database, 'products');
    const newProductRef = push(productsRef);
    set(newProductRef, {
      codigo: productCode || 'N/A',
      nombre: productName.trim(),
      precio: parseFloat(productPrice),
      proveedor: productSupplier || 'N/A',
    })
    .then(() => {
      Alert.alert('Éxito', 'Producto agregado correctamente.');
      clearForm();
    })
    .catch(() => {
      Alert.alert('Error', 'No se pudo agregar el producto.');
    });
  };

  const updateProduct = () => {
    if (!productId) {
      Alert.alert('Error', 'No hay producto seleccionado para editar.');
      return;
    }
    if (!productName || !productName.trim()) {
      Alert.alert('Error', 'El nombre del producto es obligatorio.');
      return;
    }
    if (!productPrice || isNaN(parseFloat(productPrice)) || parseFloat(productPrice) <= 0) {
      Alert.alert('Error', 'Ingresa un precio válido.');
      return;
    }
    const productRef = ref(database, `products/${productId}`);
    update(productRef, {
      codigo: productCode || 'N/A',
      nombre: productName.trim(),
      precio: parseFloat(productPrice),
      proveedor: productSupplier || 'N/A',
    })
    .then(() => {
      Alert.alert('Éxito', 'Producto actualizado correctamente.');
      clearForm();
      setIsEditing(false);
    })
    .catch(() => {
      Alert.alert('Error', 'No se pudo actualizar el producto.');
    });
  };

  const deleteProduct = (id) => {
    if (!id) {
      Alert.alert('Error', 'ID del producto inválido.');
      return;
    }
    const productRef = ref(database, `products/${id}`);
    remove(productRef)
      .then(() => {
        Alert.alert('Éxito', 'Producto eliminado correctamente.');
      })
      .catch(() => {
        Alert.alert('Error', 'No se pudo eliminar el producto.');
      });
  };

  const loadProductForEdit = (product) => {
    setProductId(product.id);
    setProductCode(product.codigo || '');
    setProductName(product.nombre);
    setProductPrice(String(product.precio || ''));
    setProductSupplier(product.proveedor || '');
    setIsEditing(true);
  };

  const clearForm = () => {
    setProductId('');
    setProductCode('');
    setProductName('');
    setProductPrice('');
    setProductSupplier('');
    setIsEditing(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>3B App - Gestión de Productos</Text>
      <View style={styles.form}>
        <TextInput
          placeholder="Código (opcional)"
          value={productCode}
          onChangeText={setProductCode}
          style={styles.input}
        />
        <TextInput
          placeholder="Nombre del producto *"
          value={productName}
          onChangeText={setProductName}
          style={styles.input}
        />
        <TextInput
          placeholder="Precio *"
          value={productPrice}
          onChangeText={setProductPrice}
          keyboardType="numeric"
          style={styles.input}
        />
        <TextInput
          placeholder="Proveedor (opcional)"
          value={productSupplier}
          onChangeText={setProductSupplier}
          style={styles.input}
        />
        <View style={styles.buttonContainer}>
          {isEditing ? (
            <>
              <Button title="Actualizar" onPress={updateProduct} color="#FF9800" />
              <Button title="Cancelar" onPress={clearForm} color="#9E9E9E" />
            </>
          ) : (
            <Button title="Agregar Producto" onPress={addProduct} color="#E53935" />
          )}
        </View>
      </View>
      <Text style={styles.subtitle}>Lista de Productos ({products.length})</Text>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.productItem}>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{item.nombre}</Text>
              <Text>Precio: ${item.precio}</Text>
              <Text>Proveedor: {item.proveedor}</Text>
              <Text>Código: {item.codigo}</Text>
            </View>
            <View style={styles.actionButtons}>
              <Button title="Editar" onPress={() => loadProductForEdit(item)} color="#2196F3" />
              <Button title="Eliminar" onPress={() => deleteProduct(item.id)} color="#E53935" />
            </View>
          </View>
        )}
      />
    </View>
  );
}

// ============================================
// ESTILOS
// ============================================
const styles = StyleSheet.create({
  actionButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    marginTop: 10,
  },
  container: {
    backgroundColor: colors.background,
    flex: 1,
    padding: 20,
    paddingTop: 50,
  },
  form: {
    backgroundColor: colors.backgroundCard,
    borderRadius: 10,
    elevation: 2,
    padding: 15,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  input: {
    backgroundColor: colors.backgroundCard,
    borderColor: colors.border,
    borderRadius: 5,
    borderWidth: 1,
    marginVertical: 5,
    padding: 10,
  },
  productInfo: {
    flex: 1,
  },
  productItem: {
    alignItems: 'center',
    backgroundColor: colors.backgroundCard,
    borderRadius: 8,
    elevation: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 5,
    padding: 15,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  productName: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  subtitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 20,
  },
  title: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
});