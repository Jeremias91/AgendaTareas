import React, { useState, useEffect } from 'react';
import { 
  View, 
  TextInput, 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  Alert,
  ScrollView 
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { addTask, getCategories, initDB } from '../database/db';

export default function AddTaskScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Primero inicializar la base de datos
        await initDB();
        setDbReady(true);
        
        // Luego cargar las categorías
        const categoriesData = await getCategories();
        setCategories(categoriesData || []);
      } catch (error) {
        console.error('Error cargando categorías:', error);
        Alert.alert('Error', 'No se pudieron cargar las categorías');
      }
    };

    loadData();
  }, []);

  const saveTask = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Por favor ingresa un título para la tarea');
      return;
    }

    if (!dbReady) {
      Alert.alert('Error', 'La base de datos no está lista. Intenta nuevamente.');
      return;
    }

    setLoading(true);
    try {
      await addTask(title, desc, selectedCategory);
      
      Alert.alert('Éxito', 'Tarea agregada correctamente', [
        { 
          text: 'OK', 
          onPress: () => {
            navigation.goBack();
          }
        }
      ]);
      
    } catch (error) {
      console.error('Error guardando tarea:', error);
      Alert.alert('Error', 'No se pudo guardar la tarea');
    } finally {
      setLoading(false);
    }
  };

  if (!dbReady) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Inicializando base de datos...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>📝 Nueva Tarea</Text>
      
      <Text style={styles.label}>Título *</Text>
      <TextInput 
        placeholder="Ingresa el título de la tarea" 
        value={title} 
        onChangeText={setTitle} 
        style={styles.input} 
        maxLength={100}
      />
      
      <Text style={styles.label}>Descripción</Text>
      <TextInput 
        placeholder="Ingresa una descripción (opcional)" 
        value={desc} 
        onChangeText={setDesc} 
        style={[styles.input, styles.textArea]} 
        multiline
        numberOfLines={4}
        maxLength={500}
      />

      <Text style={styles.label}>Categoría</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedCategory}
          onValueChange={(itemValue) => setSelectedCategory(itemValue)}
          style={styles.picker}
        >
          <Picker.Item label="Seleccionar categoría" value={null} />
          {categories.map(cat => (
            <Picker.Item 
              key={cat.id} 
              label={cat.name} 
              value={cat.id} 
            />
          ))}
        </Picker>
      </View>

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={saveTask}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Guardando...' : 'Guardar Tarea'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.button, styles.cancelButton]} 
        onPress={() => navigation.goBack()}
        disabled={loading}
      >
        <Text style={styles.cancelButtonText}>Cancelar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#F3F3F3' 
  },
  title: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    marginBottom: 30, 
    textAlign: 'center' 
  },
  label: { 
    fontWeight: 'bold', 
    marginBottom: 8, 
    fontSize: 16,
    color: '#333'
  },
  input: { 
    backgroundColor: '#fff', 
    padding: 15, 
    borderRadius: 8, 
    marginBottom: 20, 
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top'
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  picker: { 
    height: 50 
  },
  button: { 
    backgroundColor: '#6200EE', 
    paddingVertical: 15, 
    borderRadius: 8, 
    alignItems: 'center',
    marginBottom: 10
  },
  buttonDisabled: { 
    backgroundColor: '#cccccc' 
  },
  buttonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#6200EE'
  },
  cancelButtonText: {
    color: '#6200EE',
    fontSize: 16,
    fontWeight: 'bold'
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666'
  }
});