import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  ActivityIndicator,
  Dimensions,
  RefreshControl 
} from 'react-native';
import { getTasksStatsByCategory, getGeneralStats } from '../database/db';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function StatsScreen({ navigation }) {
  const [stats, setStats] = useState([]);
  const [generalStats, setGeneralStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      const [categoryStats, generalData] = await Promise.all([
        getTasksStatsByCategory(),
        getGeneralStats()
      ]);
      setStats(categoryStats || []);
      setGeneralStats(generalData);
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
      setStats([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6200EE" />
        <Text style={styles.loadingText}>Cargando estadísticas...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>📊 Estadísticas</Text>

      {/* Estadísticas Generales - Más compacto */}
      {generalStats && (
        <View style={styles.generalStatsContainer}>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{generalStats.totalTasks}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statNumber, styles.completedText]}>{generalStats.completedTasks}</Text>
              <Text style={styles.statLabel}>Hechas</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statNumber, styles.pendingText]}>{generalStats.pendingTasks}</Text>
              <Text style={styles.statLabel}>Pendientes</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statNumber, styles.rateText]}>{generalStats.completionRate}%</Text>
              <Text style={styles.statLabel}>Progreso</Text>
            </View>
          </View>
        </View>
      )}

      {/* Gráfico de Barras - Más compacto */}
      <View style={styles.chartContainer}>
        <Text style={styles.sectionTitle}>Progreso por Categoría</Text>
        
        {stats.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hay datos para mostrar</Text>
            <Text style={styles.emptySubText}>
              Crea tareas y categorías para ver estadísticas
            </Text>
          </View>
        ) : (
          stats.map((category) => (
            <View key={category.id} style={styles.barItem}>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName} numberOfLines={1}>
                  {category.category_name}
                </Text>
                <Text style={styles.categoryStats}>
                  {category.completed_tasks}/{category.total_tasks} ({category.completion_rate}%)
                </Text>
              </View>
              
              <View style={styles.barBackground}>
                <View 
                  style={[
                    styles.barFill,
                    { 
                      width: `${Math.max(3, category.completion_rate)}%`,
                      backgroundColor: getBarColor(category.completion_rate)
                    }
                  ]} 
                />
              </View>
            </View>
          ))
        )}
      </View>

      {/* Leyenda más compacta */}
      <View style={styles.legendContainer}>
        <View style={styles.legendItems}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: '#4CAF50' }]} />
            <Text style={styles.legendText}>Alto</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: '#FFC107' }]} />
            <Text style={styles.legendText}>Medio</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: '#F44336' }]} />
            <Text style={styles.legendText}>Bajo</Text>
          </View>
        </View>
      </View>

      {/* Información adicional compacta */}
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          💡 Las barras muestran el porcentaje de tareas completadas por categoría
        </Text>
      </View>
    </ScrollView>
  );
}

// Función para determinar el color de la barra según el porcentaje
const getBarColor = (percentage) => {
  if (percentage >= 75) return '#4CAF50'; // Verde
  if (percentage >= 25) return '#FFC107'; // Amarillo/Naranja
  return '#F44336'; // Rojo
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#F3F3F3',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F3F3',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  generalStatsContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    alignItems: 'center',
    flex: 1,
    padding: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6200EE',
  },
  completedText: {
    color: '#4CAF50',
  },
  pendingText: {
    color: '#FF9800',
  },
  rateText: {
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  barItem: {
    marginBottom: 12,
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  categoryStats: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6200EE',
    minWidth: 80,
    textAlign: 'right',
  },
  barBackground: {
    height: 16,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 8,
  },
  legendContainer: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
  },
  legendItems: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  legendItem: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 3,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  infoContainer: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  infoText: {
    fontSize: 12,
    color: '#1565C0',
    textAlign: 'center',
    lineHeight: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 4,
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
  },
});