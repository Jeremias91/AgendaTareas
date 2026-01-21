import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet, 
  Alert,
  Modal,
  ActivityIndicator
} from 'react-native';
import { 
  getCategories, 
  addCategory, 
  updateCategory, 
  deleteCategory,
  getTasksByCategory 
} from '../database/db';

export default function CategoriesScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [editName, setEditName] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const categoriesData = await getCategories();
      setCategories(categoriesData || []);
    } catch (error) {
      console.error('Error cargando categorías:', error);
      Alert.alert('Error', 'No se pudieron cargar las categorías');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Error', 'Por favor ingresa un nombre para la categoría');
      return;
    }

    try {
      await addCategory(newCategoryName.trim());
      setNewCategoryName('');
      await loadCategories();
      Alert.alert('Éxito', 'Categoría agregada correctamente');
    } catch (error) {
      console.error('Error agregando categoría:', error);
      Alert.alert('Error', 'No se pudo agregar la categoría');
    }
  };

  const handleEditCategory = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Por favor ingresa un nombre para la categoría');
      return;
    }

    try {
      await updateCategory(editingCategory.id, editName.trim());
      setModalVisible(false);
      setEditingCategory(null);
      setEditName('');
      await loadCategories();
      Alert.alert('Éxito', 'Categoría actualizada correctamente');
    } catch (error) {
      console.error('Error actualizando categoría:', error);
      Alert.alert('Error', 'No se pudo actualizar la categoría');
    }
  };

  const handleDeleteCategory = async (category) => {
    // Verificar si la categoría tiene tareas asociadas
    try {
      const tasks = await getTasksByCategory(category.id);
      if (tasks && tasks.length > 0) {
        Alert.alert(
          'No se puede eliminar',
          `Esta categoría tiene ${tasks.length} tarea(s) asociada(s). Elimina o mueve las tareas primero.`
        );
        return;
      }

      Alert.alert(
        'Eliminar Categoría',
        `¿Estás seguro de que quieres eliminar la categoría "${category.name}"?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Eliminar', 
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteCategory(category.id);
                await loadCategories();
                Alert.alert('Éxito', 'Categoría eliminada correctamente');
              } catch (error) {
                console.error('Error eliminando categoría:', error);
                Alert.alert('Error', 'No se pudo eliminar la categoría');
              }
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error verificando tareas:', error);
    }
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setEditName(category.name);
    setModalVisible(true);
  };

  const closeEditModal = () => {
    setModalVisible(false);
    setEditingCategory(null);
    setEditName('');
  };

  const viewCategoryTasks = async (category) => {
    try {
      const tasks = await getTasksByCategory(category.id);
      if (tasks && tasks.length > 0) {
        Alert.alert(
          `Tareas en ${category.name}`,
          `Esta categoría tiene ${tasks.length} tarea(s):\n\n${tasks.map(task => `• ${task.title}`).join('\n')}`
        );
      } else {
        Alert.alert(
          `Tareas en ${category.name}`,
          'No hay tareas en esta categoría.'
        );
      }
    } catch (error) {
      console.error('Error cargando tareas:', error);
      Alert.alert('Error', 'No se pudieron cargar las tareas de esta categoría');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📂 Gestión de Categorías</Text>

      {/* Formulario para agregar categoría */}
      <View style={styles.addContainer}>
        <TextInput
          placeholder="Nombre de la nueva categoría"
          value={newCategoryName}
          onChangeText={setNewCategoryName}
          style={styles.input}
          maxLength={50}
        />
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={handleAddCategory}
        >
          <Text style={styles.addButtonText}>Agregar Categoría</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de categorías */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6200EE" />
          <Text style={styles.loadingText}>Cargando categorías...</Text>
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.categoryItem}>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{item.name}</Text>
                <TouchableOpacity 
                  style={styles.viewTasksButton}
                  onPress={() => viewCategoryTasks(item)}
                >
                  <Text style={styles.viewTasksText}>Ver tareas</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.actions}>
                <TouchableOpacity 
                  style={styles.editButton}
                  onPress={() => openEditModal(item)}
                >
                  <Text style={styles.editButtonText}>Editar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleDeleteCategory(item)}
                >
                  <Text style={styles.deleteButtonText}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          style={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No hay categorías</Text>
              <Text style={styles.emptySubText}>
                Agrega tu primera categoría usando el formulario de arriba
              </Text>
            </View>
          }
        />
      )}

      {/* Botón para volver */}
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>Volver al Inicio</Text>
      </TouchableOpacity>

      {/* Modal para editar categoría */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeEditModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Editar Categoría</Text>
            
            <TextInput
              placeholder="Nombre de la categoría"
              value={editName}
              onChangeText={setEditName}
              style={styles.modalInput}
              maxLength={50}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelModalButton]}
                onPress={closeEditModal}
              >
                <Text style={styles.cancelModalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveModalButton]}
                onPress={handleEditCategory}
              >
                <Text style={styles.saveModalButtonText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F3F3F3',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  addContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    elevation: 2,
  },
  input: {
    backgroundColor: '#F8F8F8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  addButton: {
    backgroundColor: '#6200EE',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  categoryItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  viewTasksButton: {
    backgroundColor: '#03DAC5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  viewTasksText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  editButton: {
    backgroundColor: '#FFA000',
    padding: 10,
    borderRadius: 5,
    flex: 1,
    marginRight: 5,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#D32F2F',
    padding: 10,
    borderRadius: 5,
    flex: 1,
    marginLeft: 5,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  list: {
    flex: 1,
    marginBottom: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 10,
  },
  emptySubText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: '#6200EE',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Estilos del modal
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    width: '80%',
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: '#F8F8F8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  cancelModalButton: {
    backgroundColor: '#ccc',
  },
  saveModalButton: {
    backgroundColor: '#6200EE',
  },
  cancelModalButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  saveModalButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});