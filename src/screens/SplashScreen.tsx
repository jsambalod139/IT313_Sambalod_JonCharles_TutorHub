import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.content}>
        <View style={styles.logo}>
          <Ionicons
            name="school"
            size={58}
            color="#1B1464"
          />
        </View>

        <Text style={styles.title}>
          TutorHub
        </Text>

        <Text style={styles.subtitle}>
          Campus Peer Tutoring
        </Text>

        <ActivityIndicator
          size="large"
          color="#FFFFFF"
          style={styles.loader}
        />
      </View>

      <Text style={styles.footer}>
        Learn together. Grow together.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1B1464',
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  logo: {
    width: 110,
    height: 110,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },

  title: {
    fontSize: 38,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },

  subtitle: {
    fontSize: 16,
    color: '#DCD9FF',
    marginTop: 8,
  },

  loader: {
    marginTop: 40,
  },

  footer: {
    position: 'absolute',
    bottom: 50,
    fontSize: 13,
    color: '#DCD9FF',
    textAlign: 'center',
  },
});