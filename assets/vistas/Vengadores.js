import { ScrollView, StyleSheet, TouchableHighlight, Text, View, TextInput, Modal, Alert, Animated, Easing, Dimensions, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useRef } from 'react';
import Nav from './nav.js';
import VengadoresStyles from '../main/Vengadores.js';

const { width, height } = Dimensions.get('window');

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
    <Animated.View style={[VengadoresStyles.card, { transform: [{ scale: scaleValue }] }]}>
      <View style={VengadoresStyles.imageContainer}>
        <Image
          source={{ uri: `https://novenosis.xyz:3011/uploads/${url}` }}
          style={VengadoresStyles.image}
          resizeMode="cover"
        />
        <View style={VengadoresStyles.imageOverlay} />
        <View style={VengadoresStyles.aliasBadge}>
          <Text style={VengadoresStyles.aliasText}>{alias}</Text>
        </View>
      </View>

      <View style={VengadoresStyles.infoContainer}>
        <Text style={VengadoresStyles.nombreText}>{nombre}</Text>
        
        <View style={VengadoresStyles.infoRow}>
          <View style={VengadoresStyles.infoItem}>
            <Text style={VengadoresStyles.infoLabel}>PODER</Text>
            <Text style={VengadoresStyles.infoValue} numberOfLines={1}>{poder}</Text>
          </View>
          <View style={VengadoresStyles.infoItem}>
            <Text style={VengadoresStyles.infoLabel}>CATEGORÍA</Text>
            <Text style={VengadoresStyles.infoValue}>{categoria}</Text>
          </View>
        </View>
      </View>

      <View style={VengadoresStyles.buttonsContainer}>
        <TouchableHighlight
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => onDescripcion(alias)}
          style={[VengadoresStyles.actionButton, VengadoresStyles.btnDescripcion]}
          underlayColor="#0D47A1"
        >
          <View style={VengadoresStyles.buttonContent}>
            <Text style={VengadoresStyles.buttonIcon}>📋</Text>
            <Text style={VengadoresStyles.buttonText}>DETALLES</Text>
          </View>
        </TouchableHighlight>
        
        {userRole === 1 && (
          <>
            <TouchableHighlight
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              onPress={() => onEditar(alias)}
              style={[VengadoresStyles.actionButton, VengadoresStyles.btnActualizar]}
              underlayColor="#E65100"
            >
              <View style={VengadoresStyles.buttonContent}>
                <Text style={VengadoresStyles.buttonIcon}>✏️</Text>
                <Text style={VengadoresStyles.buttonText}>ACTUALIZAR</Text>
              </View>
            </TouchableHighlight>
            
            <TouchableHighlight
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              onPress={() => onEliminar(alias)}
              style={[VengadoresStyles.actionButton, VengadoresStyles.btnEliminar]}
              underlayColor="#B71C1C"
            >
              <View style={VengadoresStyles.buttonContent}>
                <Text style={VengadoresStyles.buttonIcon}>🗑️</Text>
                <Text style={VengadoresStyles.buttonText}>ELIMINAR</Text>
              </View>
            </TouchableHighlight>
          </>
        )}
      </View>
    </Animated.View>
  );
};

