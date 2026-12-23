import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  return (
    <SafeAreaView
      style={styles.container}
      edges={['bottom']}
    >
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons
            name="person-outline"
            size={48}
            color="#1B1464"
          />
        </View>

        <Text style={styles.name}>
          Student
        </Text>

        <Text style={styles.subtitle}>
          TutorHub Student Account
        </Text>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Ionicons
            name="information-circle-outline"
            size={22}
            color="#1B1464"
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>
              Application
            </Text>

            <Text style={styles.value}>
              TutorHub
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons
            name="phone-portrait-outline"
            size={22}
            color="#1B1464"
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>
              Version
            </Text>

            <Text style={styles.value}>
              1.0.0
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F8',
    padding: 16,
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8E7F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#17172E',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  infoContent: {
    flex: 1,
    marginLeft: 14,
  },

  label: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#17172E',
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E4EA',
    marginVertical: 8,
  },
});