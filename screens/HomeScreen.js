import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { initDB, getTasks, toggleTaskCompleted, deleteTask } from '../database/db';

export default function HomeScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadTasks = async () => {
    try {
      console.log('Cargando tareas...');
      const tasksData = await getTasks();
      console.log('Tareas cargadas:', tasksData?.length);
      setTasks(tasksData || []);
    } catch (error) {
      console.error('Error cargando tareas:', error);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  // Cargar tareas cuando la pantalla obtiene el foco
  useFocusEffect(
    useCallback(() => {
      console.log('Pantalla enfocada - recargando tareas');
      loadTasks();
    }, [])
  );

  // Cargar tareas al montar el componente
  useEffect(() => {
    const initializeApp = async () => {
      try {
        await initDB();
        await loadTasks();
      } catch (error) {
        console.error('Error inicializando app:', error);
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  const toggleCompleted = async (id, current) => {
    try {
      await toggleTaskCompleted(id, !current);
      await loadTasks(); // Recargar después de cambiar estado
    } catch (error) {
      console.error('Error actualizando tarea:', error);
    }
  };

  const handleDeleteTask = async (taskId, taskTitle) => {
    Alert.alert(
      "Eliminar Tarea",
      `¿Estás seguro de que quieres eliminar la tarea "${taskTitle}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Eliminar", 
          style: "destructive",
          onPress: async () => {
            try {
              await deleteTask(taskId);
              await loadTasks(); // Recargar después de eliminar
              Alert.alert("Éxito", "Tarea eliminada correctamente");
            } catch (error) {
              console.error('Error eliminando tarea:', error);
              Alert.alert("Error", "No se pudo eliminar la tarea");
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6200EE" />
        <Text style={styles.loadingText}>Cargando tareas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📋 Lista de Tareas</Text>
      
      {/* BOTONES PRINCIPALES */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity 
          style={styles.primaryButton} 
          onPress={() => navigation.navigate('Nueva Tarea')}
        >
          <Text style={styles.buttonText}>➕ Agregar Tarea</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryButton} 
          onPress={() => navigation.navigate('Categorías')}
        >
          <Text style={styles.secondaryButtonText}>📂 Gestionar Categorías</Text>
        </TouchableOpacity>

<TouchableOpacity 
  style={styles.tertiaryButton} 
  onPress={() => navigation.navigate('Estadísticas')}  
>
  <Text style={styles.tertiaryButtonText}>📊 Ver Estadísticas</Text>  
</TouchableOpacity>
      </View>

      {/* CONTADOR DE TAREAS */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          Total: {tasks.length} | 
          Pendientes: {tasks.filter(task => !task.completed).length} | 
          Completadas: {tasks.filter(task => task.completed).length}
        </Text>
      </View>

      {/* INSTRUCCIÓN VISUAL */}
      <View style={styles.instructionContainer}>
        <Text style={styles.instructionText}>
          💡 Toca el círculo para marcar como completada
        </Text>
      </View>

      {/* LISTA DE TAREAS */}
      <FlatList
        data={tasks}
        keyExtractor={(item) => item?.id?.toString() || Math.random().toString()}
        renderItem={({ item }) => {
          if (!item) return null;
          
          return (
            <View style={styles.taskContainer}>
              <TouchableOpacity
                style={[styles.taskItem, item.completed ? styles.completed : null]}
                onPress={() => toggleCompleted(item.id, item.completed)}
              >
                <View style={styles.taskHeader}>
                  {/* Indicador de click - Círculo a la izquierda */}
                  <View style={[
                    styles.checkbox, 
                    item.completed ? styles.checkboxCompleted : styles.checkboxPending
                  ]}>
                  </View>
                  
                  {/* Contenido de la tarea */}
                  <View style={styles.taskContent}>
                    <Text style={[
                      styles.taskTitle,
                      item.completed && styles.taskTitleCompleted
                    ]}>
                      {item.title || 'Sin título'}
                    </Text>
                    
                    {item.description ? (
                      <Text style={styles.taskDesc}>{item.description}</Text>
                    ) : null}
                    
                    {item.category ? (
                      <Text style={styles.taskCategory}>📂 {item.category}</Text>
                    ) : null}
                    
                    <Text style={[
                      styles.taskStatus,
                      item.completed ? styles.taskStatusCompleted : styles.taskStatusPending
                    ]}>
                      {item.completed ? '✅ Completada' : '⏳ Pendiente - Toca para completar'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
              
              <View style={styles.taskActions}>
                <TouchableOpacity 
                  style={styles.editButton}
                  onPress={() => navigation.navigate('Editar Tarea', { taskId: item.id })}
                >
                  <Text style={styles.editButtonText}>✏️ Editar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleDeleteTask(item.id, item.title)}
                >
                  <Text style={styles.deleteButtonText}>🗑️ Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        style={styles.flatList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hay tareas registradas</Text>
            <Text style={styles.emptySubText}>
              Presiona "Agregar Tarea" para crear tu primera tarea
            </Text>
            <TouchableOpacity 
              style={styles.emptyButton}
              onPress={() => navigation.navigate('Nueva Tarea')}
            >
              <Text style={styles.emptyButtonText}>Crear Primera Tarea</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#F3F3F3' 
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F3F3'
  },
  title: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    marginBottom: 20,
    textAlign: 'center',
    color: '#333'
  },
  buttonsContainer: {
    marginBottom: 20,
  },
  primaryButton: { 
    backgroundColor: '#6200EE', 
    paddingVertical: 15, 
    borderRadius: 8, 
    marginBottom: 10,
    alignItems: 'center',
    elevation: 2,
  },
  secondaryButton: { 
    backgroundColor: '#03DAC5', 
    paddingVertical: 15, 
    borderRadius: 8, 
    marginBottom: 10,
    alignItems: 'center',
    elevation: 2,
  },
  tertiaryButton: { 
    backgroundColor: '#FF6D00', 
    paddingVertical: 15, 
    borderRadius: 8, 
    marginBottom: 10,
    alignItems: 'center',
    elevation: 2,
  },
  buttonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  secondaryButtonText: { 
    color: '#000', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  tertiaryButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  statsContainer: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 1,
  },
  statsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    textAlign: 'center',
  },
  instructionContainer: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  instructionText: {
    fontSize: 14,
    color: '#1565C0',
    fontWeight: '600',
    textAlign: 'center',
  },
  taskContainer: {
    marginBottom: 10,
  },
  taskItem: { 
    padding: 15, 
    backgroundColor: '#fff', 
    borderRadius: 8,
    elevation: 2 
  },
  completed: { 
    backgroundColor: '#E8F5E8',
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  checkboxPending: {
    borderColor: '#6200EE',
    backgroundColor: 'transparent',
  },
  checkboxCompleted: {
    borderColor: '#4CAF50',
    backgroundColor: '#4CAF50',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: { 
    fontSize: 18, 
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333'
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  taskDesc: { 
    fontSize: 14, 
    color: '#555', 
    marginBottom: 5
  },
  taskCategory: { 
    fontSize: 12, 
    color: '#888', 
    marginBottom: 5
  },
  taskStatus: { 
    fontSize: 12, 
    fontWeight: 'bold',
  },
  taskStatusPending: {
    color: '#FF9800',
  },
  taskStatusCompleted: {
    color: '#4CAF50',
  },
  taskActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  editButton: {
    backgroundColor: '#FFA000',
    padding: 10,
    borderRadius: 5,
    flex: 1,
    marginRight: 5,
    alignItems: 'center'
  },
  deleteButton: {
    backgroundColor: '#D32F2F',
    padding: 10,
    borderRadius: 5,
    flex: 1,
    marginLeft: 5,
    alignItems: 'center'
  },
  editButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  flatList: { 
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    marginTop: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 10,
    textAlign: 'center'
  },
  emptySubText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 20,
  },
  emptyButton: {
    backgroundColor: '#6200EE',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666'
  }
});