import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { PigeonFlight } from '../types';
import { getFlightProgress, formatDuration, formatDistance } from '../utils/pigeon';
import { getBird } from '../utils/birds';
import { colors, spacing, borderRadius, typography } from '../utils/theme';

interface Props {
  flight: PigeonFlight;
  onPress?: (flight: PigeonFlight) => void;
  showRecipient?: boolean;
}

export function PigeonCard({ flight, onPress, showRecipient = true }: Props) {
  const [progress, setProgress] = useState(getFlightProgress(flight));
  const bird = getBird(flight.birdId);

  // Update progress every second while in flight
  useEffect(() => {
    if (flight.status === 'lost' || progress.status === 'delivered') return;

    const interval = setInterval(() => {
      setProgress(getFlightProgress(flight));
    }, 1000);

    return () => clearInterval(interval);
  }, [flight]);

  const statusConfig = {
    preparing: { emoji: '📝', label: 'Preparing', color: colors.inkFaded },
    in_flight: { emoji: '🕊️', label: 'In Flight', color: colors.inFlight },
    delivered: { emoji: '📬', label: 'Delivered', color: colors.delivered },
    lost:      { emoji: '💀', label: 'Lost', color: colors.lost },
  };

  const config = statusConfig[progress.status] || statusConfig[flight.status];

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress?.(flight)}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      {/* Header row */}
      <View style={styles.header}>
        <Text style={styles.emoji}>{config.emoji}</Text>
        <View style={styles.headerText}>
          <Text style={styles.pigeonName}>{flight.pigeonName}</Text>
          <Text style={[styles.status, { color: config.color }]}>
            {bird.name} · {config.label}
          </Text>
        </View>
        <Text style={styles.distance}>
          {formatDistance(flight.distanceKm)}
        </Text>
      </View>

      {/* Message preview */}
      <Text style={styles.message} numberOfLines={2}>
        {flight.message}
      </Text>

      {/* Progress bar */}
      {progress.status === 'in_flight' && (
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressBar,
                { width: `${Math.round(progress.progress * 100)}%` },
              ]}
            />
            <Text style={[styles.progressBird, { left: `${Math.max(0, progress.progress * 100 - 3)}%` }]}>
              🐦
            </Text>
          </View>
          <Text style={styles.eta}>
            {formatDuration(progress.remainingMs)} remaining
          </Text>
        </View>
      )}

      {/* Lost message */}
      {progress.status === 'lost' && (
        <Text style={styles.lostMessage}>
          {flight.pigeonName} got distracted and never arrived. Your message is gone forever. 🪦
        </Text>
      )}

      {/* Speed info */}
      <Text style={styles.speedInfo}>
        {bird.emoji} Flying at {flight.actualSpeedKmh} km/h
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.parchmentDark,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  emoji: {
    fontSize: 28,
    marginRight: spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  pigeonName: {
    ...typography.h3,
  },
  status: {
    ...typography.caption,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  distance: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
  message: {
    ...typography.body,
    marginBottom: spacing.sm,
    fontStyle: 'italic',
  },
  progressContainer: {
    marginBottom: spacing.xs,
  },
  progressTrack: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'visible',
    position: 'relative',
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.inFlight,
    borderRadius: 4,
  },
  progressBird: {
    position: 'absolute',
    top: -10,
    fontSize: 16,
  },
  eta: {
    ...typography.caption,
    marginTop: spacing.xs,
    textAlign: 'right',
  },
  lostMessage: {
    ...typography.bodySmall,
    color: colors.lost,
    fontStyle: 'italic',
    marginBottom: spacing.xs,
  },
  speedInfo: {
    ...typography.caption,
    textAlign: 'right',
  },
});
