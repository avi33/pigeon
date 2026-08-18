import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import { PigeonCard } from '../components/PigeonCard';
import { colors, spacing, typography } from '../utils/theme';

/**
 * Aviary — your message inbox.
 * Shows all pigeon flights (sent & received) sorted by most recent.
 */
export function AviaryScreen() {
  const { state } = useAppContext();

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>🕊️</Text>
      <Text style={styles.emptyTitle}>Your aviary is quiet</Text>
      <Text style={styles.emptySubtitle}>
        Send your first pigeon to a friend.{'\n'}
        It might take a while to arrive.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Aviary</Text>
        <Text style={styles.subtitle}>
          {state.flights.length > 0
            ? `${state.flights.length} pigeon${state.flights.length === 1 ? '' : 's'} in flight`
            : 'No pigeons in the sky'}
        </Text>
      </View>

      {/* Flight list */}
      <FlatList
        data={state.flights}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PigeonCard
            flight={item}
            onPress={(flight) => {
              // TODO: Navigate to flight tracker / conversation
              console.log('View flight:', flight.id);
            }}
          />
        )}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.parchment,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySmall,
  },
  listContent: {
    padding: spacing.md,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: 80,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    ...typography.h2,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    ...typography.bodySmall,
    textAlign: 'center',
    lineHeight: 22,
  },
});
