import { Platform } from 'react-native';

// Para evitar errores en Android/iOS, usar solo la base de datos normal
// y manejar la versión web de forma separada

let dbModule;

try {
  if (Platform.OS === 'web') {
    // Solo cargar db-web en web
    dbModule = require('./db-web');
  } else {
    // En móvil, usar siempre la base de datos normal
    dbModule = require('./db');
  }
} catch (error) {
  // Si hay error, usar la base de datos normal
  console.log('Error cargando módulo de BD, usando BD por defecto:', error);
  dbModule = require('./db');
}

export const initDB = dbModule.initDB;
export const getTasks = dbModule.getTasks;
export const addTask = dbModule.addTask;
export const toggleTaskCompleted = dbModule.toggleTaskCompleted;
export const deleteTask = dbModule.deleteTask;
export const updateTask = dbModule.updateTask;
export const getTaskById = dbModule.getTaskById;
export const getCategories = dbModule.getCategories;
export const addCategory = dbModule.addCategory;
export const updateCategory = dbModule.updateCategory;
export const deleteCategory = dbModule.deleteCategory;
export const getTasksByCategory = dbModule.getTasksByCategory;
export const getTasksStatsByCategory = dbModule.getTasksStatsByCategory;
export const getGeneralStats = dbModule.getGeneralStats;