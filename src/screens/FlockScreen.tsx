import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import { colors, spacing, borderRadius, typography } from '../utils/theme';

/**
 * Flock Screen — manage your friends list.
 * Add friends by username, see your flock, remove members.
 */
export function FlockScreen() {
  const { state, dispatch } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');

  function handleAddFriend() {
    if (!searchQuery.trim()) return;

    // TODO: Replace with Firebase user lookup
    const newMember = {
      userId: `user_${Date.now()}`,
      username: searchQuery.trim().toLowerCase(),
      displayName: searchQuery.trim(),
      addedAt: Date.now(),
      status: 'pending' as const,
    };

    dispatch({ type: 'ADD_FLOCK_MEMBER', payload: newMember });
    Alert.alert(
      '🕊️ Pigeon sent!',
      `A friend request pigeon has been dispatched to ${newMember.displayName}.`
    );
    setSearchQuery('');
  }

  function handleRemoveFriend(userId: string, name: string) {
    Alert.alert(
      'Remove from flock?',
      `${name} will no longer receive your pigeons.`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            dispatch({
              type: 'SET_FLOCK',
              payload: state.flock.filter((m) => m.userId !== userId),
            });
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Your Flock</Text>
        <Text style={styles.subtitle}>
          {state.flock.length > 0
            ? `${state.flock.length} bird${state.flock.length === 1 ? '' : 's'} in the flock`
            : 'No friends yet — add someone below'}
        </Text>
      </View>

      {/* Add Friend */}
      <View style={styles.addSection}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Enter a username..."
          placeholderTextColor={colors.inkFaded}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="send"
          onSubmitEditing={handleAddFriend}
        />
        <TouchableOpacity
          style={[styles.addButton, !searchQuery.trim() && styles.addButtonDisabled]}
          onPress={handleAddFriend}
          disabled={!searchQuery.trim()}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Flock List */}
      <FlatList
        data={state.flock}
        keyExtractor={(item) => item.userId}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.flockCard}
            onLongPress={() => handleRemoveFriend(item.userId, item.displayName)}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.displayName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.flockInfo}>
              <Text style={styles.flockName}>{item.displayName}</Text>
              <Text style={styles.flockUsername}>@{item.username}</Text>
            </View>
            <View style={[
              styles.statusBadge,
              item.status === 'accepted' ? styles.statusAccepted : styles.statusPending,
            ]}>
              <Text style={styles.statusText}>
                {item.status === 'accepted' ? '✓ In flock' : '⏳ Pending'}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🐣</Text>
            <Text style={styles.emptyText}>
              Your flock is empty.{'\n'}
              Add friends by username to start sending pigeons.
            </Text>
          </View>
        )}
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
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySmall,
  },
  addSection: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  searchInput: {
    flex: 1,
    backgroundColor: colors.parchmentDark,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...typography.body,
  },
  addButton: {
    backgroundColor: colors.seal,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  addButtonDisabled: {
    backgroundColor: colors.inkFaded,
    opacity: 0.5,
  },
  addButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 15,
  },
  listContent: {
    padding: spacing.lg,
    flexGrow: 1,
  },
  flockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.parchmentDark,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.seal,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  flockInfo: {
    flex: 1,
  },
  flockName: {
    ...typography.body,
    fontWeight: '600',
  },
  flockUsername: {
    ...typography.caption,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusAccepted: {
    backgroundColor: `${colors.inFlight}22`,
  },
  statusPending: {
    backgroundColor: `${colors.seal}22`,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...typography.bodySmall,
    textAlign: 'center',
    lineHeight: 22,
  },
});
