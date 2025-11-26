import { useEffect, useState } from 'react';
import { View, ScrollView, TextInput, TouchableOpacity, Text, Image, ActivityIndicator,Alert,Animated,Easing
} from 'react-native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import styles from '../main/Registro';

const Registro = ({ navigation }) => {
  const [usuario, setUsuario] = useState('');
  const [pass, setPass] = useState('');
  const [confirmarPass, setConfirmarPass] = useState('');
  const [envio, setEnvio] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);
  
  // Animaciones
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));
  const [buttonScale] = useState(new Animated.Value(1));

  const registrar_usuario = () => {
    if (!usuario.trim() || !pass.trim() || !confirmarPass.trim()) {
      Alert.alert('Error', 'Todos los campos son obligatorios');
      return;
    }

    if (pass !== confirmarPass) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    if (pass.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    // Animación del botón
    Animated.timing(buttonScale, {
      toValue: 0.95,
      duration: 100,
      useNativeDriver: true,
    }).start();

    setEnvio(true);
  }

  const redirigir_login = () => {
    navigation.navigate('Login');
  }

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
      fetch('https://novenosis.xyz:3011/api_marvel/registro/2', {
        method: 'POST',
        body: JSON.stringify({ 'usuario': usuario, 'password': pass }),
        credentials: 'include',
        headers: {
          'Content-type': 'application/json',
        }
      })
      .then(respuesta => respuesta.json())
      .then(async respuesta => {
        setEnvio(false);
        Animated.spring(buttonScale, {
          toValue: 1,
          useNativeDriver: true,
        }).start();

        console.log(respuesta);
        if (respuesta.status) {
          Alert.alert('¡Éxito!', respuesta.msj, [
            {
              text: 'OK',
              onPress: () => {
                navigation.reset({
                  index: 0,
                  routes: [{ name: "Login" }],
                });
              }
            }
          ]);
        } else {
          Alert.alert('Error', respuesta.msj);
        }
      })
      .catch(error => {
        setEnvio(false);
        Animated.spring(buttonScale, {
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
          style={styles.marvelLogo}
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
          <Text style={styles.title}>Crear Cuenta</Text>
          <Text style={styles.subtitle}>Únete al Universo Marvel</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Usuario</Text>
            <TextInput
              style={[
                styles.input, 
                focusedInput === 'usuario' && styles.inputFocused
              ]}
              placeholder='Crea tu nombre de usuario'
              placeholderTextColor="#94a3b8"
              value={usuario}
              onChangeText={setUsuario}
              onFocus={() => setFocusedInput('usuario')}
              onBlur={() => setFocusedInput(null)}
              autoCapitalize="none"
              editable={!envio}
              autoComplete="username"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              style={[
                styles.input, 
                focusedInput === 'password' && styles.inputFocused
              ]}
              placeholder='Crea tu contraseña'
              placeholderTextColor="#94a3b8"
              value={pass}
              onChangeText={setPass}
              secureTextEntry
              onFocus={() => setFocusedInput('password')}
              onBlur={() => setFocusedInput(null)}
              editable={!envio}
              autoComplete="password-new"
            />
            <Text style={styles.passwordHint}>Mínimo 6 caracteres</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirmar Contraseña</Text>
            <TextInput
              style={[
                styles.input, 
                focusedInput === 'confirmPassword' && styles.inputFocused,
                confirmarPass && pass !== confirmarPass && styles.inputError
              ]}
              placeholder='Confirma tu contraseña'
              placeholderTextColor="#94a3b8"
              value={confirmarPass}
              onChangeText={setConfirmarPass}
              secureTextEntry
              onFocus={() => setFocusedInput('confirmPassword')}
              onBlur={() => setFocusedInput(null)}
              editable={!envio}
              autoComplete="password-new"
            />
            {confirmarPass && pass !== confirmarPass && (
              <Text style={styles.errorText}>Las contraseñas no coinciden</Text>
            )}
          </View>

          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              onPress={registrar_usuario}
              style={[styles.button, envio && styles.buttonDisabled]}
              activeOpacity={0.8}
              disabled={envio}
            >
              <View style={styles.buttonContent}>
                {envio ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.textButton}>Crear Cuenta</Text>
                )}
              </View>
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.separator}>
            <View style={styles.separatorLine} />
            <Text style={styles.separatorText}>¿Ya tienes cuenta?</Text>
            <View style={styles.separatorLine} />
          </View>

          <TouchableOpacity
            onPress={redirigir_login}
            style={styles.buttonLogin}
            activeOpacity={0.7}
            disabled={envio}
          >
            <Text style={styles.textButtonLogin}>Iniciar Sesión</Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Al registrarte, aceptas nuestros
            </Text>
            <Text style={styles.footerLink}>
              Términos y Condiciones
            </Text>
          </View>
        </Animated.View>
      </View>

      {/* Loading Overlay */}
      {envio && (
        <View style={styles.loadingContainer}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#e62429" />
            <Text style={styles.loadingText}>Creando tu cuenta...</Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

export default Registro;