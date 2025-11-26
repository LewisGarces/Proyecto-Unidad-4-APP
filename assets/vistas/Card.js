import { useState } from "react";
import { View, Text, StyleSheet, Image, TouchableHighlight, Animated } from "react-native";
import Markdown from 'react-native-markdown-display';

const Card = ({ url, alias, nombre, poder, categoria, biografia, onEditar, onEliminar, onDescripcion }) => {
  const [volteado, setVolteado] = useState(false);
  const [scaleValue] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.98,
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
    <Animated.View style={[styles.card, styles.fondo, { transform: [{ scale: scaleValue }] }]}>
      {/* Header con patrón decorativo */}
      <View style={styles.cardHeader}>
        <View style={styles.headerPattern}></View>
        <Text style={styles.cardTitle}>HEROE CARD</Text>
      </View>

      <View style={styles.content}>
        {/* Imagen con marco decorativo */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: `https://novenosis.xyz:3011/uploads/${url}` }}
            style={styles.image}
            resizeMode="cover"
          />
          <View style={styles.imageOverlay}></View>
        </View>
        
        {/* Alias con estilo extravagante */}
        <View style={styles.aliasContainer}>
          <Text style={styles.alias}>{alias}</Text>
          <View style={styles.aliasUnderline}></View>
        </View>

        {/* Información en contenedores individuales */}
        <View style={styles.infoGrid}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>NOMBRE</Text>
            <Text style={styles.infoValue}>{nombre}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>PODER</Text>
            <Text style={styles.infoValue}>{poder}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>CATEGORÍA</Text>
            <Text style={styles.infoValue}>{categoria}</Text>
          </View>
        </View>
      </View>

      {/* Biografía Markdown */}
      <View style={styles.biographyContainer}>
        <Markdown style={estilosMarkdown}>{biografia}</Markdown>
      </View>

      {/* Botones con nuevo diseño */}
      <View style={styles.contenedorBtns}>
        <TouchableHighlight
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => onDescripcion(alias)}
          style={[styles.btn, styles.btnDescripcion]}
          underlayColor="#8B0000"
        >
          <Text style={styles.btnText}>Descripción</Text>
        </TouchableHighlight>
        
        <TouchableHighlight
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => onEditar(alias)}
          style={[styles.btn, styles.btnEditar]}
          underlayColor="#B8860B"
        >
          <Text style={styles.btnText}>Editar</Text>
        </TouchableHighlight>
        
        <TouchableHighlight
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => onEliminar(alias)}
          style={[styles.btn, styles.btnEliminar]}
          underlayColor="#8B0000"
        >
          <Text style={styles.btnText}>Eliminar</Text>
        </TouchableHighlight>
      </View>

      {/* Footer decorativo */}
      <View style={styles.cardFooter}>
        <View style={styles.footerPattern}></View>
      </View>
    </Animated.View>
  );
};

export default Card;

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    marginVertical: 12,
    marginHorizontal: 16,
    paddingVertical: 0,
    alignItems: "center",
    elevation: 8,
    shadowColor: "#8B0000",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#8B0000',
  },
  fondo: {
    backgroundColor: "#0A0F2D"
  },
  cardHeader: {
    width: '100%',
    backgroundColor: '#8B0000',
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#FFD700',
  },
  headerPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    opacity: 0.1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFD700',
    letterSpacing: 3,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  content: {
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  imageContainer: {
    width: '100%',
    height: 280,
    borderRadius: 15,
    marginBottom: 20,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#8B0000',
    shadowColor: "#8B0000",
    shadowOpacity: 0.6,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#FFD700',
    borderRadius: 12,
    opacity: 0.3,
  },
  aliasContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  alias: {
    fontSize: 28,
    fontWeight: "900",
    color: "#FF6B6B",
    textAlign: "center",
    textShadowColor: '#8B0000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
    letterSpacing: 1,
    marginBottom: 5,
  },
  aliasUnderline: {
    width: 100,
    height: 3,
    backgroundColor: '#FFD700',
    borderRadius: 2,
  },
  infoGrid: {
    width: '100%',
    gap: 12,
  },
  infoItem: {
    backgroundColor: 'rgba(139, 0, 0, 0.3)',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#8B0000',
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFD700",
    textAlign: "center",
    letterSpacing: 1,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "600",
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  biographyContainer: {
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'rgba(139, 0, 0, 0.2)',
    marginVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#8B0000',
  },
  contenedorBtns: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 15,
    paddingHorizontal: 20,
    flexWrap: 'wrap',
  },
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  btnDescripcion: {
    backgroundColor: '#8B0000',
  },
  btnEditar: {
    backgroundColor: '#DAA520',
  },
  btnEliminar: {
    backgroundColor: '#8B0000',
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
    letterSpacing: 0.5,
  },
  cardFooter: {
    width: '100%',
    backgroundColor: '#8B0000',
    paddingVertical: 8,
    borderTopWidth: 2,
    borderTopColor: '#FFD700',
  },
  footerPattern: {
    height: 4,
    backgroundColor: '#FFD700',
    opacity: 0.6,
  },
});

const estilosMarkdown = {
  body: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
  },
  paragraph: {
    color: '#FFFFFF',
    marginBottom: 8,
  },
  text: {
    color: '#FFFFFF',
  },
  strong: {
    color: '#FFD700',
    fontWeight: '700',
  },
  em: {
    color: '#FF6B6B',
    fontStyle: 'italic',
  }
};