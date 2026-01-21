import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './screens/HomeScreen';
import AddTaskScreen from './screens/AddTaskScreen';
import EditTaskScreen from './screens/EditTaskScreen';
import CategoriesScreen from './screens/CategoriesScreen';
import StatsScreen from './screens/StatsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Inicio"
        screenOptions={{
          headerStyle: { backgroundColor: '#6200EE' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen 
          name="Inicio" 
          component={HomeScreen}
          options={{
            title: 'Mis Tareas'
          }}
        />
        <Stack.Screen 
          name="Nueva Tarea" 
          component={AddTaskScreen}
        />
        <Stack.Screen 
          name="Editar Tarea" 
          component={EditTaskScreen}
        />
        <Stack.Screen 
          name="Categorías" 
          component={CategoriesScreen}
        />
        <Stack.Screen 
          name="Estadísticas" 
          component={StatsScreen} 
          options={{ title: '📊 Estadísticas' }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}