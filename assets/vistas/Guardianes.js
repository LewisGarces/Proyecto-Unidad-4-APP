import { ScrollView, StyleSheet, TouchableHighlight, Text, View, TextInput, Modal, Alert, Animated, Easing, Dimensions, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useRef } from 'react';
import Nav from './nav.js';
import GuardianesStyles from '../main/Guardianes.js';

const { width, height } = Dimensions.get('window');

// Componente Card modificado para aceptar prop de userRole
const Card = ({ url, alias, nombre, poder, categoria, onEditar, onEliminar, onDescripcion, userRole }) => {
  const [scaleValue] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[GuardianesStyles.card, { transform: [{ scale: scaleValue }] }]}>
      <View style={GuardianesStyles.cardBackground}>
        <View style={GuardianesStyles.starField}>
          <View style={[GuardianesStyles.star, GuardianesStyles.starSmall]}></View>
          <View style={[GuardianesStyles.star, GuardianesStyles.starMedium]}></View>
          <View style={[GuardianesStyles.star, GuardianesStyles.starLarge]}></View>
        </View>
      </View>
      <View style={GuardianesStyles.cardContent}>
        <View style={GuardianesStyles.cardHeader}>
          <View style={GuardianesStyles.shipWings}>
            <View style={GuardianesStyles.wing}></View>
            <View style={GuardianesStyles.wing}></View>
          </View>
          <Text style={GuardianesStyles.aliasText}>{alias}</Text>
          <View style={GuardianesStyles.shipWings}>
            <View style={GuardianesStyles.wing}></View>
            <View style={GuardianesStyles.wing}></View>
          </View>
        </View>

        <View style={GuardianesStyles.imageGalaxyContainer}>
          <View style={GuardianesStyles.imageOrbit}>
            <View style={GuardianesStyles.imageContainer}>
              <Image
                source={{ uri: `https://novenosis.xyz:3011/uploads/${url}` }}
                style={GuardianesStyles.image}
                resizeMode="cover"
              />
              <View style={GuardianesStyles.imageOverlay} />
            </View>
          </View>
        </View>

        <View style={GuardianesStyles.infoConsole}>
          <View style={GuardianesStyles.consoleScreen}>
            <Text style={GuardianesStyles.nombreText}>{nombre}</Text>
            
            <View style={GuardianesStyles.statsGrid}>
              <View style={GuardianesStyles.statItem}>
                <Text style={GuardianesStyles.statLabel}>PODER</Text>
                <View style={GuardianesStyles.statBar}>
                  <View style={[GuardianesStyles.statFill, { width: '80%' }]}></View>
                </View>
                <Text style={GuardianesStyles.statValue} numberOfLines={2}>{poder}</Text>
              </View>
              
              <View style={GuardianesStyles.statItem}>
                <Text style={GuardianesStyles.statLabel}>CLASE</Text>
                <View style={GuardianesStyles.categoryBadge}>
                  <Text style={GuardianesStyles.categoryText}>{categoria}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={GuardianesStyles.controlPanel}>
          <TouchableHighlight
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={() => onDescripcion && onDescripcion(alias)}
            style={[GuardianesStyles.controlButton, GuardianesStyles.btnScan]}
            underlayColor="#0D47A1"
          >
            <View style={GuardianesStyles.controlButtonContent}>
              <Text style={GuardianesStyles.controlIcon}>🔍</Text>
              <Text style={GuardianesStyles.controlText}>DETALLES</Text>
            </View>
          </TouchableHighlight>
          
          {/* Solo mostrar botones de editar y eliminar si el usuario es administrador (rol 1) */}
          {userRole === 1 && (
            <>
              <TouchableHighlight
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={() => onEditar && onEditar(alias)}
                style={[GuardianesStyles.controlButton, GuardianesStyles.btnUpdate]}
                underlayColor="#E65100"
              >
                <View style={GuardianesStyles.controlButtonContent}>
                  <Text style={GuardianesStyles.controlIcon}>✏️</Text>
                  <Text style={GuardianesStyles.controlText}>ACTUALIZAR</Text>
                </View>
              </TouchableHighlight>
              
              <TouchableHighlight
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={() => onEliminar && onEliminar(alias)}
                style={[GuardianesStyles.controlButton, GuardianesStyles.btnDelete]}
                underlayColor="#B71C1C"
              >
                <View style={GuardianesStyles.controlButtonContent}>
                  <Text style={GuardianesStyles.controlIcon}>🗑️</Text>
                  <Text style={GuardianesStyles.controlText}>ELIMINAR</Text>
                </View>
              </TouchableHighlight>
            </>
          )}
        </View>
      </View>
    </Animated.View>
  );
};