const Vengadores = () => {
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

  const mostrar_vengadores = () => {
    fetch("https://novenosis.xyz:3011/api_marvel/vengadores")
      .then(respuesta => respuesta.json())
      .then(respuesta => {
        setContenido(respuesta);
      }).catch(error => {
        console.log('Error al consumir la api');
      })
  }

  useEffect(() => {
    mostrar_vengadores();
  }, []);

  const mostrar_descripcion = (alias) => {
    const personaje = contenido.find(p => p.alias === alias);
    if (personaje) {
      setDescripcionData(personaje);
      setVisibleDescripcion(true);
    }
  }

  const agregar_personaje = () => {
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

        fetch(`https://novenosis.xyz:3011/api_marvel/vengadores/insercion/`, {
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
            mostrar_vengadores();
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

      fetch(`https://novenosis.xyz:3011/api_marvel/vengadores/actualizar/${formulario.alias}`, {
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
          mostrar_vengadores();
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
    if (userRole !== 1) {
      Alert.alert('Acceso denegado', 'No tienes permisos para realizar esta acción');
      return;
    }

    if (!usuario || !usuario.token) {
      Alert.alert('Error', 'Usuario no autenticado');
      return;
    }

    fetch(`https://novenosis.xyz:3011/api_marvel/vengadores/eliminar/${alias}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Autorizacion': 'Back ' + usuario.token,
      }
    })
      .then(res => res.json())
      .then(datos => {
        Alert.alert('Éxito', datos.msj);
        mostrar_vengadores();
      })
      .catch(err => console.log('Error al eliminar personaje', err));
  }

  const confirmar_eliminacion = (alias) => {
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
    if (userRole !== 1) {
      Alert.alert('Acceso denegado', 'No tienes permisos para realizar esta acción');
      return;
    }

    fetch(`https://novenosis.xyz:3011/api_marvel/vengadores/${alias}`)
      .then(res => res.json())
      .then(datos => {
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
      .catch(err => console.log('Error al traer personaje individual', err));
  }

  const renderField = (label, value, field, multiline = false) => (
    <View style={VengadoresStyles.fieldContainer}>
      <Text style={VengadoresStyles.fieldLabel}>{label}</Text>
      <TextInput
        style={[VengadoresStyles.input, multiline && VengadoresStyles.multilineInput]}
        placeholder={`Ingresa ${label.toLowerCase()}`}
        placeholderTextColor="rgba(255, 255, 255, 0.5)"
        value={value}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        onChangeText={(texto) => manejarCambio(field, texto)}
        editable={userRole === 1}
      />
    </View>
  );

  const abrirModalAgregar = () => {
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
      contentContainerStyle={VengadoresStyles.scroll} 
      stickyHeaderIndices={[0]}
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <Nav />

      <View style={VengadoresStyles.header}>
        <View style={VengadoresStyles.headerContent}>
          <View style={VengadoresStyles.titleContainer}>
            <Text style={VengadoresStyles.heroTitle}>THE AVENGERS</Text>
            <Text style={VengadoresStyles.heroSubtitle}>MARVEL UNIVERSE</Text>
            <Text style={VengadoresStyles.roleText}>
              {userRole === 1 ? '🔧 Modo Administrador' : '👁️ Modo Usuario'}
            </Text>
          </View>
          
          {userRole === 1 && (
            <TouchableHighlight
              onPress={abrirModalAgregar}
              style={VengadoresStyles.btnAgregar}
              underlayColor="#1B5E20"
            >
              <View style={VengadoresStyles.btnAgregarContent}>
                <Text style={VengadoresStyles.btnAgregarIcon}>🦸‍♂️</Text>
                <Text style={VengadoresStyles.btnAgregarText}>AGREGAR HÉROE</Text>
              </View>
            </TouchableHighlight>
          )}
        </View>
        <View style={VengadoresStyles.headerDivider}></View>
      </View>

      <View style={VengadoresStyles.cardsContainer}>
        {groupedContent.map((pair, index) => (
          <View key={index} style={VengadoresStyles.cardRow}>
            {pair.map((personaje) => (
              <View key={personaje._id} style={VengadoresStyles.cardWrapper}>
                <Card
                  url={personaje.url}
                  alias={personaje.alias}
                  nombre={personaje.nombre}
                  poder={personaje.poder}
                  categoria={personaje.categoria}
                  onEditar={mostrar_datos_editar}
                  onEliminar={confirmar_eliminacion}
                  onDescripcion={mostrar_descripcion}
                  userRole={userRole}
                />
              </View>
            ))}
            {pair.length === 1 && <View style={VengadoresStyles.cardWrapper} />}
          </View>
        ))}
      </View>

      {userRole === 1 && (
        <>
          <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setVisible(false)}
          >
            <View style={VengadoresStyles.modalOverlay}>
              <View style={VengadoresStyles.modalContainer}>
                <View style={VengadoresStyles.modalContent}>
                  <View style={[VengadoresStyles.modalHeader, VengadoresStyles.modalHeaderGreen]}>
                    <Text style={VengadoresStyles.modalIcon}>🦸‍♂️</Text>
                    <Text style={VengadoresStyles.modalTitle}>NUEVO VENGADOR</Text>
                    <TouchableHighlight
                      onPress={() => setVisible(false)}
                      style={VengadoresStyles.closeButton}
                      underlayColor="rgba(27, 94, 32, 0.2)"
                    >
                      <Text style={VengadoresStyles.closeIcon}>❌</Text>
                    </TouchableHighlight>
                  </View>

                  <ScrollView style={VengadoresStyles.modalScroll} showsVerticalScrollIndicator={false}>
                    {renderField('URL de la imagen', formulario.url, 'url')}
                    {renderField('Alias', formulario.alias, 'alias')}
                    {renderField('Nombre', formulario.nombre, 'nombre')}
                    {renderField('Poder', formulario.poder, 'poder')}
                    {renderField('Categoría', formulario.categoria, 'categoria')}
                    {renderField('Nivel de amenaza', formulario.nivel_amenaza, 'nivel_amenaza')}
                    {renderField('Biografía', formulario.biografia, 'biografia', true)}

                    <View style={VengadoresStyles.modalActions}>
                      <TouchableHighlight
                        onPress={agregar_personaje}
                        style={[VengadoresStyles.modalActionButton, VengadoresStyles.greenButton]}
                        underlayColor="#1B5E20"
                      >
                        <View style={VengadoresStyles.modalButtonContent}>
                          <Text style={VengadoresStyles.modalButtonIcon}>✅</Text>
                          <Text style={VengadoresStyles.modalButtonText}>CREAR HÉROE</Text>
                        </View>
                      </TouchableHighlight>

                      <TouchableHighlight
                        onPress={() => setVisible(false)}
                        style={[VengadoresStyles.modalActionButton, VengadoresStyles.secondaryButton]}
                        underlayColor="rgba(255, 255, 255, 0.1)"
                      >
                        <View style={VengadoresStyles.modalButtonContent}>
                          <Text style={VengadoresStyles.modalButtonIcon}>❌</Text>
                          <Text style={VengadoresStyles.modalButtonText}>CANCELAR</Text>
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
            <View style={VengadoresStyles.modalOverlay}>
              <View style={VengadoresStyles.modalContainer}>
                <View style={VengadoresStyles.modalContent}>
                  <View style={[VengadoresStyles.modalHeader, VengadoresStyles.modalHeaderYellow]}>
                    <Text style={VengadoresStyles.modalIcon}>✏️</Text>
                    <Text style={VengadoresStyles.modalTitle}>ACTUALIZAR VENGADOR</Text>
                    <TouchableHighlight
                      onPress={() => setVisibleEditar(false)}
                      style={VengadoresStyles.closeButton}
                      underlayColor="rgba(230, 81, 0, 0.2)"
                    >
                      <Text style={VengadoresStyles.closeIcon}>❌</Text>
                    </TouchableHighlight>
                  </View>

                  <ScrollView style={VengadoresStyles.modalScroll} showsVerticalScrollIndicator={false}>
                    {renderField('URL de la imagen', formulario.url, 'url')}
                    {renderField('Alias', formulario.alias, 'alias')}
                    {renderField('Nombre', formulario.nombre, 'nombre')}
                    {renderField('Poder', formulario.poder, 'poder')}
                    {renderField('Categoría', formulario.categoria, 'categoria')}
                    {renderField('Nivel de amenaza', formulario.nivel_amenaza, 'nivel_amenaza')}
                    {renderField('Biografía', formulario.biografia, 'biografia', true)}

                    <View style={VengadoresStyles.modalActions}>
                      <TouchableHighlight
                        onPress={editar_personaje}
                        style={[VengadoresStyles.modalActionButton, VengadoresStyles.yellowButton]}
                        underlayColor="#E65100"
                      >
                        <View style={VengadoresStyles.modalButtonContent}>
                          <Text style={VengadoresStyles.modalButtonIcon}>💾</Text>
                          <Text style={VengadoresStyles.modalButtonText}>ACTUALIZAR</Text>
                        </View>
                      </TouchableHighlight>

                      <TouchableHighlight
                        onPress={() => setVisibleEditar(false)}
                        style={[VengadoresStyles.modalActionButton, VengadoresStyles.secondaryButton]}
                        underlayColor="rgba(255, 255, 255, 0.1)"
                      >
                        <View style={VengadoresStyles.modalButtonContent}>
                          <Text style={VengadoresStyles.modalButtonIcon}>❌</Text>
                          <Text style={VengadoresStyles.modalButtonText}>CANCELAR</Text>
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

      <Modal
        visible={visibleDescripcion}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setVisibleDescripcion(false)}
      >
        <View style={VengadoresStyles.modalOverlay}>
          <View style={VengadoresStyles.modalContainer}>
            <View style={VengadoresStyles.modalContent}>
              <View style={[VengadoresStyles.modalHeader, VengadoresStyles.modalHeaderBlue]}>
                <Text style={VengadoresStyles.modalIcon}>📋</Text>
                <Text style={VengadoresStyles.modalTitle}>DETALLES DEL HÉROE</Text>
                <TouchableHighlight
                  onPress={() => setVisibleDescripcion(false)}
                  style={VengadoresStyles.closeButton}
                  underlayColor="rgba(13, 71, 161, 0.2)"
                >
                  <Text style={VengadoresStyles.closeIcon}>❌</Text>
                </TouchableHighlight>
              </View>

              <ScrollView style={VengadoresStyles.modalScroll} showsVerticalScrollIndicator={false}>
                {descripcionData ? (
                  <View style={VengadoresStyles.descripcionContent}>
                    <View style={VengadoresStyles.descripcionImageContainer}>
                      <Image
                        source={{ uri: `https://novenosis.xyz:3011/uploads/${descripcionData.url}` }}
                        style={VengadoresStyles.descripcionImage}
                        resizeMode="cover"
                      />
                    </View>

                    <View style={VengadoresStyles.descripcionSection}>
                      <Text style={VengadoresStyles.descripcionTitle}>Información Básica</Text>
                      <View style={VengadoresStyles.descripcionItem}>
                        <Text style={VengadoresStyles.descripcionLabel}>Alias:</Text>
                        <Text style={VengadoresStyles.descripcionValue}>{descripcionData.alias}</Text>
                      </View>
                      <View style={VengadoresStyles.descripcionItem}>
                        <Text style={VengadoresStyles.descripcionLabel}>Nombre:</Text>
                        <Text style={VengadoresStyles.descripcionValue}>{descripcionData.nombre}</Text>
                      </View>
                      <View style={VengadoresStyles.descripcionItem}>
                        <Text style={VengadoresStyles.descripcionLabel}>Categoría:</Text>
                        <Text style={VengadoresStyles.descripcionValue}>{descripcionData.categoria}</Text>
                      </View>
                    </View>

                    <View style={VengadoresStyles.descripcionSection}>
                      <Text style={VengadoresStyles.descripcionTitle}>Poderes y Habilidades</Text>
                      <View style={VengadoresStyles.descripcionItem}>
                        <Text style={VengadoresStyles.descripcionLabel}>Poder Principal:</Text>
                        <Text style={VengadoresStyles.descripcionValue}>{descripcionData.poder}</Text>
                      </View>
                      {descripcionData.nivel_amenaza && (
                        <View style={VengadoresStyles.descripcionItem}>
                          <Text style={VengadoresStyles.descripcionLabel}>Nivel de Amenaza:</Text>
                          <Text style={VengadoresStyles.descripcionValue}>{descripcionData.nivel_amenaza}</Text>
                        </View>
                      )}
                    </View>

                    <View style={VengadoresStyles.descripcionSection}>
                      <Text style={VengadoresStyles.descripcionTitle}>Biografía</Text>
                      <Text style={VengadoresStyles.biografiaText}>{descripcionData.biografia}</Text>
                    </View>
                  </View>
                ) : (
                  <View style={VengadoresStyles.loadingContainer}>
                    <Text style={VengadoresStyles.loadingIcon}>⏳</Text>
                    <Text style={VengadoresStyles.loadingText}>Cargando detalles...</Text>
                  </View>
                )}

                <TouchableHighlight
                  onPress={() => setVisibleDescripcion(false)}
                  style={[VengadoresStyles.modalActionButton, VengadoresStyles.blueButton]}
                  underlayColor="#0D47A1"
                >
                  <View style={VengadoresStyles.modalButtonContent}>
                    <Text style={VengadoresStyles.modalButtonIcon}>👁️</Text>
                    <Text style={VengadoresStyles.modalButtonText}>CERRAR</Text>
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

export default Vengadores;