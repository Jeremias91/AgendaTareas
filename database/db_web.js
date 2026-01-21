// Simulación de base de datos en memoria para web
let database = {
  categories: [
    { id: 1, name: 'Trabajo' },
    { id: 2, name: 'Personal' },
    { id: 3, name: 'Estudio' },
    { id: 4, name: 'Hogar' }
  ],
  tasks: [
    { 
      id: 1, 
      title: 'Reunión de equipo', 
      description: 'Preparar presentación semanal', 
      category_id: 1, 
      completed: 0,
      category: 'Trabajo'
    },
    { 
      id: 2, 
      title: 'Comprar víveres', 
      description: 'Leche, pan, frutas', 
      category_id: 4, 
      completed: 1,
      category: 'Hogar'
    },
    { 
      id: 3, 
      title: 'Estudiar React Native', 
      description: 'Repasar hooks y navegación', 
      category_id: 3, 
      completed: 0,
      category: 'Estudio'
    }
  ]
};

let nextTaskId = 4;
let nextCategoryId = 5;

// Simular delay de base de datos
const simulateDelay = () => new Promise(resolve => setTimeout(resolve, 100));

export const initDB = async () => {
  await simulateDelay();
  console.log('Base de datos en memoria inicializada');
  return database;
};

// ==================== FUNCIONES DE CATEGORÍAS ====================

export const getCategories = async () => {
  await simulateDelay();
  return [...database.categories];
};

export const addCategory = async (name) => {
  await simulateDelay();
  const newCategory = {
    id: nextCategoryId++,
    name: name
  };
  database.categories.push(newCategory);
  return { lastInsertRowid: newCategory.id };
};

export const updateCategory = async (id, name) => {
  await simulateDelay();
  const category = database.categories.find(cat => cat.id === id);
  if (category) {
    category.name = name;
  }
  return { changes: 1 };
};

export const deleteCategory = async (id) => {
  await simulateDelay();
  const index = database.categories.findIndex(cat => cat.id === id);
  if (index !== -1) {
    database.categories.splice(index, 1);
    database.tasks = database.tasks.filter(task => task.category_id !== id);
  }
  return { changes: 1 };
};

export const getTasksByCategory = async (category_id) => {
  await simulateDelay();
  return database.tasks
    .filter(task => task.category_id === category_id)
    .map(task => ({
      ...task,
      category: database.categories.find(cat => cat.id === task.category_id)?.name || 'Sin categoría'
    }));
};

// ==================== FUNCIONES DE TAREAS ====================

export const getTasks = async () => {
  await simulateDelay();
  return database.tasks.map(task => ({
    ...task,
    category: database.categories.find(cat => cat.id === task.category_id)?.name || 'Sin categoría'
  }));
};

export const addTask = async (title, description, category_id) => {
  await simulateDelay();
  const newTask = {
    id: nextTaskId++,
    title,
    description,
    category_id,
    completed: 0,
    category: database.categories.find(cat => cat.id === category_id)?.name || 'Sin categoría'
  };
  database.tasks.push(newTask);
  return { lastInsertRowid: newTask.id };
};

export const getTaskById = async (id) => {
  await simulateDelay();
  const task = database.tasks.find(task => task.id === id);
  if (task) {
    return {
      ...task,
      category: database.categories.find(cat => cat.id === task.category_id)?.name || 'Sin categoría'
    };
  }
  return null;
};

export const updateTask = async (id, title, description, category_id) => {
  await simulateDelay();
  const task = database.tasks.find(task => task.id === id);
  if (task) {
    task.title = title;
    task.description = description;
    task.category_id = category_id;
    task.category = database.categories.find(cat => cat.id === category_id)?.name || 'Sin categoría';
  }
  return { changes: 1 };
};

export const toggleTaskCompleted = async (id, completed) => {
  await simulateDelay();
  const task = database.tasks.find(task => task.id === id);
  if (task) {
    task.completed = completed ? 1 : 0;
  }
  return { changes: 1 };
};

export const deleteTask = async (id) => {
  await simulateDelay();
  const index = database.tasks.findIndex(task => task.id === id);
  if (index !== -1) {
    database.tasks.splice(index, 1);
  }
  return { changes: 1 };
};

// ==================== FUNCIONES DE ESTADÍSTICAS ====================

export const getTasksStatsByCategory = async () => {
  await simulateDelay();
  return database.categories.map(category => {
    const categoryTasks = database.tasks.filter(task => task.category_id === category.id);
    const totalTasks = categoryTasks.length;
    const completedTasks = categoryTasks.filter(task => task.completed === 1).length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks * 100) / totalTasks) : 0;
    
    return {
      id: category.id,
      category_name: category.name,
      total_tasks: totalTasks,
      completed_tasks: completedTasks,
      pending_tasks: totalTasks - completedTasks,
      completion_rate: completionRate
    };
  });
};

export const getGeneralStats = async () => {
  await simulateDelay();
  const totalTasks = database.tasks.length;
  const completedTasks = database.tasks.filter(task => task.completed === 1).length;
  const pendingTasks = totalTasks - completedTasks;
  const totalCategories = database.categories.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks * 100) / totalTasks) : 0;
  
  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    totalCategories,
    completionRate
  };
};