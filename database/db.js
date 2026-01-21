import * as SQLite from 'expo-sqlite';

let database = null;
let isInitializing = false;
let initPromise = null;

// Inicializar la base de datos
export const initDB = async () => {
  if (database) return database;
  if (isInitializing) return initPromise;
  
  isInitializing = true;
  
  initPromise = new Promise(async (resolve, reject) => {
    try {
      console.log('Inicializando base de datos...');
      database = await SQLite.openDatabaseAsync('tasks.db');
      
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT
        );
      `);
      
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT,
          description TEXT,
          category_id INTEGER,
          completed INTEGER DEFAULT 0,
          FOREIGN KEY(category_id) REFERENCES categories(id)
        );
      `);
      
      console.log('Base de datos inicializada correctamente');
      isInitializing = false;
      resolve(database);
    } catch (error) {
      console.error('Error al inicializar la base de datos:', error);
      isInitializing = false;
      reject(error);
    }
  });
  
  return initPromise;
};

// Función auxiliar para asegurar que la DB esté inicializada
const ensureDBInitialized = async () => {
  if (!database) {
    await initDB();
  }
  return database;
};

// ==================== FUNCIONES DE CATEGORÍAS ====================

// Agregar categoría
export const addCategory = async (name) => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.runAsync(
      'INSERT INTO categories (name) VALUES (?);',
      [name]
    );
    return result;
  } catch (error) {
    console.log('Error al agregar categoría:', error);
    throw error;
  }
};

// Obtener categorías
export const getCategories = async () => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.getAllAsync('SELECT * FROM categories ORDER BY name;');
    return result;
  } catch (error) {
    console.log('Error al leer categorías:', error);
    throw error;
  }
};

// Obtener tareas por categoría
export const getTasksByCategory = async (category_id) => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.getAllAsync(
      `SELECT tasks.*, categories.name as category 
       FROM tasks 
       LEFT JOIN categories ON tasks.category_id = categories.id 
       WHERE tasks.category_id = ? 
       ORDER BY tasks.id DESC;`,  // Ordenar por ID en lugar de created_at
      [category_id]
    );
    return result;
  } catch (error) {
    console.log('Error al leer tareas por categoría:', error);
    throw error;
  }
};

// Actualizar categoría
export const updateCategory = async (id, name) => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.runAsync(
      'UPDATE categories SET name = ? WHERE id = ?;',
      [name, id]
    );
    return result;
  } catch (error) {
    console.log('Error al actualizar categoría:', error);
    throw error;
  }
};

// Eliminar categoría
export const deleteCategory = async (id) => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.runAsync('DELETE FROM categories WHERE id = ?;', [id]);
    return result;
  } catch (error) {
    console.log('Error al eliminar categoría:', error);
    throw error;
  }
};

// ==================== FUNCIONES DE TAREAS ====================

// Agregar tarea con categoría
export const addTask = async (title, description, category_id) => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.runAsync(
      'INSERT INTO tasks (title, description, category_id) VALUES (?, ?, ?);',
      [title, description, category_id]
    );
    return result;
  } catch (error) {
    console.log('Error al agregar tarea:', error);
    throw error;
  }
};

// Obtener todas las tareas con información de categoría
export const getTasks = async () => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.getAllAsync(
      `SELECT tasks.*, categories.name as category 
       FROM tasks 
       LEFT JOIN categories ON tasks.category_id = categories.id 
       ORDER BY tasks.completed ASC, tasks.id DESC;`  // Ordenar por ID en lugar de created_at
    );
    return result;
  } catch (error) {
    console.log('Error al leer tareas:', error);
    throw error;
  }
};

// Obtener tarea por ID
export const getTaskById = async (id) => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.getFirstAsync(
      `SELECT tasks.*, categories.name as category 
       FROM tasks 
       LEFT JOIN categories ON tasks.category_id = categories.id 
       WHERE tasks.id = ?;`,
      [id]
    );
    return result;
  } catch (error) {
    console.log('Error al obtener tarea:', error);
    throw error;
  }
};

// Actualizar/Editar tarea
export const updateTask = async (id, title, description, category_id) => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.runAsync(
      'UPDATE tasks SET title = ?, description = ?, category_id = ? WHERE id = ?;',
      [title, description, category_id, id]
    );
    return result;
  } catch (error) {
    console.log('Error al actualizar tarea:', error);
    throw error;
  }
};

// Marcar tarea como completada/pendiente
export const toggleTaskCompleted = async (id, completed) => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.runAsync(
      'UPDATE tasks SET completed = ? WHERE id = ?;',
      [completed ? 1 : 0, id]
    );
    return result;
  } catch (error) {
    console.log('Error al actualizar tarea:', error);
    throw error;
  }
};

// Eliminar tarea
export const deleteTask = async (id) => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.runAsync('DELETE FROM tasks WHERE id = ?;', [id]);
    return result;
  } catch (error) {
    console.log('Error al eliminar tarea:', error);
    throw error;
  }
};

// Función para resetear la base de datos (si es necesario)
export const resetDatabase = async () => {
  try {
    const db = await ensureDBInitialized();
    await db.execAsync('DROP TABLE IF EXISTS tasks;');
    await db.execAsync('DROP TABLE IF EXISTS categories;');
    database = null;
    console.log('Base de datos reiniciada');
    return await initDB();
  } catch (error) {
    console.log('Error al reiniciar base de datos:', error);
    throw error;
  }
};

// Obtener estadísticas de tareas por categoría para el gráfico
export const getTasksStatsByCategory = async () => {
  try {
    const db = await ensureDBInitialized();
    const result = await db.getAllAsync(
      `SELECT 
        c.id,
        c.name as category_name,
        COUNT(t.id) as total_tasks,
        SUM(CASE WHEN t.completed = 1 THEN 1 ELSE 0 END) as completed_tasks,
        SUM(CASE WHEN t.completed = 0 THEN 1 ELSE 0 END) as pending_tasks,
        CASE 
          WHEN COUNT(t.id) > 0 THEN 
            ROUND((SUM(CASE WHEN t.completed = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(t.id)), 1)
          ELSE 0 
        END as completion_rate
       FROM categories c
       LEFT JOIN tasks t ON c.id = t.category_id
       GROUP BY c.id, c.name
       ORDER BY total_tasks DESC, completion_rate DESC;`
    );
    return result;
  } catch (error) {
    console.log('Error al obtener estadísticas:', error);
    throw error;
  }
};

// Obtener estadísticas generales
export const getGeneralStats = async () => {
  try {
    const db = await ensureDBInitialized();
    
    const totalTasks = await db.getFirstAsync('SELECT COUNT(*) as count FROM tasks;');
    const completedTasks = await db.getFirstAsync('SELECT COUNT(*) as count FROM tasks WHERE completed = 1;');
    const pendingTasks = await db.getFirstAsync('SELECT COUNT(*) as count FROM tasks WHERE completed = 0;');
    const totalCategories = await db.getFirstAsync('SELECT COUNT(*) as count FROM categories;');
    
    return {
      totalTasks: totalTasks.count,
      completedTasks: completedTasks.count,
      pendingTasks: pendingTasks.count,
      totalCategories: totalCategories.count,
      completionRate: totalTasks.count > 0 ? 
        Math.round((completedTasks.count * 100) / totalTasks.count) : 0
    };
  } catch (error) {
    console.log('Error al obtener estadísticas generales:', error);
    throw error;
  }
};

// Verificar si la base de datos está inicializada
export const isDBInitialized = () => {
  return database !== null;
};
