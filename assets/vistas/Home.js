import { ScrollView, StyleSheet, Image, Text, View, Animated, TouchableOpacity, Dimensions } from 'react-native';
import { useEffect, useRef } from 'react';
import fondoMarvel from '../img/fondo-marvel.png';
import Nav from './nav.js';

const { width, height } = Dimensions.get('window');

const Home = () => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideTeams = useRef(new Animated.Value(100)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }),
      Animated.timing(slideTeams, {
        toValue: 0,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const TeamCard = ({ team, color, characters, description }) => (
    <Animated.View 
      style={[
        styles.teamCard,
        { 
          borderLeftColor: color,
          transform: [{ translateY: slideTeams }],
          opacity: fadeAnim
        }
      ]}
    >
      <View style={styles.teamHeader}>
        <Text style={[styles.teamName, { color }]}>{team}</Text>
        <View style={[styles.teamBadge, { backgroundColor: color }]} />
      </View>
      <Text style={styles.teamDescription}>{description}</Text>
      <View style={styles.charactersContainer}>
        {characters.map((character, index) => (
          <View key={index} style={styles.characterTag}>
            <Text style={styles.characterText}>{character}</Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );

  return (
    <ScrollView 
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    > 
      <Nav/>
      
      {/* HERO SECTION ÉPICO */}
      <View style={styles.heroSection}>
        <Image
          source={fondoMarvel}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        
        <View style={styles.darkOverlay} />
        
        <Animated.View style={[
          styles.heroContent, 
          { 
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}>
          <Text style={styles.heroSubtitle}>BIENVENIDO AL</Text>
          <Text style={styles.heroTitle}>
            UNIVERSO MARVEL
          </Text>
          <View style={styles.heroDivider} />
          <Text style={styles.heroText}>
            Donde los equipos más legendarios se unen{"\n"}
            para proteger el universo
          </Text>
        </Animated.View>

        {/* ELEMENTOS FLOTANTES DE EQUIPOS */}
        <View style={styles.floatingIcons}>
          <View style={[styles.floatingIcon, styles.avengersIcon]}>
            <Text style={styles.iconText}>A</Text>
          </View>
          <View style={[styles.floatingIcon, styles.gotgIcon]}>
            <Text style={styles.iconText}>G</Text>
          </View>
          <View style={[styles.floatingIcon, styles.xmenIcon]}>
            <Text style={styles.iconText}>X</Text>
          </View>
        </View>
      </View>

      {/* SECCIÓN DE EQUIPOS LEGENDARIOS */}
      <View style={styles.teamsSection}>
        <Text style={styles.sectionTitle}>EQUIPOS LEGENDARIOS</Text>
        <Text style={styles.sectionSubtitle}>Los protectores definitivos de la Tierra y el cosmos</Text>
        
        <TeamCard
          team="LOS VENGADORES"
          color="#EC1D24"
          description="El equipo de superhéroes más poderoso de la Tierra, reunido para enfrentar amenazas que ningún héroe podría soportar solo."
          characters={['Iron Man', 'Capitán América', 'Thor', 'Hulk', 'Viuda Negra', 'Ojo de Halcón']}
        />

        <TeamCard
          team="GUARDIANES DE LA GALAXIA"
          color="#1E90FF"
          description="Un grupo de inadaptados interestelares que protegen la galaxia de amenazas cósmicas."
          characters={['Star-Lord', 'Gamora', 'Rocket', 'Groot', 'Drax', 'Nebula']}
        />

        <TeamCard
          team="X-MEN"
          color="#FFD700"
          description="Hijos del átomo, mutantes que luchan por un mundo que les teme y les odia."
          characters={['Profesor X', 'Cíclope', 'Wolverine', 'Tormenta', 'Jean Grey', 'Bestia']}
        />
      </View>

      {/* STATS SECTION */}
      <View style={styles.statsSection}>
        <Text style={styles.statsTitle}>EL LEGENDARIO UNIVERSO MARVEL</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>60+</Text>
            <Text style={styles.statLabel}>Años de Historia</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Equipos Épicos</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>1000+</Text>
            <Text style={styles.statLabel}>Héroes Únicos</Text>
          </View>
        </View>
      </View>

      {/* CALL TO ACTION */}
      <View style={styles.ctaSection}>
        <Text style={styles.ctaTitle}>¿DE QUÉ EQUIPO ERES?</Text>
        <Text style={styles.ctaText}>
          Descubre tu equipo favorito y explora sus{"\n"}
          increíbles historias y batallas épicas
        </Text>
        
        <View style={styles.buttonsContainer}>
          <TouchableOpacity style={[styles.ctaButton, styles.avengersButton]}>
            <Text style={styles.ctaButtonText}>VENGADORES</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.ctaButton, styles.gotgButton]}>
            <Text style={styles.ctaButtonText}>GUARDIANES</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.ctaButton, styles.xmenButton]}>
            <Text style={styles.ctaButtonText}>X-MEN</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* FOOTER MARVEL */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>MARVEL LEGACY - DONDE NACEN LAS LEYENDAS</Text>
        <View style={styles.footerLine} />
      </View>
    </ScrollView>
  );
}

export default Home;

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    backgroundColor: "#0a0a0a",
  },
  heroSection: {
    height: height * 0.6,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  heroContent: {
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  heroSubtitle: {
    color: '#EC1D24',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 4,
    marginBottom: 5,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: 'bold',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 15,
    textShadowColor: '#EC1D24',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
  },
  heroDivider: {
    width: 150,
    height: 4,
    backgroundColor: '#EC1D24',
    marginVertical: 15,
    borderRadius: 2,
  },
  heroText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  floatingIcons: {
    position: 'absolute',
    bottom: 30,
    flexDirection: 'row',
    gap: 20,
  },
  floatingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  avengersIcon: {
    backgroundColor: '#EC1D24',
    borderColor: '#FFFFFF',
  },
  gotgIcon: {
    backgroundColor: '#1E90FF',
    borderColor: '#FFFFFF',
  },
  xmenIcon: {
    backgroundColor: '#FFD700',
    borderColor: '#FFFFFF',
  },
  iconText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  teamsSection: {
    padding: 30,
    backgroundColor: '#111215',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: '#EC1D24',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
  sectionSubtitle: {
    color: '#CCCCCC',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
    fontStyle: 'italic',
  },
  teamCard: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  teamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  teamName: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  teamBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  teamDescription: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 15,
  },
  charactersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  characterTag: {
    backgroundColor: '#2a2a2a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#444',
  },
  characterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  statsSection: {
    padding: 40,
    backgroundColor: '#0a0a0a',
  },
  statsTitle: {
    color: '#EC1D24',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    letterSpacing: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statLabel: {
    color: '#CCCCCC',
    fontSize: 12,
    textAlign: 'center',
  },
  ctaSection: {
    padding: 40,
    backgroundColor: '#111215',
    alignItems: 'center',
  },
  ctaTitle: {
    color: '#EC1D24',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
    letterSpacing: 2,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
    opacity: 0.9,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
    flexWrap: 'wrap',
  },
  ctaButton: {
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    minWidth: 120,
  },
  avengersButton: {
    backgroundColor: '#EC1D24',
  },
  gotgButton: {
    backgroundColor: '#1E90FF',
  },
  xmenButton: {
    backgroundColor: '#FFD700',
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
    letterSpacing: 1,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#0a0a0a',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  footerText: {
    color: '#666',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 3,
    marginBottom: 10,
  },
  footerLine: {
    width: 80,
    height: 2,
    backgroundColor: '#EC1D24',
  },
});