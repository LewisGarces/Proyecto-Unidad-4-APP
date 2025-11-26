import { StyleSheet, View, TouchableOpacity, Text, Animated,Easing,Dimensions,StatusBar,Platform,Alert
} from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { MaterialIcons, FontAwesome5, Ionicons } from "@expo/vector-icons";
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NavStyles from '../main/nav.js';

const { width, height } = Dimensions.get('window');

const Nav = ({}) => {
  const navigation = useNavigation();
  const [mostarNav, setMostrarNav] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showUserInfo, setShowUserInfo] = useState(false);

  // Función para obtener el usuario logueado por nombre
  const obtenerUsuarioLogueado = async () => {
    try {
      console.log('Obteniendo usuario logueado...');
      
      // Primero obtener el nombre del usuario logueado desde AsyncStorage
      const nombreUsuarioLogueado = await AsyncStorage.getItem('userName');
      console.log('Nombre de usuario logueado:', nombreUsuarioLogueado);
      
      if (!nombreUsuarioLogueado) {
        console.log('No se encontró nombre de usuario en almacenamiento');
        return;
      }

      // Buscar en la lista de todos los usuarios
      const response = await fetch('https://novenosis.xyz:3011/api_marvel/obtener_usuario/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });
      
      const data = await response.json();
      console.log('Todos los usuarios:', data);
      
      if (Array.isArray(data) && data.length > 0) {
        // Buscar el usuario por nombre exacto
        const usuarioEncontrado = data.find(usuario => 
          usuario.usuario === nombreUsuarioLogueado
        );
        
        if (usuarioEncontrado) {
          console.log('Usuario encontrado:', usuarioEncontrado);
          setUserData(usuarioEncontrado);
        } else {
          console.log('Usuario no encontrado en la lista');
          // Si no se encuentra, intentar con la ruta individual
          obtenerUsuarioIndividual(nombreUsuarioLogueado);
        }
      } else {
        console.log('No se pudieron obtener los usuarios');
      }
    } catch (error) {
      console.error('Error al obtener usuario:', error);
    }
  };

  // Función para obtener usuario individual por nombre
  const obtenerUsuarioIndividual = async (nombreUsuario) => {
    try {
      console.log('Buscando usuario individual:', nombreUsuario);
      
      const response = await fetch(`https://novenosis.xyz:3011/api_marvel/usuario/${nombreUsuario}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      console.log('Respuesta usuario individual:', data);
      
      if (data.success && data.usuario) {
        setUserData(data.usuario);
      } else {
        console.log('No se pudo obtener el usuario individual');
        setUserData({ 
          usuario: nombreUsuario, 
          rol: 2, // Por defecto usuario
          estado: 1,
          cuenta: 1
        });
      }
    } catch (error) {
      console.error('Error al obtener usuario individual:', error);
    }
  };

  // Función para mostrar/ocultar información del usuario
  const toggleUserInfo = () => {
    setShowUserInfo(!showUserInfo);
  };

  // Definir menuItems - AGREGADO ADMIN USUARIOS
  const menuItems = [
    { 
      label: 'Inicio', 
      icon: 'home', 
      color: '#ff6b35',
      bgColor: 'rgba(255, 107, 53, 0.15)',
      borderColor: '#ff6b35'
    },
    { 
      label: 'Vengadores', 
      icon: 'shield-alt', 
      color: '#e62429',
      bgColor: 'rgba(230, 36, 41, 0.15)',
      borderColor: '#e62429'
    },
    { 
      label: 'Guardianes', 
      icon: 'music', 
      color: '#26c6da',
      bgColor: 'rgba(38, 198, 218, 0.15)',
      borderColor: '#26c6da'
    },
    { 
      label: 'X-Men', 
      icon: 'bolt', 
      color: '#7b1fa2',
      bgColor: 'rgba(123, 31, 162, 0.15)',
      borderColor: '#7b1fa2'
    },
    { 
      label: 'Admin Usuarios', 
      icon: 'users-cog', 
      color: '#ff4081',
      bgColor: 'rgba(255, 64, 129, 0.15)',
      borderColor: '#ff4081'
    },
    { 
      label: 'Cerrar sesión', 
      icon: 'sign-out-alt', 
      color: '#757575',
      bgColor: 'rgba(117, 117, 117, 0.15)',
      borderColor: '#757575'
    },
  ];

  // Animaciones
  const slideAnim = useRef(new Animated.Value(-width * 0.8)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const bgAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const closeBtnAnim = useRef(new Animated.Value(0)).current;
  
  // Inicializar animaciones para todos los items
  const itemAnims = useRef(menuItems.map(() => new Animated.Value(0))).current;

  const rotateValue = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg']
  });

  const closeBtnScale = closeBtnAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1]
  });

  // Funciones de navegación - AGREGADA REDIRIGIR USUARIOS
  const navigateWithAnimation = (navigateFunction, itemIndex) => {
    Animated.sequence([
      Animated.timing(itemAnims[itemIndex], {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -width * 0.8,
          duration: 300,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        })
      ])
    ]).start(() => {
      setMostrarNav(false);
      setTimeout(() => {
        navigateFunction();
      }, 150);
    });
  };

  const closeNav = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -width * 0.8,
        duration: 300,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(closeBtnAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      })
    ]).start(() => {
      setMostrarNav(false);
    });
  };

  const redirigir_inicio = () => navigateWithAnimation(() => navigation.navigate('Home'), 0);
  const redirigir_vengadores = () => navigateWithAnimation(() => navigation.navigate('Vengadores'), 1);
  const redirigir_guardianes = () => navigateWithAnimation(() => navigation.navigate('Guardianes'), 2);
  const redirigir_xmen = () => navigateWithAnimation(() => navigation.navigate('Xmen'), 3);
  const redirigir_usuarios = () => navigateWithAnimation(() => navigation.navigate('Usuarios'), 4);

  const logoutConfirm = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Sí, Cerrar Sesión',
          style: 'destructive',
          onPress: () => logout()
        }
      ]
    );
  };

  const logout = async () => {
    // Limpiar almacenamiento local
    await AsyncStorage.removeItem('userName');
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('usuario');
    
    navigateWithAnimation(() => {
      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }],
      });
    }, 5);
  };

  // Función para verificar si el usuario puede acceder a Admin Usuarios
  const puedeAccederAdminUsuarios = () => {
    return userData && userData.rol === 1;
  };

  // Filtrar menu items basado en permisos
  const getFilteredMenuItems = () => {
    return menuItems.filter((item, index) => {
      // Si es el item de Admin Usuarios y el usuario no tiene permisos, ocultarlo
      if (index === 4 && !puedeAccederAdminUsuarios()) {
        return false;
      }
      return true;
    });
  };

  // Asignar acciones a los items del menú - ACTUALIZADO CON ADMIN USUARIOS
  const getMenuItemsWithActions = () => {
    const filteredItems = getFilteredMenuItems();
    
    return filteredItems.map((item, filteredIndex) => {
      // Mapear el índice filtrado al índice original
      const originalIndex = menuItems.findIndex(originalItem => 
        originalItem.label === item.label
      );

      let action;
      switch(originalIndex) {
        case 0: action = redirigir_inicio; break;
        case 1: action = redirigir_vengadores; break;
        case 2: action = redirigir_guardianes; break;
        case 3: action = redirigir_xmen; break;
        case 4: action = redirigir_usuarios; break;
        case 5: action = logoutConfirm; break;
        default: action = redirigir_inicio;
      }
      
      return { 
        ...item, 
        action,
        originalIndex // Guardar el índice original para las animaciones
      };
    });
  };

  useEffect(() => {
    if (mostarNav) {
      StatusBar.setBarStyle('light-content');
      if (Platform.OS === 'android') {
        StatusBar.setBackgroundColor('rgba(0,0,0,0.8)');
      }
      
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 450,
          easing: Easing.bezier(0.25, 0.46, 0.45, 0.94),
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(bgAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.back(1.5)),
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(closeBtnAnim, {
          toValue: 1,
          duration: 500,
          delay: 300,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        })
      ]).start();

      setTimeout(() => {
        const filteredItems = getFilteredMenuItems();
        filteredItems.forEach((_, filteredIndex) => {
          // Usar el índice filtrado directamente para las animaciones
          Animated.timing(itemAnims[filteredIndex], {
            toValue: 1,
            duration: 300,
            delay: filteredIndex * 80,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }).start();
        });
      }, 200);
    } else {
      StatusBar.setBarStyle('dark-content');
      if (Platform.OS === 'android') {
        StatusBar.setBackgroundColor('transparent');
      }
      
      // Resetear todas las animaciones
      menuItems.forEach((_, index) => {
        if (itemAnims[index]) {
          itemAnims[index].setValue(0);
        }
      });
      
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -width * 0.8,
          duration: 350,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(bgAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.9,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(closeBtnAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [mostarNav]);

  // Efecto para obtener usuario al montar el componente
  useEffect(() => {
    obtenerUsuarioLogueado();
  }, []);

  const toggleNav = () => {
    setMostrarNav(!mostarNav);
  };

  // Función para obtener el texto del rol
  const getRolText = (rol) => {
    switch(rol) {
      case 1: return 'Administrador';
      case 2: return 'Usuario';
      default: return 'Sin rol';
    }
  };

  // Función para obtener el texto del estado
  const getEstadoText = (estado) => {
    switch(estado) {
      case 1: return 'Activo';
      case 2: return 'Inactivo';
      default: return 'Sin estado';
    }
  };

  // Función para obtener el texto de la cuenta
  const getCuentaText = (cuenta) => {
    switch(cuenta) {
      case 1: return 'Activa';
      case 2: return 'Inactiva';
      default: return 'Sin estado';
    }
  };

  // Función para obtener el color del estado
  const getEstadoColor = (estado) => {
    switch(estado) {
      case 1: return '#4CAF50'; // Verde para Activo
      case 2: return '#F44336'; // Rojo para Inactivo
      default: return '#757575'; // Gris para desconocido
    }
  };

  // Función para obtener el color del rol
  const getRolColor = (rol) => {
    switch(rol) {
      case 1: return '#e62429'; // Rojo para Administrador
      case 2: return '#1E90FF'; // Azul para Usuario
      default: return '#757575'; // Gris para desconocido
    }
  };

  // Función para obtener el color de la cuenta
  const getCuentaColor = (cuenta) => {
    switch(cuenta) {
      case 1: return '#4CAF50'; // Verde para Activa
      case 2: return '#F44336'; // Rojo para Inactiva
      default: return '#757575'; // Gris para desconocido
    }
  };

  // Obtener items del menú filtrados
  const menuItemsWithActions = getMenuItemsWithActions();

  return (
    <View style={NavStyles.container}>
      {/* Header principal */}
      <View style={NavStyles.header}>
        <TouchableOpacity 
          style={NavStyles.menuButton} 
          onPress={toggleNav} 
          activeOpacity={0.8}
        >
          <Animated.View style={{ transform: [{ rotate: rotateValue }] }}>
            <MaterialIcons 
              name={mostarNav ? "close" : "menu"} 
              size={28} 
              color="#ffffff" 
            />
          </Animated.View>
        </TouchableOpacity>

        <View style={NavStyles.headerTitle}>
          <View style={NavStyles.logoContainer}>
            <FontAwesome5 name="meteor" size={22} color="#e62429" />
            <Ionicons name="flash" size={16} color="#ffd700" style={NavStyles.flashIcon} />
          </View>
          <Text style={NavStyles.headerText}>MARVEL HUB</Text>
        </View>

        <View style={NavStyles.headerRight}>
          {/* Solo el icono de usuario - clickeable */}
          <TouchableOpacity 
            style={NavStyles.userIconButton}
            onPress={toggleUserInfo}
            activeOpacity={0.7}
          >
            <View style={NavStyles.userIconContainer}>
              <FontAwesome5 name="user" size={20} color="#fff" />
              {/* Indicador de rol para admin */}
              {userData && userData.rol === 1 && (
                <View style={NavStyles.adminBadge}>
                  <Text style={NavStyles.adminBadgeText}>A</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* Modal de información del usuario - DENTRO del header */}
        {showUserInfo && (
          <View style={NavStyles.userInfoModal}>
            <View style={NavStyles.userInfoContent}>
              <View style={NavStyles.userInfoHeader}>
                <Text style={NavStyles.userInfoTitle}>Información del Usuario</Text>
                <TouchableOpacity onPress={toggleUserInfo}>
                  <MaterialIcons name="close" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
              
              <View style={NavStyles.userInfoBody}>
                <View style={NavStyles.infoRow}>
                  <Text style={NavStyles.infoLabel}>Usuario:</Text>
                  <Text style={NavStyles.infoValue}>
                    {userData ? userData.usuario : 'Cargando...'}
                  </Text>
                </View>
                
                <View style={NavStyles.infoRow}>
                  <Text style={NavStyles.infoLabel}>ID:</Text>
                  <Text style={NavStyles.infoValue}>
                    {userData ? userData._id : 'Cargando...'}
                  </Text>
                </View>
                
                <View style={NavStyles.infoRow}>
                  <Text style={NavStyles.infoLabel}>Rol:</Text>
                  <View style={[
                    NavStyles.roleBadgeModal, 
                    { backgroundColor: userData ? getRolColor(userData.rol) : '#757575' }
                  ]}>
                    <Text style={NavStyles.roleTextModal}>
                      {userData ? getRolText(userData.rol) : 'Cargando...'}
                    </Text>
                  </View>
                </View>
                
                <View style={NavStyles.infoRow}>
                  <Text style={NavStyles.infoLabel}>Estado:</Text>
                  <View style={[
                    NavStyles.statusBadgeModal, 
                    { backgroundColor: userData ? getEstadoColor(userData.estado) : '#757575' }
                  ]}>
                    <Text style={NavStyles.statusTextModal}>
                      {userData ? getEstadoText(userData.estado) : 'Cargando...'}
                    </Text>
                  </View>
                </View>

                <View style={NavStyles.infoRow}>
                  <Text style={NavStyles.infoLabel}>Cuenta:</Text>
                  <View style={[
                    NavStyles.statusBadgeModal, 
                    { backgroundColor: userData ? getCuentaColor(userData.cuenta) : '#757575' }
                  ]}>
                    <Text style={NavStyles.statusTextModal}>
                      {userData ? getCuentaText(userData.cuenta) : 'Cargando...'}
                    </Text>
                  </View>
                </View>

                {/* Información adicional para administradores */}
                {userData && userData.rol === 1 && (
                  <View style={NavStyles.adminInfo}>
                    <View style={NavStyles.adminTag}>
                      <FontAwesome5 name="crown" size={12} color="#ffd700" />
                      <Text style={NavStyles.adminText}>Acceso de Administrador</Text>
                    </View>
                    <Text style={NavStyles.adminDescription}>
                      Tienes acceso completo al sistema, incluyendo la administración de usuarios.
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Overlay de fondo para el menú lateral */}
      {mostarNav && (
        <Animated.View 
          style={[
            NavStyles.overlay,
            {
              opacity: bgAnim
            }
          ]}
        >
          <TouchableOpacity 
            style={NavStyles.overlayTouchable}
            onPress={closeNav}
            activeOpacity={1}
          />
        </Animated.View>
      )}

      {/* Menú lateral */}
      <Animated.View 
        style={[
          NavStyles.menuContainer,
          {
            transform: [
              { translateX: slideAnim },
              { scale: scaleAnim }
            ],
            opacity: fadeAnim
          }
        ]}
      >
        <View style={NavStyles.menuContent}>
          {/* Header del menú */}
          <View style={NavStyles.menuHeader}>
            <View style={[NavStyles.userInfoContainer, { backgroundColor: '#e62429' }]}>
              <View style={NavStyles.userInfo}>
                <View style={NavStyles.avatar}>
                  <View style={NavStyles.avatarInner}>
                    <FontAwesome5 name="user-astronaut" size={20} color="#000" />
                    {/* Badge de admin en el avatar */}
                    {userData && userData.rol === 1 && (
                      <View style={NavStyles.avatarAdminBadge}>
                        <FontAwesome5 name="crown" size={8} color="#000" />
                      </View>
                    )}
                  </View>
                </View>
                <View style={NavStyles.userTextContainer}>
                  <Text style={NavStyles.userName}>
                    {userData ? `Bienvenido, ${userData.usuario}` : 'Bienvenido'}
                  </Text>
                  <Text style={NavStyles.userId}>
                    ID: {userData ? userData._id : 'Cargando...'}
                  </Text>
                  
                  {/* Información de rol y estado */}
                  <View style={NavStyles.userStats}>
                    <View style={NavStyles.statItem}>
                      <Text style={NavStyles.statLabel}>Rol:</Text>
                      <View style={[
                        NavStyles.roleIndicator,
                        { backgroundColor: userData ? getRolColor(userData.rol) : '#757575' }
                      ]}>
                        <Text style={NavStyles.statValue}>
                          {userData ? getRolText(userData.rol) : 'Cargando...'}
                        </Text>
                      </View>
                    </View>
                    <View style={NavStyles.statItem}>
                      <Text style={NavStyles.statLabel}>Estado:</Text>
                      <View style={[
                        NavStyles.statusIndicator,
                        { backgroundColor: userData ? getEstadoColor(userData.estado) : '#757575' }
                      ]}>
                        <Text style={NavStyles.statValue}>
                          {userData ? getEstadoText(userData.estado) : 'Cargando...'}
                        </Text>
                      </View>
                    </View>
                    <View style={NavStyles.statItem}>
                      <Text style={NavStyles.statLabel}>Cuenta:</Text>
                      <View style={[
                        NavStyles.statusIndicator,
                        { backgroundColor: userData ? getCuentaColor(userData.cuenta) : '#757575' }
                      ]}>
                        <Text style={NavStyles.statValue}>
                          {userData ? getCuentaText(userData.cuenta) : 'Cargando...'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Mensaje especial para administradores */}
                  {userData && userData.rol === 1 && (
                    <View style={NavStyles.adminNotice}>
                      <FontAwesome5 name="shield-alt" size={10} color="#ffd700" />
                      <Text style={NavStyles.adminNoticeText}>
                        Modo Administrador Activado
                      </Text>
                    </View>
                  )}
                </View>
              </View>
              
              {/* Botón de cerrar */}
              <Animated.View 
                style={[
                  NavStyles.closeButton,
                  {
                    transform: [{ scale: closeBtnScale }]
                  }
                ]}
              >
                <TouchableOpacity 
                  onPress={closeNav}
                  style={NavStyles.closeButtonInner}
                  activeOpacity={0.8}
                >
                  <MaterialIcons name="close" size={22} color="#ffffff" />
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>

          <View style={NavStyles.divider} />

          {/* Items del menú */}
          <View style={NavStyles.menuItemsContainer}>
            {menuItemsWithActions.map((item, filteredIndex) => (
              <Animated.View
                key={item.label}
                style={{
                  transform: [{
                    translateX: itemAnims[filteredIndex].interpolate({
                      inputRange: [0, 1],
                      outputRange: [-50, 0]
                    })
                  }],
                  opacity: itemAnims[filteredIndex]
                }}
              >
                <TouchableOpacity
                  style={[
                    NavStyles.menuItem, 
                    { 
                      backgroundColor: item.bgColor,
                      borderLeftColor: item.borderColor
                    }
                  ]}
                  onPress={() => item.action()}
                  activeOpacity={0.9}
                >
                  <View style={[NavStyles.iconContainer, { backgroundColor: item.color }]}>
                    <FontAwesome5 name={item.icon} size={14} color="#fff" />
                  </View>
                  
                  <Text style={NavStyles.menuItemText}>{item.label}</Text>
                  
                  <View style={NavStyles.arrowContainer}>
                    <MaterialIcons name="chevron-right" size={18} color="#666" />
                  </View>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>

          {/* Footer del menú */}
          <View style={NavStyles.menuFooter}>
            <View style={NavStyles.footerContent}>
              <FontAwesome5 name="shield-alt" size={12} color="#e62429" />
              <Text style={NavStyles.footerText}>Marvel Universe v2.0</Text>
              <FontAwesome5 name="bolt" size={12} color="#ffd700" />
            </View>
            {userData && userData.rol === 1 && (
              <Text style={NavStyles.adminFooterText}>Modo Administrador</Text>
            )}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

export default Nav;