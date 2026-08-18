import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import { useLocation } from '../hooks/useLocation';
import {
  createFlight,
  calculateDistanceKm,
  calculateTravelTimeMs,
  formatDistance,
  formatDuration,
  formatSpeed,
} from '../utils/pigeon';
import { BIRDS, DEFAULT_BIRD_ID, getBird } from '../utils/birds';
import { colors, spacing, borderRadius, typography } from '../utils/theme';
import { BirdId } from '../types';

/**
 * Send Screen — compose and launch a pigeon.
 * Shows estimated flight time based on GPS distance.
 */
export function SendScreen() {
  const { state, dispatch } = useAppContext();
  const { coordinates, error: locationError, isLoading: locationLoading } = useLocation();

  const [message, setMessage] = useState('');
  const [selectedFriend, setSelectedFriend] = useState<string | null>(null);
  const [birdId, setBirdId] = useState<BirdId>(DEFAULT_BIRD_ID);
  const [isSending, setIsSending] = useState(false);

  // For demo: mock recipient locations (replace with real flock data from Firebase)
  const mockFlock = [
    { id: 'friend_1', name: 'Alice', location: { latitude: 40.7128, longitude: -74.006 } },
    { id: 'friend_2', name: 'Bob', location: { latitude: 51.5074, longitude: -0.1278 } },
    { id: 'friend_3', name: 'Charlie', location: { latitude: 35.6762, longitude: 139.6503 } },
  ];

  const selectedMember = mockFlock.find((f) => f.id === selectedFriend);
  const selectedBird = getBird(birdId);

  // Calculate preview info — recomputes whenever the bird or recipient changes
  const previewInfo = coordinates && selectedMember
    ? (() => {
        const dist = calculateDistanceKm(coordinates, selectedMember.location);
        const timeMs = calculateTravelTimeMs(dist, selectedBird.baseSpeedKmh);
        return { distance: dist, timeMs };
      })()
    : null;

  async function handleSend() {
    if (!coordinates) {
      Alert.alert('Location needed', 'We need your GPS location to send a pigeon.');
      return;
    }
    if (!selectedMember) {
      Alert.alert('Pick a friend', 'Select someone from your flock to send to.');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Empty scroll', 'Your pigeon needs a message to carry!');
      return;
    }

    setIsSending(true);

    try {
      const flight = createFlight(
        state.currentUser?.id || 'me',
        selectedMember.id,
        message.trim(),
        coordinates,
        selectedMember.location,
        birdId
      );

      dispatch({ type: 'ADD_FLIGHT', payload: flight });

      // Show result
      if (flight.status === 'lost') {
        Alert.alert(
          '💀 Oh no!',
          `${flight.pigeonName} the ${selectedBird.name} took off but immediately got distracted by breadcrumbs. Your message is lost forever.`,
          [{ text: 'Pour one out', onPress: () => {} }]
        );
      } else {
        Alert.alert(
          '🕊️ Pigeon launched!',
          `${flight.pigeonName} the ${selectedBird.name} is on the way to ${selectedMember.name}!\n\n` +
          `Distance: ${formatDistance(flight.distanceKm)}\n` +
          `Speed: ${flight.actualSpeedKmh} km/h\n` +
          `ETA: ${formatDuration(flight.estimatedArrivalAt - flight.departedAt)}`,
          [{ text: 'Godspeed', onPress: () => {} }]
        );
      }

      setMessage('');
      setSelectedFriend(null);
    } catch (err) {
      Alert.alert('Error', 'Something went wrong launching your pigeon.');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <Text style={styles.title}>Send a Pigeon</Text>
        <Text style={styles.subtitle}>
          {locationLoading
            ? 'Finding your rooftop...'
            : locationError
            ? locationError
            : 'Choose a friend, pick a bird, write your message.'}
        </Text>

        {/* Friend Picker */}
        <Text style={styles.label}>CHOOSE FROM YOUR FLOCK</Text>
        <View style={styles.flockList}>
          {mockFlock.map((friend) => (
            <TouchableOpacity
              key={friend.id}
              style={[
                styles.flockChip,
                selectedFriend === friend.id && styles.flockChipSelected,
              ]}
              onPress={() => setSelectedFriend(friend.id)}
            >
              <Text
                style={[
                  styles.flockChipText,
                  selectedFriend === friend.id && styles.flockChipTextSelected,
                ]}
              >
                {friend.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bird Picker */}
        <Text style={styles.label}>CHOOSE YOUR BIRD</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.birdList}
        >
          {BIRDS.map((bird) => {
            const isSelected = bird.id === birdId;
            return (
              <TouchableOpacity
                key={bird.id}
                style={[styles.birdCard, isSelected && styles.birdCardSelected]}
                onPress={() => setBirdId(bird.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.birdEmoji}>{bird.emoji}</Text>
                <Text
                  style={[styles.birdName, isSelected && styles.birdTextSelected]}
                  numberOfLines={2}
                >
                  {bird.name}
                </Text>
                <Text style={[styles.birdSpeed, isSelected && styles.birdTextSelected]}>
                  {bird.baseSpeedKmh} km/h
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Flight Preview */}
        {previewInfo && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>✈️ Flight Preview</Text>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Bird</Text>
              <Text style={styles.previewValue}>
                {selectedBird.emoji} {selectedBird.name}
              </Text>
            </View>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Cruising speed</Text>
              <Text style={styles.previewValue}>
                {formatSpeed(selectedBird.baseSpeedKmh)}
              </Text>
            </View>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Distance</Text>
              <Text style={styles.previewValue}>
                {formatDistance(previewInfo.distance)}
              </Text>
            </View>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Est. flight time</Text>
              <Text style={styles.previewValue}>
                ~{formatDuration(previewInfo.timeMs)}
              </Text>
            </View>
            <Text style={styles.previewTagline}>{selectedBird.tagline}</Text>
            <Text style={styles.previewNote}>
              Speed varies ±25%. There's a 0.2% chance your pigeon gets lost.
            </Text>
          </View>
        )}

        {/* Message Input */}
        <Text style={styles.label}>YOUR MESSAGE</Text>
        <TextInput
          style={styles.messageInput}
          value={message}
          onChangeText={setMessage}
          placeholder="Dear friend, by the time this pigeon reaches you..."
          placeholderTextColor={colors.inkFaded}
          multiline
          maxLength={500}
          textAlignVertical="top"
        />
        <Text style={styles.charCount}>{message.length}/500</Text>

        {/* Send Button */}
        <TouchableOpacity
          style={[
            styles.sendButton,
            (!message.trim() || !selectedFriend || isSending) && styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          disabled={!message.trim() || !selectedFriend || isSending}
          activeOpacity={0.8}
        >
          <Text style={styles.sendButtonText}>
            {isSending ? 'Releasing pigeon...' : '🕊️ Release Pigeon'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.parchment,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySmall,
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  flockList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  flockChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.parchmentDark,
  },
  flockChipSelected: {
    borderColor: colors.seal,
    backgroundColor: colors.seal,
  },
  flockChipText: {
    ...typography.body,
    fontWeight: '500',
  },
  flockChipTextSelected: {
    color: colors.white,
  },
  birdList: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingRight: spacing.lg,
  },
  birdCard: {
    width: 112,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.parchmentDark,
    alignItems: 'center',
  },
  birdCardSelected: {
    borderColor: colors.seal,
    backgroundColor: colors.seal,
  },
  birdEmoji: {
    fontSize: 30,
    marginBottom: spacing.xs,
  },
  birdName: {
    ...typography.bodySmall,
    color: colors.ink,
    fontWeight: '600',
    textAlign: 'center',
  },
  birdSpeed: {
    ...typography.caption,
    marginTop: 2,
  },
  birdTextSelected: {
    color: colors.white,
  },
  previewCard: {
    backgroundColor: colors.parchmentDark,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewTitle: {
    ...typography.h3,
    marginBottom: spacing.sm,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  previewLabel: {
    ...typography.bodySmall,
  },
  previewValue: {
    ...typography.body,
    fontWeight: '600',
  },
  previewTagline: {
    ...typography.bodySmall,
    fontStyle: 'italic',
    marginTop: spacing.sm,
  },
  previewNote: {
    ...typography.caption,
    fontStyle: 'italic',
    marginTop: spacing.xs,
  },
  messageInput: {
    backgroundColor: colors.parchmentDark,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 140,
    ...typography.body,
    lineHeight: 24,
  },
  charCount: {
    ...typography.caption,
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  sendButton: {
    backgroundColor: colors.seal,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.lg,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 3,
  },
  sendButtonDisabled: {
    backgroundColor: colors.inkFaded,
    opacity: 0.6,
  },
  sendButtonText: {
    ...typography.h3,
    color: colors.white,
  },
});