const Guardianes = () => {
  const [usuario, setUsuario] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [contenido, setContenido] = useState([]);
  const [visible, setVisible] = useState(false);
  const [visibleEditar, setVisibleEditar] = useState(false);
  const [visibleDescripcion, setVisibleDescripcion] = useState(false);
  const [descripcionData, setDescripcionData] = useState(null);
  const [formulario, setFormulario] = useState({
    url: '',
    alias: '',
    nombre: '',
    poder: '',
    categoria: '',
    nivel_amenaza: '',
    biografia: ''
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  // Función mejorada para obtener el rol del usuario
  const obtenerRolUsuario = async () => {
    try {
      // Primero intentar obtener desde AsyncStorage
      const usuarioStorage = await AsyncStorage.getItem("usuario");
      console.log('Usuario desde AsyncStorage:', usuarioStorage);
      
      if (usuarioStorage) {
        const usuarioData = JSON.parse(usuarioStorage);
        setUsuario(usuarioData);
        
        // Buscar el rol en diferentes posibles ubicaciones
        let rol = usuarioData.rol || usuarioData.role || usuarioData.tipo;
        
        // Si no se encuentra en el objeto usuario, intentar obtener desde la API
        if (!rol) {
          console.log('Rol no encontrado en usuario, consultando API...');
          const userName = await AsyncStorage.getItem('userName');
          if (userName) {
            const userData = await obtenerUsuarioDesdeAPI(userName);
            if (userData) {
              rol = userData.rol;
              console.log('Rol obtenido desde API:', rol);
            }
          }
        }
        
        // Si todavía no hay rol, usar por defecto 2 (Usuario)
        const rolFinal = rol ? parseInt(rol) : 2;
        console.log('Rol final asignado:', rolFinal);
        setUserRole(rolFinal);
        return rolFinal;
      }
      
      // Si no hay usuario en storage, usar rol por defecto
      console.log('No se encontró usuario en AsyncStorage, usando rol por defecto (2)');
      setUserRole(2);
      return 2;
      
    } catch (error) {
      console.error('Error al obtener rol:', error);
      setUserRole(2); // Por defecto usuario
      return 2;
    }
  };

  // Función para obtener usuario desde la API
  const obtenerUsuarioDesdeAPI = async (userName) => {
    try {
      const response = await fetch('https://novenosis.xyz:3011/api_marvel/obtener_usuario/');
      const data = await response.json();
      
      if (Array.isArray(data)) {
        const usuarioEncontrado = data.find(user => user.usuario === userName);
        return usuarioEncontrado;
      }
      return null;
    } catch (error) {
      console.error('Error al obtener usuario desde API:', error);
      return null;
    }
  };

  useEffect(() => {
    obtenerRolUsuario();
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const manejarCambio = (campo, valor) => {
    setFormulario({
      ...formulario,
      [campo]: valor
    });
  };

  const mostrar_guardianes = () => {
    fetch("https://novenosis.xyz:3011/api_marvel/guardianes")
      .then(respuesta => respuesta.json())
      .then(respuesta => {
        setContenido(respuesta);
      }).catch(error => {
        console.log('Error al consumir la api');
      })
  }

  useEffect(() => {
    mostrar_guardianes();
  }, []);

  const mostrar_descripcion = (alias) => {
    console.log('Mostrando descripción para:', alias);
    const personaje = contenido.find(p => p.alias === alias);
    if (personaje) {
      setDescripcionData(personaje);
      setVisibleDescripcion(true);
    } else {
      Alert.alert('Error', 'No se encontró el personaje');
    }
  }

  const agregar_personaje = () => {
    // Verificar permisos
    if (userRole !== 1) {
      Alert.alert('Acceso denegado', 'No tienes permisos para realizar esta acción');
      return;
    }

    if (!formulario.alias || !formulario.nombre || !formulario.url) {
      Alert.alert('Error', 'Alias, nombre y URL son campos obligatorios');
      return;
    }

    if (!usuario || !usuario.token) {
      Alert.alert('Error', 'Usuario no autenticado');
      return;
    }

    fetch('https://novenosis.xyz:3011/api_marvel/archivo/descargar', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Autorizacion': 'Back ' + usuario.token,
      },
      body: JSON.stringify({ alias: formulario.alias, url: formulario.url })
    })
      .then(res => res.json())
      .then(async resultado => {
        if (resultado.estatus !== 'correcto') {
          alert(resultado.msj);
          return;
        }

        const datosAInsertar = {
          ...formulario,
          url: resultado.archivo
        };

        fetch(`https://novenosis.xyz:3011/api_marvel/guardianes/insercion/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Autorizacion': 'Back ' + usuario.token,
          },
          body: JSON.stringify(datosAInsertar),
        })
          .then(res => res.json())
          .then(async datos => {
            Alert.alert('Éxito', datos.msj);
            mostrar_guardianes();
            setFormulario({
              url: '',
              alias: '',
              nombre: '',
              poder: '',
              categoria: '',
              nivel_amenaza: '',
              biografia: ''
            });
            setVisible(false);
          })
          .catch(err => {
            console.log('Error al insertar personaje', err);
            Alert.alert('Error', 'Error al insertar personaje');
          });
      })
      .catch(err => {
        console.log('Error al descargar imagen', err);
        Alert.alert('Error', 'Error al descargar imagen');
      });
  }

  const editar_personaje = () => {
    // Verificar permisos
    if (userRole !== 1) {
      Alert.alert('Acceso denegado', 'No tienes permisos para realizar esta acción');
      return;
    }

    const esImagenLocal = formulario.url && !formulario.url.includes('http');

    const continuarConEdicion = (nuevaURL) => {
      const datosActualizados = {
        ...formulario,
        url: nuevaURL
      };

      fetch(`https://novenosis.xyz:3011/api_marvel/guardianes/actualizar/${formulario.alias}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Autorizacion': 'Back ' + usuario.token,
        },
        body: JSON.stringify(datosActualizados),
      })
        .then(res => res.json())
        .then(async datos => {
          Alert.alert('Éxito', datos.msj);
          setVisibleEditar(false);
          mostrar_guardianes();
        })
        .catch(err => {
          console.log('Error al actualizar personaje', err);
          Alert.alert('Error', 'Error al actualizar personaje');
        });
    };

    if (esImagenLocal) {
      continuarConEdicion(formulario.url);
    } else {
      fetch('https://novenosis.xyz:3011/api_marvel/archivo/descargar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Autorizacion': 'Back ' + usuario.token,
        },
        body: JSON.stringify({ alias: formulario.alias, url: formulario.url })
      })
        .then(res => res.json())
        .then(async resultado => {
          if (resultado.estatus !== 'correcto') {
            alert(resultado.msj);
            return;
          }

          continuarConEdicion(resultado.archivo);
        })
        .catch(err => {
          console.log('Error al descargar imagen', err);
          Alert.alert('Error', 'Error al descargar imagen');
        });
    }
  };

  const eliminar_personaje = (alias) => {
    // Verificar permisos
    if (userRole !== 1) {
      Alert.alert('Acceso denegado', 'No tienes permisos para realizar esta acción');
      return;
    }

    if (!usuario || !usuario.token) {
      Alert.alert('Error', 'Usuario no autenticado');
      return;
    }

    fetch(`https://novenosis.xyz:3011/api_marvel/guardianes/eliminar/${alias}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Autorizacion': 'Back ' + usuario.token,
      }
    })
      .then(res => res.json())
      .then(datos => {
        Alert.alert('Éxito', datos.msj);
        mostrar_guardianes();
      })
      .catch(err => console.log('Error al eliminar personaje', err));
  }

  const confirmar_eliminacion = (alias) => {
    // Verificar permisos
    if (userRole !== 1) {
      Alert.alert('Acceso denegado', 'No tienes permisos para realizar esta acción');
      return;
    }

    Alert.alert(
      "Confirmar eliminación",
      "¿Estás seguro de eliminar este personaje?",
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "Sí, eliminar",
          onPress: () => eliminar_personaje(alias),
          style: "destructive"
        }
      ],
      { cancelable: true }
    );
  }

  const mostrar_datos_editar = (alias) => {
    // Verificar permisos
    if (userRole !== 1) {
      Alert.alert('Acceso denegado', 'No tienes permisos para realizar esta acción');
      return;
    }

    console.log('Editando personaje:', alias);
    fetch(`https://novenosis.xyz:3011/api_marvel/guardianes/${alias}`)
      .then(res => res.json())
      .then(datos => {
        console.log('Datos recibidos:', datos);
        setFormulario({
          url: datos.url,
          alias: datos.alias,
          nombre: datos.nombre,
          poder: datos.poder,
          categoria: datos.categoria,
          nivel_amenaza: datos.nivel_amenaza,
          biografia: datos.biografia
        });
        setVisibleEditar(true);
      })
      .catch(err => {
        console.log('Error al traer personaje individual', err);
        Alert.alert('Error', 'No se pudo cargar los datos del personaje');
      });
  }

  const renderField = (label, value, field, multiline = false) => (
    <View style={GuardianesStyles.fieldContainer}>
      <Text style={GuardianesStyles.fieldLabel}>{label}</Text>
      <TextInput
        style={[GuardianesStyles.input, multiline && GuardianesStyles.multilineInput]}
        placeholder={`Ingresa ${label.toLowerCase()}`}
        placeholderTextColor="rgba(255, 255, 255, 0.5)"
        value={value}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        onChangeText={(texto) => manejarCambio(field, texto)}
        editable={userRole === 1} // Solo editable para administradores
      />
    </View>
  );

  const abrirModalAgregar = () => {
    // Verificar permisos
    if (userRole !== 1) {
      Alert.alert('Acceso denegado', 'No tienes permisos para realizar esta acción');
      return;
    }

    setFormulario({
      url: '',
      alias: '',
      nombre: '',
      poder: '',
      categoria: '',
      nivel_amenaza: '',
      biografia: ''
    });
    setVisible(true);
  };

  const groupedContent = [];
  for (let i = 0; i < contenido.length; i += 2) {
    groupedContent.push(contenido.slice(i, i + 2));
  }

  return (
    <Animated.ScrollView 
      contentContainerStyle={GuardianesStyles.scroll} 
      stickyHeaderIndices={[0]}
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <Nav />
      <View style={GuardianesStyles.header}>
        <View style={GuardianesStyles.headerShip}>
          <View style={GuardianesStyles.shipCockpit}></View>
          <View style={GuardianesStyles.headerContent}>
            <View style={GuardianesStyles.titleContainer}>
              <Text style={GuardianesStyles.heroTitle}>GUARDIANES GALÁCTICOS</Text>
              <Text style={GuardianesStyles.heroSubtitle}>ARCHIVO INTERESTELAR</Text>
              {/* Mostrar el rol actual del usuario con mejor formato */}
              <Text style={GuardianesStyles.roleText}>
                {userRole === 1 ? '🔧 Modo Administrador' : '👁️ Modo Usuario'}
              </Text>
            </View>
            
            {/* Solo mostrar botón agregar si es administrador */}
            {userRole === 1 && (
              <TouchableHighlight
                onPress={abrirModalAgregar}
                style={GuardianesStyles.btnAgregar}
                underlayColor="#1B5E20"
              >
                <View style={GuardianesStyles.btnAgregarContent}>
                  <Text style={GuardianesStyles.btnAgregarIcon}>🛸</Text>
                  <Text style={GuardianesStyles.btnAgregarText}>NUEVO GUARDIÁN</Text>
                </View>
              </TouchableHighlight>
            )}
          </View>
          <View style={GuardianesStyles.shipEngines}>
            <View style={GuardianesStyles.engineGlow}></View>
          </View>
        </View>
        <View style={GuardianesStyles.headerScanner}>
          <View style={GuardianesStyles.scannerBeam}></View>
        </View>
      </View>

      <View style={GuardianesStyles.cardsContainer}>
        {groupedContent.map((pair, index) => (
          <View key={index} style={GuardianesStyles.cardRow}>
            {pair.map((personaje) => (
              <View key={personaje._id} style={GuardianesStyles.cardWrapper}>
                <Card
                  url={personaje.url}
                  alias={personaje.alias}
                  nombre={personaje.nombre}
                  poder={personaje.poder}
                  categoria={personaje.categoria}
                  onEditar={mostrar_datos_editar}
                  onEliminar={confirmar_eliminacion}
                  onDescripcion={mostrar_descripcion}
                  userRole={userRole} // Pasar el rol al componente Card
                />
              </View>
            ))}
            {pair.length === 1 && <View style={GuardianesStyles.cardWrapper} />}
          </View>
        ))}
      </View>

      {/* Modal para agregar - solo visible para administradores */}
      {userRole === 1 && (
        <>
          <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setVisible(false)}
          >
            <View style={GuardianesStyles.modalOverlay}>
              <View style={GuardianesStyles.modalContainer}>
                <View style={GuardianesStyles.modalContent}>
                  <View style={[GuardianesStyles.modalHeader, GuardianesStyles.modalHeaderGreen]}>
                    <Text style={GuardianesStyles.modalIcon}>🛸</Text>
                    <Text style={GuardianesStyles.modalTitle}>REGISTRO DE GUARDIÁN</Text>
                    <TouchableHighlight
                      onPress={() => setVisible(false)}
                      style={GuardianesStyles.closeButton}
                      underlayColor="rgba(27, 94, 32, 0.2)"
                    >
                      <Text style={GuardianesStyles.closeIcon}>⏻</Text>
                    </TouchableHighlight>
                  </View>

                  <ScrollView style={GuardianesStyles.modalScroll} showsVerticalScrollIndicator={false}>
                    <View style={GuardianesStyles.consoleDisplay}>
                      {renderField('URL de la imagen', formulario.url, 'url')}
                      {renderField('Alias', formulario.alias, 'alias')}
                      {renderField('Nombre', formulario.nombre, 'nombre')}
                      {renderField('Poder', formulario.poder, 'poder')}
                      {renderField('Categoría', formulario.categoria, 'categoria')}
                      {renderField('Nivel de amenaza', formulario.nivel_amenaza, 'nivel_amenaza')}
                      {renderField('Biografía', formulario.biografia, 'biografia', true)}
                    </View>

                    <View style={GuardianesStyles.modalActions}>
                      <TouchableHighlight
                        onPress={agregar_personaje}
                        style={[GuardianesStyles.modalActionButton, GuardianesStyles.greenButton]}
                        underlayColor="#1B5E20"
                      >
                        <View style={GuardianesStyles.modalButtonContent}>
                          <Text style={GuardianesStyles.modalButtonIcon}>🚀</Text>
                          <Text style={GuardianesStyles.modalButtonText}>INICIAR REGISTRO</Text>
                        </View>
                      </TouchableHighlight>

                      <TouchableHighlight
                        onPress={() => setVisible(false)}
                        style={[GuardianesStyles.modalActionButton, GuardianesStyles.secondaryButton]}
                        underlayColor="rgba(255, 255, 255, 0.1)"
                      >
                        <View style={GuardianesStyles.modalButtonContent}>
                          <Text style={GuardianesStyles.modalButtonIcon}>⏻</Text>
                          <Text style={GuardianesStyles.modalButtonText}>CANCELAR</Text>
                        </View>
                      </TouchableHighlight>
                    </View>
                  </ScrollView>
                </View>
              </View>
            </View>
          </Modal>

          <Modal
            visible={visibleEditar}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setVisibleEditar(false)}
          >
            <View style={GuardianesStyles.modalOverlay}>
              <View style={GuardianesStyles.modalContainer}>
                <View style={GuardianesStyles.modalContent}>
                  <View style={[GuardianesStyles.modalHeader, GuardianesStyles.modalHeaderYellow]}>
                    <Text style={GuardianesStyles.modalIcon}>✏️</Text>
                    <Text style={GuardianesStyles.modalTitle}>ACTUALIZAR GUARDIÁN</Text>
                    <TouchableHighlight
                      onPress={() => setVisibleEditar(false)}
                      style={GuardianesStyles.closeButton}
                      underlayColor="rgba(230, 81, 0, 0.2)"
                    >
                      <Text style={GuardianesStyles.closeIcon}>⏻</Text>
                    </TouchableHighlight>
                  </View>

                  <ScrollView style={GuardianesStyles.modalScroll} showsVerticalScrollIndicator={false}>
                    <View style={GuardianesStyles.consoleDisplay}>
                      {renderField('URL de la imagen', formulario.url, 'url')}
                      {renderField('Alias', formulario.alias, 'alias')}
                      {renderField('Nombre', formulario.nombre, 'nombre')}
                      {renderField('Poder', formulario.poder, 'poder')}
                      {renderField('Categoría', formulario.categoria, 'categoria')}
                      {renderField('Nivel de amenaza', formulario.nivel_amenaza, 'nivel_amenaza')}
                      {renderField('Biografía', formulario.biografia, 'biografia', true)}
                    </View>

                    <View style={GuardianesStyles.modalActions}>
                      <TouchableHighlight
                        onPress={editar_personaje}
                        style={[GuardianesStyles.modalActionButton, GuardianesStyles.yellowButton]}
                        underlayColor="#E65100"
                      >
                        <View style={GuardianesStyles.modalButtonContent}>
                          <Text style={GuardianesStyles.modalButtonIcon}>💾</Text>
                          <Text style={GuardianesStyles.modalButtonText}>ACTUALIZAR</Text>
                        </View>
                      </TouchableHighlight>

                      <TouchableHighlight
                        onPress={() => setVisibleEditar(false)}
                        style={[GuardianesStyles.modalActionButton, GuardianesStyles.secondaryButton]}
                        underlayColor="rgba(255, 255, 255, 0.1)"
                      >
                        <View style={GuardianesStyles.modalButtonContent}>
                          <Text style={GuardianesStyles.modalButtonIcon}>⏻</Text>
                          <Text style={GuardianesStyles.modalButtonText}>CANCELAR</Text>
                        </View>
                      </TouchableHighlight>
                    </View>
                  </ScrollView>
                </View>
              </View>
            </View>
          </Modal>
        </>
      )}

      {/* Modal para descripción - visible para todos los usuarios */}
      <Modal
        visible={visibleDescripcion}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setVisibleDescripcion(false)}
      >
        <View style={GuardianesStyles.modalOverlay}>
          <View style={GuardianesStyles.descripcionModalContainer}>
            <View style={GuardianesStyles.descripcionModalContent}>
              <View style={[GuardianesStyles.descripcionModalHeader, GuardianesStyles.modalHeaderBlue]}>
                <Text style={GuardianesStyles.descripcionModalIcon}>🌌</Text>
                <Text style={GuardianesStyles.descripcionModalTitle}>ANÁLISIS DETALLADO</Text>
                <TouchableHighlight
                  onPress={() => setVisibleDescripcion(false)}
                  style={GuardianesStyles.closeButton}
                  underlayColor="rgba(13, 71, 161, 0.2)"
                >
                  <Text style={GuardianesStyles.closeIcon}>⏻</Text>
                </TouchableHighlight>
              </View>

              <ScrollView style={GuardianesStyles.descripcionModalScroll} showsVerticalScrollIndicator={false}>
                {descripcionData ? (
                  <View style={GuardianesStyles.descripcionGalaxy}>
                    <View style={GuardianesStyles.heroProfile}>
                      <View style={GuardianesStyles.heroImageContainer}>
                        <Image
                          source={{ uri: `https://novenosis.xyz:3011/uploads/${descripcionData.url}` }}
                          style={GuardianesStyles.heroImage}
                          resizeMode="cover"
                        />
                        <View style={GuardianesStyles.imageGalacticFrame}></View>
                      </View>
                      <View style={GuardianesStyles.heroIdentity}>
                        <Text style={GuardianesStyles.heroAlias}>{descripcionData.alias}</Text>
                        <Text style={GuardianesStyles.heroRealName}>{descripcionData.nombre}</Text>
                        <View style={GuardianesStyles.heroStatus}>
                          <View style={GuardianesStyles.statusBadge}>
                            <Text style={GuardianesStyles.statusText}>{descripcionData.categoria}</Text>
                          </View>
                          {descripcionData.nivel_amenaza && (
                            <View style={[GuardianesStyles.statusBadge, GuardianesStyles.threatBadge]}>
                              <Text style={GuardianesStyles.statusText}>AMENAZA: {descripcionData.nivel_amenaza}</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                    <View style={GuardianesStyles.infoCards}>
                      <View style={GuardianesStyles.infoCard}>
                        <View style={GuardianesStyles.cardHeader}>
                          <Text style={GuardianesStyles.cardIcon}>⚡</Text>
                          <Text style={GuardianesStyles.cardTitle}>PODERES PRINCIPALES</Text>
                        </View>
                        <View style={GuardianesStyles.cardContent}>
                          <Text style={GuardianesStyles.powerText}>{descripcionData.poder}</Text>
                        </View>
                      </View>
                      <View style={GuardianesStyles.infoCard}>
                        <View style={GuardianesStyles.cardHeader}>
                          <Text style={GuardianesStyles.cardIcon}>📖</Text>
                          <Text style={GuardianesStyles.cardTitle}>REGISTRO BIOGRÁFICO</Text>
                        </View>
                        <View style={GuardianesStyles.cardContent}>
                          <Text style={GuardianesStyles.biographyText}>{descripcionData.biografia}</Text>
                        </View>
                      </View>
                      <View style={GuardianesStyles.infoCard}>
                        <View style={GuardianesStyles.cardHeader}>
                          <Text style={GuardianesStyles.cardIcon}>🔬</Text>
                          <Text style={GuardianesStyles.cardTitle}>ESPECIFICACIONES</Text>
                        </View>
                        <View style={GuardianesStyles.specsGrid}>
                          <View style={GuardianesStyles.specItem}>
                            <Text style={GuardianesStyles.specLabel}>IDENTIFICADOR</Text>
                            <Text style={GuardianesStyles.specValue}>{descripcionData.alias}</Text>
                          </View>
                          <View style={GuardianesStyles.specItem}>
                            <Text style={GuardianesStyles.specLabel}>CLASIFICACIÓN</Text>
                            <Text style={GuardianesStyles.specValue}>{descripcionData.categoria}</Text>
                          </View>
                          {descripcionData.nivel_amenaza && (
                            <View style={GuardianesStyles.specItem}>
                              <Text style={GuardianesStyles.specLabel}>NIVEL DE AMENAZA</Text>
                              <Text style={[GuardianesStyles.specValue, GuardianesStyles.threatValue]}>{descripcionData.nivel_amenaza.toUpperCase()}</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                  </View>
                ) : (
                  <View style={GuardianesStyles.loadingContainer}>
                    <Text style={GuardianesStyles.loadingIcon}>🛰️</Text>
                    <Text style={GuardianesStyles.loadingText}>ESCANEANDO DATOS...</Text>
                  </View>
                )}

                <TouchableHighlight
                  onPress={() => setVisibleDescripcion(false)}
                  style={[GuardianesStyles.modalActionButton, GuardianesStyles.blueButton]}
                  underlayColor="#0D47A1"
                >
                  <View style={GuardianesStyles.modalButtonContent}>
                    <Text style={GuardianesStyles.modalButtonIcon}>🔙</Text>
                    <Text style={GuardianesStyles.modalButtonText}>VOLVER AL ARCHIVO</Text>
                  </View>
                </TouchableHighlight>
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>

    </Animated.ScrollView>
  );
}

export default Guardianes;