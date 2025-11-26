import { useEffect, useState } from 'react';
import { View, ScrollView, TextInput, TouchableOpacity, Text, Image, ActivityIndicator,Alert,Animated,Easing
} from 'react-native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import styles from '../main/Login';

const Login = ({ navigation }) => {
  const [usuario, setUsuario] = useState('');
  const [pass, setPass] = useState('');
  const [envio, setEnvio] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);
  const [loadingText, setLoadingText] = useState('Verificando credenciales...');
  
  // Animaciones
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));
  const [logoScale] = useState(new Animated.Value(1));
  const [loadingProgress] = useState(new Animated.Value(0));

  const iniciar_sesion = () => {
    if (!usuario.trim() || !pass.trim()) {
      Alert.alert('Error', 'Debes ingresar un usuario y una contraseña');
      return;
    }
    
    // Animación de carga del botón
    Animated.timing(logoScale, {
      toValue: 0.95,
      duration: 100,
      useNativeDriver: true,
    }).start();
    
    setEnvio(true);
    setLoadingText('Verificando credenciales...');
  }

  const redirigir_registro = () => {
    navigation.navigate('Registro');
  }

  const mostrarBienvenida = (nombreUsuario) => {
    Alert.alert(
      '¡Bienvenido! 🎉',
      `Hola ${nombreUsuario}, has iniciado sesión correctamente en Marvel Universe`,
      [
        {
          text: 'Explorar',
          onPress: () => {
            navigation.reset({
              index: 0,
              routes: [{ name: "Home" }],
            });
          }
        }
      ],
      { cancelable: false }
    );
  };

  const mostrarCuentaDesactivada = () => {
    Alert.alert(
      'Cuenta Desactivada ⚠️',
      'Tu cuenta está desactivada. Por favor, comunícate con el administrador para reactivarla.',
      [
        {
          text: 'Entendido',
          onPress: () => {
            setEnvio(false);
            Animated.spring(logoScale, {
              toValue: 1,
              useNativeDriver: true,
            }).start();
          }
        }
      ],
      { cancelable: false }
    );
  };

  const simularProcesoValidacion = () => {
    // Animación de progreso
    Animated.timing(loadingProgress, {
      toValue: 1,
      duration: 2000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();

    // Cambiar texto durante la validación
    setTimeout(() => {
      setLoadingText('Validando credenciales...');
    }, 800);

    setTimeout(() => {
      setLoadingText('Iniciando sesión...');
    }, 1500);
  };

  // Función para verificar el estado del usuario
  const verificarEstadoUsuario = async (nombreUsuario) => {
    try {
      const response = await fetch('https://novenosis.xyz:3011/api_marvel/obtener_usuario/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const usuarios = await response.json();
        // Buscar el usuario por nombre
        const usuarioEncontrado = usuarios.find(u => u.usuario === nombreUsuario);
        
        if (usuarioEncontrado) {
          return usuarioEncontrado.estado; // Retorna 1 (activo) o 2 (inactivo)
        }
      }
      return null;
    } catch (error) {
      console.error('Error al verificar estado:', error);
      return null;
    }
  };

  useEffect(() => {
    // Animación de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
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

  useEffect(() => {
    if (envio) {
      // Iniciar animación de progreso
      simularProcesoValidacion();

      fetch('https://novenosis.xyz:3011/api_marvel/login', {
        method: 'POST',
        body: JSON.stringify({ 'usuario': usuario, 'password': pass }),
        credentials: 'include',
        headers: {
          'Content-type': 'application/json',
        }
      })
        .then(respuesta => respuesta.json())
        .then(async respuesta => {
          console.log(respuesta);
          
          if (!respuesta.token) {
            setEnvio(false);
            Animated.spring(logoScale, {
              toValue: 1,
              useNativeDriver: true,
            }).start();
            Alert.alert('Error', 'Credenciales incorrectas');
            return;
          }

          // VERIFICAR ESTADO DEL USUARIO ANTES DE PERMITIR EL ACCESO
          const estadoUsuario = await verificarEstadoUsuario(usuario);
          console.log('Estado del usuario:', estadoUsuario);

          if (estadoUsuario === 2) {
            // Usuario desactivado
            setEnvio(false);
            Animated.spring(logoScale, {
              toValue: 1,
              useNativeDriver: true,
            }).start();
            mostrarCuentaDesactivada();
            return;
          }

          if (estadoUsuario === 1) {
            // Usuario activo - proceder con el login
            // GUARDAR EL NOMBRE DEL USUARIO
            await AsyncStorage.setItem("usuario", JSON.stringify(respuesta));
            await AsyncStorage.setItem("userName", usuario);
            await AsyncStorage.setItem("userToken", respuesta.token);

            console.log('Usuario guardado:', usuario);
            console.log('Token guardado:', respuesta.token);

            // Mostrar alerta de bienvenida
            mostrarBienvenida(usuario);
          } else {
            // No se pudo verificar el estado
            setEnvio(false);
            Animated.spring(logoScale, {
              toValue: 1,
              useNativeDriver: true,
            }).start();
            Alert.alert('Error', 'No se pudo verificar el estado de tu cuenta. Intenta nuevamente.');
          }

        })
        .catch(error => {
          setEnvio(false);
          Animated.spring(logoScale, {
            toValue: 1,
            useNativeDriver: true,
          }).start();
          Alert.alert('Error', 'Error de conexión. Intenta nuevamente.');
          console.error(error);
        });
    }
  }, [envio]);

  return (
    <ScrollView 
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      <View style={styles.background}>
        {/* Partículas de fondo */}
        <View style={styles.particles}>
          {[...Array(15)].map((_, i) => (
            <View 
              key={i} 
              style={[
                styles.particle,
                {
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                }
              ]} 
            />
          ))}
        </View>

        <Animated.Image
          source={require('../img/marvel-logo.png')}
          style={[
            styles.marvelLogo,
            {
              transform: [{ scale: logoScale }]
            }
          ]}
        />
        
        <Animated.View 
          style={[
            styles.card,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Text style={styles.title}>Iniciar Sesión</Text>
          <Text style={styles.subtitle}>Bienvenido de vuelta</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Usuario</Text>
            <TextInput
              style={[
                styles.input, 
                focusedInput === 'usuario' && styles.inputFocused
              ]}
              placeholder='Ingresa tu usuario'
              placeholderTextColor="#94a3b8"
              value={usuario}
              onChangeText={setUsuario}
              onFocus={() => setFocusedInput('usuario')}
              onBlur={() => setFocusedInput(null)}
              autoCapitalize="none"
              editable={!envio}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              style={[
                styles.input, 
                focusedInput === 'password' && styles.inputFocused
              ]}
              placeholder='Ingresa tu contraseña'
              placeholderTextColor="#94a3b8"
              value={pass}
              onChangeText={setPass}
              secureTextEntry
              onFocus={() => setFocusedInput('password')}
              onBlur={() => setFocusedInput(null)}
              editable={!envio}
            />
          </View>

          <TouchableOpacity
            onPress={iniciar_sesion}
            style={[styles.button, envio && styles.buttonDisabled]}
            activeOpacity={0.8}
            disabled={envio}
          >
            <Animated.View style={styles.buttonContent}>
              {envio ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.textButton}>Ingresar</Text>
              )}
            </Animated.View>
          </TouchableOpacity>

          <View style={styles.separator}>
            <View style={styles.separatorLine} />
            <Text style={styles.separatorText}>o</Text>
            <View style={styles.separatorLine} />
          </View>

          <TouchableOpacity
            onPress={redirigir_registro}
            style={styles.buttonRegistrar}
            activeOpacity={0.7}
            disabled={envio}
          >
            <Text style={styles.textButtonRegistrar}>Crear Cuenta</Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              ¿Primera vez en Marvel Universe?
            </Text>
            <Text style={styles.footerSubtext}>
              Regístrate para explorar todos los héroes
            </Text>
          </View>
        </Animated.View>
      </View>

      {/* Loading Overlay */}
      {envio && (
        <View style={styles.loadingContainer}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#e62429" />
            <Text style={styles.loadingText}>{loadingText}</Text>
            
            {/* Barra de progreso animada */}
            <View style={styles.progressBarContainer}>
              <Animated.View 
                style={[
                  styles.progressBar,
                  {
                    width: loadingProgress.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%']
                    })
                  }
                ]} 
              />
            </View>
            
            <Text style={styles.loadingSubtext}>
              {loadingText === 'Verificando credenciales...' 
                ? 'Comprobando tu información...' 
                : loadingText === 'Validando credenciales...'
                ? 'Acceso autorizado'
                : '¡Listo! Redirigiendo...'
              }
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

export default Login;