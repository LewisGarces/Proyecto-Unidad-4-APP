import { ScrollView, StyleSheet, TouchableHighlight, Text, View, TextInput, Modal, Alert, Animated, Easing, Dimensions, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useRef } from 'react';
import Nav from './nav.js';
import XmenStyles from '../main/Xmen.js';

const { width, height } = Dimensions.get('window');

// Componente Card con diseño FUTURISTA para X-Men - MODIFICADO para aceptar userRole
const Card = ({ url, alias, nombre, poder, categoria, onEditar, onEliminar, onDescripcion, userRole }) => {
  const [scaleValue] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.97,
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
    <Animated.View style={[XmenStyles.card, { transform: [{ scale: scaleValue }] }]}>
      {/* Fondo con gradiente futurista */}
      <View style={XmenStyles.cardGradient}></View>
      
      {/* Líneas de circuito */}
      <View style={XmenStyles.circuitLines}>
        <View style={XmenStyles.circuitLine}></View>
        <View style={[XmenStyles.circuitLine, XmenStyles.circuitLineVertical]}></View>
      </View>

      {/* Contenido principal */}
      <View style={XmenStyles.cardContent}>
        {/* Header minimalista */}
        <View style={XmenStyles.cardHeader}>
          <View style={XmenStyles.techDot}></View>
          <Text style={XmenStyles.aliasText}>{alias}</Text>
          <View style={XmenStyles.techDot}></View>
        </View>

        {/* Imagen con marco tecnológico */}
        <View style={XmenStyles.imageTechContainer}>
          <View style={XmenStyles.techFrame}>
            <Image
              source={{ uri: `https://novenosis.xyz:3011/uploads/${url}` }}
              style={XmenStyles.image}
              resizeMode="cover"
            />
            <View style={XmenStyles.imageGlow}></View>
          </View>
        </View>

        {/* Información en estilo terminal */}
        <View style={XmenStyles.infoTerminal}>
          <Text style={XmenStyles.nombreText}>{nombre}</Text>
          
          <View style={XmenStyles.dataGrid}>
            <View style={XmenStyles.dataItem}>
              <Text style={XmenStyles.dataLabel}>HABILIDAD</Text>
              <Text style={XmenStyles.dataValue} numberOfLines={2}>{poder}</Text>
            </View>
            
            <View style={XmenStyles.dataItem}>
              <Text style={XmenStyles.dataLabel}>TIPO</Text>
              <View style={XmenStyles.typeChip}>
                <Text style={XmenStyles.typeText}>{categoria}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Botones con diseño holográfico - MODIFICADO para control de roles */}
        <View style={XmenStyles.holoPanel}>
          <TouchableHighlight
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={() => onDescripcion && onDescripcion(alias)}
            style={[XmenStyles.holoButton, XmenStyles.btnInfo]}
            underlayColor="rgba(0, 150, 255, 0.3)"
          >
            <View style={XmenStyles.holoButtonContent}>
              <Text style={XmenStyles.holoIcon}>👁️</Text>
              <Text style={XmenStyles.holoText}>VER</Text>
            </View>
          </TouchableHighlight>
          
          {/* Solo mostrar botones de editar y eliminar si el usuario es administrador (rol 1) */}
          {userRole === 1 && (
            <>
              <TouchableHighlight
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={() => onEditar && onEditar(alias)}
                style={[XmenStyles.holoButton, XmenStyles.btnEdit]}
                underlayColor="rgba(255, 193, 7, 0.3)"
              >
                <View style={XmenStyles.holoButtonContent}>
                  <Text style={XmenStyles.holoIcon}>⚡</Text>
                  <Text style={XmenStyles.holoText}>EDITAR</Text>
                </View>
              </TouchableHighlight>
              
              <TouchableHighlight
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={() => onEliminar && onEliminar(alias)}
                style={[XmenStyles.holoButton, XmenStyles.btnDelete]}
                underlayColor="rgba(244, 67, 54, 0.3)"
              >
                <View style={XmenStyles.holoButtonContent}>
                  <Text style={XmenStyles.holoIcon}>⨯</Text>
                  <Text style={XmenStyles.holoText}>BORRAR</Text>
                </View>
              </TouchableHighlight>
            </>
          )}
        </View>
      </View>
    </Animated.View>
  );
};

