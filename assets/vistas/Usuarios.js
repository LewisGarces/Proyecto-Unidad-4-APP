import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Dimensions
} from 'react-native';
import { MaterialIcons, FontAwesome5 } from "@expo/vector-icons";
import Nav from './nav.js';
import styles from '../main/Usuarios';

const { width, height } = Dimensions.get('window');

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Cargar usuarios al montar el componente
  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://novenosis.xyz:3011/api_marvel/obtener_usuario/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsuarios(data);
      } else {
        Alert.alert('Error', 'No se pudieron cargar los usuarios');
      }
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      Alert.alert('Error', 'Error de conexión');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    cargarUsuarios();
  };

  const eliminarUsuario = (nombre) => {
    Alert.alert(
      'Eliminar Usuario',
      `¿Estás seguro de que quieres eliminar al usuario ${nombre}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => confirmarEliminar(nombre)
        }
      ]
    );
  };

  const confirmarEliminar = async (nombre) => {
    try {
      const response = await fetch(`https://novenosis.xyz:3011/api_marvel/eliminar_usuario/${nombre}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        Alert.alert('Éxito', 'Usuario eliminado correctamente');
        cargarUsuarios();
      } else {
        Alert.alert('Error', 'No se pudo eliminar el usuario');
      }
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      Alert.alert('Error', 'Error de conexión');
    }
  };

  const manejarEstado = async (nombre, nuevoEstado) => {
    try {
      const response = await fetch(`https://novenosis.xyz:3011/api_marvel/manejar_estado/${nombre}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (response.ok) {
        Alert.alert('Éxito', 'Estado actualizado correctamente');
        cargarUsuarios();
      } else {
        Alert.alert('Error', 'No se pudo actualizar el estado');
      }
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      Alert.alert('Error', 'Error de conexión');
    }
  };

  const getRolText = (rol) => {
    switch(rol) {
      case 1: return 'Administrador';
      case 2: return 'Usuario';
      default: return 'Sin rol';
    }
  };

  const getRolColor = (rol) => {
    switch(rol) {
      case 1: return '#e62429';
      case 2: return '#1E90FF';
      default: return '#757575';
    }
  };

  const getEstadoText = (estado) => {
    switch(estado) {
      case 1: return 'Activo';
      case 2: return 'Inactivo';
      default: return 'Sin estado';
    }
  };

  const getEstadoColor = (estado) => {
    switch(estado) {
      case 1: return '#4CAF50';
      case 2: return '#F44336';
      default: return '#757575';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Nav />
        <ActivityIndicator size="large" color="#e62429" />
        <Text style={styles.loadingText}>Cargando usuarios...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#e62429']}
          tintColor="#e62429"
        />
      }
    >
      <Nav />
      
      {/* Header Section */}
      <View style={styles.headerSection}>
        <View style={styles.headerContent}>
          <FontAwesome5 name="users-cog" size={32} color="#e62429" />
          <Text style={styles.headerTitle}>ADMINISTRADOR DE USUARIOS</Text>
          <Text style={styles.headerSubtitle}>
            Gestiona todos los usuarios del sistema Marvel
          </Text>
        </View>
      </View>

      {/* Stats Section */}
      <View style={styles.statsSection}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{usuarios.length}</Text>
          <Text style={styles.statLabel}>Total Usuarios</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {usuarios.filter(u => u.rol === 1).length}
          </Text>
          <Text style={styles.statLabel}>Administradores</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {usuarios.filter(u => u.estado === 1).length}
          </Text>
          <Text style={styles.statLabel}>Activos</Text>
        </View>
      </View>

      {/* Users List */}
      <View style={styles.usersSection}>
        <Text style={styles.sectionTitle}>LISTA DE USUARIOS</Text>
        
        {usuarios.map((usuario, index) => (
          <View key={usuario._id || index} style={styles.userCard}>
            <View style={styles.userHeader}>
              <View style={styles.userInfo}>
                <View style={styles.avatar}>
                  <FontAwesome5 name="user" size={16} color="#fff" />
                </View>
                <View style={styles.userDetails}>
                  <Text style={styles.userName}>{usuario.usuario}</Text>
                  <Text style={styles.userId}>ID: {usuario._id}</Text>
                </View>
              </View>
              
              <View style={styles.statusBadges}>
                <View style={[styles.badge, { backgroundColor: getRolColor(usuario.rol) }]}>
                  <Text style={styles.badgeText}>{getRolText(usuario.rol)}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: getEstadoColor(usuario.estado) }]}>
                  <Text style={styles.badgeText}>{getEstadoText(usuario.estado)}</Text>
                </View>
              </View>
            </View>

            {/* Actions - SOLO ESTADO Y ELIMINAR */}
            <View style={styles.actionsContainer}>
              <TouchableOpacity 
                style={[styles.actionButton, usuario.estado === 1 ? styles.deactivateButton : styles.activateButton]}
                onPress={() => manejarEstado(usuario.usuario, usuario.estado === 1 ? 2 : 1)}
              >
                <FontAwesome5 
                  name={usuario.estado === 1 ? "pause" : "play"} 
                  size={14} 
                  color="#fff" 
                />
                <Text style={styles.actionButtonText}>
                  {usuario.estado === 1 ? 'Desactivar' : 'Activar'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => eliminarUsuario(usuario.usuario)}
              >
                <MaterialIcons name="delete" size={16} color="#fff" />
                <Text style={styles.actionButtonText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {usuarios.length === 0 && (
          <View style={styles.emptyState}>
            <FontAwesome5 name="users-slash" size={48} color="#666" />
            <Text style={styles.emptyStateText}>No hay usuarios registrados</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default Usuarios;