const Xmen = () => {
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

  const mostrar_xmen = () => {
    fetch("https://novenosis.xyz:3011/api_marvel/xmen")
      .then(respuesta => respuesta.json())
      .then(respuesta => {
        setContenido(respuesta);
      }).catch(error => {
        console.log('Error al consumir la api');
      })
  }

  useEffect(() => {
    mostrar_xmen();
  }, []);

  const mostrar_descripcion = (alias) => {
    const personaje = contenido.find(p => p.alias === alias);
    if (personaje) {
      setDescripcionData(personaje);
      setVisibleDescripcion(true);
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

        fetch(`https://novenosis.xyz:3011/api_marvel/xmen/insercion/`, {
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
            mostrar_xmen();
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

      fetch(`https://novenosis.xyz:3011/api_marvel/xmen/actualizar/${formulario.alias}`, {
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
          mostrar_xmen();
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

    fetch(`https://novenosis.xyz:3011/api_marvel/xmen/eliminar/${alias}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Autorizacion': 'Back ' + usuario.token,
      }
    })
      .then(res => res.json())
      .then(datos => {
        Alert.alert('Éxito', datos.msj);
        mostrar_xmen();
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
      "¿Estás seguro de eliminar este mutante?",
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

    fetch(`https://novenosis.xyz:3011/api_marvel/xmen/${alias}`)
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
    <View style={XmenStyles.fieldContainer}>
      <Text style={XmenStyles.fieldLabel}>{label}</Text>
      <TextInput
        style={[XmenStyles.input, multiline && XmenStyles.multilineInput]}
        placeholder={`Ingresa ${label.toLowerCase()}`}
        placeholderTextColor="rgba(255, 255, 255, 0.4)"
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
      contentContainerStyle={XmenStyles.scroll} 
      stickyHeaderIndices={[0]}
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <Nav />
      
      {/* Header futurista */}
      <View style={XmenStyles.header}>
        <View style={XmenStyles.headerGlow}></View>
        <View style={XmenStyles.headerContent}>
          <View style={XmenStyles.titleContainer}>
            <Text style={XmenStyles.heroTitle}>X-MEN DATABASE</Text>
            <Text style={XmenStyles.heroSubtitle}>MUTANT REGISTRY</Text>
            {/* Mostrar el rol actual del usuario con mejor formato */}
            <Text style={XmenStyles.roleText}>
              {userRole === 1 ? '🔧 Modo Administrador' : '👁️ Modo Usuario'}
            </Text>
          </View>
          
          {/* Solo mostrar botón agregar si es administrador */}
          {userRole === 1 && (
            <TouchableHighlight
              onPress={abrirModalAgregar}
              style={XmenStyles.btnAgregar}
              underlayColor="rgba(0, 150, 255, 0.8)"
            >
              <View style={XmenStyles.btnAgregarContent}>
                <Text style={XmenStyles.btnAgregarIcon}>+</Text>
                <Text style={XmenStyles.btnAgregarText}>NUEVO</Text>
              </View>
            </TouchableHighlight>
          )}
        </View>
        <View style={XmenStyles.headerScanLine}></View>
      </View>

      {/* Grid de 2 columnas */}
      <View style={XmenStyles.cardsContainer}>
        {groupedContent.map((pair, index) => (
          <View key={index} style={XmenStyles.cardRow}>
            {pair.map((personaje) => (
              <View key={personaje._id} style={XmenStyles.cardWrapper}>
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
            {pair.length === 1 && <View style={XmenStyles.cardWrapper} />}
          </View>
        ))}
      </View>

      {/* Modal Agregar - Solo visible para administradores */}
      {userRole === 1 && (
        <>
          <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setVisible(false)}
          >
            <View style={XmenStyles.modalOverlay}>
              <View style={XmenStyles.modalContainer}>
                <View style={XmenStyles.modalContent}>
                  <View style={XmenStyles.modalHeader}>
                    <View style={XmenStyles.modalGlow}></View>
                    <Text style={XmenStyles.modalTitle}>NUEVO REGISTRO</Text>
                    <TouchableHighlight
                      onPress={() => setVisible(false)}
                      style={XmenStyles.closeButton}
                      underlayColor="rgba(255, 255, 255, 0.1)"
                    >
                      <Text style={XmenStyles.closeIcon}>×</Text>
                    </TouchableHighlight>
                  </View>

                  <ScrollView style={XmenStyles.modalScroll} showsVerticalScrollIndicator={false}>
                    <View style={XmenStyles.terminalDisplay}>
                      {renderField('URL de imagen', formulario.url, 'url')}
                      {renderField('Alias', formulario.alias, 'alias')}
                      {renderField('Nombre real', formulario.nombre, 'nombre')}
                      {renderField('Habilidad', formulario.poder, 'poder')}
                      {renderField('Clasificación', formulario.categoria, 'categoria')}
                      {renderField('Nivel de amenaza', formulario.nivel_amenaza, 'nivel_amenaza')}
                      {renderField('Biografía', formulario.biografia, 'biografia', true)}
                    </View>

                    <View style={XmenStyles.modalActions}>
                      <TouchableHighlight
                        onPress={agregar_personaje}
                        style={[XmenStyles.modalActionButton, XmenStyles.primaryButton]}
                        underlayColor="rgba(0, 150, 255, 0.8)"
                      >
                        <View style={XmenStyles.modalButtonContent}>
                          <Text style={XmenStyles.modalButtonIcon}>✓</Text>
                          <Text style={XmenStyles.modalButtonText}>GUARDAR</Text>
                        </View>
                      </TouchableHighlight>

                      <TouchableHighlight
                        onPress={() => setVisible(false)}
                        style={[XmenStyles.modalActionButton, XmenStyles.secondaryButton]}
                        underlayColor="rgba(255, 255, 255, 0.1)"
                      >
                        <View style={XmenStyles.modalButtonContent}>
                          <Text style={XmenStyles.modalButtonIcon}>×</Text>
                          <Text style={XmenStyles.modalButtonText}>CANCELAR</Text>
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
            <View style={XmenStyles.modalOverlay}>
              <View style={XmenStyles.modalContainer}>
                <View style={XmenStyles.modalContent}>
                  <View style={XmenStyles.modalHeader}>
                    <View style={XmenStyles.modalGlow}></View>
                    <Text style={XmenStyles.modalTitle}>EDITAR REGISTRO</Text>
                    <TouchableHighlight
                      onPress={() => setVisibleEditar(false)}
                      style={XmenStyles.closeButton}
                      underlayColor="rgba(255, 255, 255, 0.1)"
                    >
                      <Text style={XmenStyles.closeIcon}>×</Text>
                    </TouchableHighlight>
                  </View>

                  <ScrollView style={XmenStyles.modalScroll} showsVerticalScrollIndicator={false}>
                    <View style={XmenStyles.terminalDisplay}>
                      {renderField('URL de imagen', formulario.url, 'url')}
                      {renderField('Alias', formulario.alias, 'alias')}
                      {renderField('Nombre real', formulario.nombre, 'nombre')}
                      {renderField('Habilidad', formulario.poder, 'poder')}
                      {renderField('Clasificación', formulario.categoria, 'categoria')}
                      {renderField('Nivel de amenaza', formulario.nivel_amenaza, 'nivel_amenaza')}
                      {renderField('Biografía', formulario.biografia, 'biografia', true)}
                    </View>

                    <View style={XmenStyles.modalActions}>
                      <TouchableHighlight
                        onPress={editar_personaje}
                        style={[XmenStyles.modalActionButton, XmenStyles.primaryButton]}
                        underlayColor="rgba(0, 150, 255, 0.8)"
                      >
                        <View style={XmenStyles.modalButtonContent}>
                          <Text style={XmenStyles.modalButtonIcon}>💾</Text>
                          <Text style={XmenStyles.modalButtonText}>ACTUALIZAR</Text>
                        </View>
                      </TouchableHighlight>

                      <TouchableHighlight
                        onPress={() => setVisibleEditar(false)}
                        style={[XmenStyles.modalActionButton, XmenStyles.secondaryButton]}
                        underlayColor="rgba(255, 255, 255, 0.1)"
                      >
                        <View style={XmenStyles.modalButtonContent}>
                          <Text style={XmenStyles.modalButtonIcon}>×</Text>
                          <Text style={XmenStyles.modalButtonText}>CANCELAR</Text>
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

      {/* Modal Descripción - Visible para todos los usuarios */}
      <Modal
        visible={visibleDescripcion}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setVisibleDescripcion(false)}
      >
        <View style={XmenStyles.modalOverlay}>
          <View style={XmenStyles.descripcionModalContainer}>
            <View style={XmenStyles.descripcionModalContent}>
              <View style={XmenStyles.descripcionModalHeader}>
                <View style={XmenStyles.modalGlow}></View>
                <Text style={XmenStyles.descripcionModalTitle}>DETALLES DEL REGISTRO</Text>
                <TouchableHighlight
                  onPress={() => setVisibleDescripcion(false)}
                  style={XmenStyles.closeButton}
                  underlayColor="rgba(255, 255, 255, 0.1)"
                >
                  <Text style={XmenStyles.closeIcon}>×</Text>
                </TouchableHighlight>
              </View>

              <ScrollView style={XmenStyles.descripcionModalScroll} showsVerticalScrollIndicator={false}>
                {descripcionData ? (
                  <View style={XmenStyles.detailView}>
                    {/* Perfil con imagen */}
                    <View style={XmenStyles.profileSection}>
                      <View style={XmenStyles.profileImageContainer}>
                        <Image
                          source={{ uri: `https://novenosis.xyz:3011/uploads/${descripcionData.url}` }}
                          style={XmenStyles.profileImage}
                          resizeMode="cover"
                        />
                        <View style={XmenStyles.imageBorder}></View>
                      </View>
                      <View style={XmenStyles.profileInfo}>
                        <Text style={XmenStyles.profileAlias}>{descripcionData.alias}</Text>
                        <Text style={XmenStyles.profileName}>{descripcionData.nombre}</Text>
                        <View style={XmenStyles.profileTags}>
                          <View style={XmenStyles.tag}>
                            <Text style={XmenStyles.tagText}>{descripcionData.categoria}</Text>
                          </View>
                          {descripcionData.nivel_amenaza && (
                            <View style={[XmenStyles.tag, XmenStyles.threatTag]}>
                              <Text style={XmenStyles.tagText}>{descripcionData.nivel_amenaza}</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>

                    {/* Información detallada */}
                    <View style={XmenStyles.detailSections}>
                      <View style={XmenStyles.detailCard}>
                        <Text style={XmenStyles.detailCardTitle}>HABILIDAD PRINCIPAL</Text>
                        <Text style={XmenStyles.detailCardContent}>{descripcionData.poder}</Text>
                      </View>

                      <View style={XmenStyles.detailCard}>
                        <Text style={XmenStyles.detailCardTitle}>INFORMACIÓN BIOGRÁFICA</Text>
                        <Text style={XmenStyles.detailCardContent}>{descripcionData.biografia}</Text>
                      </View>

                      <View style={XmenStyles.detailCard}>
                        <Text style={XmenStyles.detailCardTitle}>DATOS DEL REGISTRO</Text>
                        <View style={XmenStyles.dataList}>
                          <View style={XmenStyles.dataRow}>
                            <Text style={XmenStyles.dataLabel}>IDENTIFICADOR:</Text>
                            <Text style={XmenStyles.dataValue}>{descripcionData.alias}</Text>
                          </View>
                          <View style={XmenStyles.dataRow}>
                            <Text style={XmenStyles.dataLabel}>CLASIFICACIÓN:</Text>
                            <Text style={XmenStyles.dataValue}>{descripcionData.categoria}</Text>
                          </View>
                          {descripcionData.nivel_amenaza && (
                            <View style={XmenStyles.dataRow}>
                              <Text style={XmenStyles.dataLabel}>NIVEL DE AMENAZA:</Text>
                              <Text style={[XmenStyles.dataValue, XmenStyles.threatValue]}>{descripcionData.nivel_amenaza.toUpperCase()}</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                  </View>
                ) : (
                  <View style={XmenStyles.loadingContainer}>
                    <Text style={XmenStyles.loadingText}>CARGANDO DATOS...</Text>
                  </View>
                )}

                <TouchableHighlight
                  onPress={() => setVisibleDescripcion(false)}
                  style={[XmenStyles.modalActionButton, XmenStyles.secondaryButton]}
                  underlayColor="rgba(255, 255, 255, 0.1)"
                >
                  <View style={XmenStyles.modalButtonContent}>
                    <Text style={XmenStyles.modalButtonIcon}>←</Text>
                    <Text style={XmenStyles.modalButtonText}>VOLVER</Text>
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

export default Xmen;