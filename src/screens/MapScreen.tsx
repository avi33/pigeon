import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useAppContext } from '../context/AppContext';
import { getFlightProgress, interpolatePosition } from '../utils/pigeon';
import { colors, spacing, typography } from '../utils/theme';
import { Coordinates } from '../types';

const { width, height } = Dimensions.get('window');

/**
 * Map Screen — live pigeon tracking.
 * Shows all in-flight pigeons on a real map with
 * their flight paths and current positions.
 */
export function MapScreen() {
  const { state } = useAppContext();
  const [pigeonPositions, setPigeonPositions] = useState<
    Map<string, { position: Coordinates; progress: number; name: string }>
  >(new Map());

  const activeFlights = state.flights.filter(
    (f) => f.status === 'in_flight'
  );

  // Update pigeon positions every second
  useEffect(() => {
    if (activeFlights.length === 0) return;

    function updatePositions() {
      const positions = new Map<
        string,
        { position: Coordinates; progress: number; name: string }
      >();

      activeFlights.forEach((flight) => {
        const { currentPosition, progress } = getFlightProgress(flight);
        positions.set(flight.id, {
          position: currentPosition,
          progress,
          name: flight.pigeonName,
        });
      });

      setPigeonPositions(positions);
    }

    updatePositions();
    const interval = setInterval(updatePositions, 1000);

    return () => clearInterval(interval);
  }, [state.flights]);

  if (activeFlights.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>🗺️</Text>
        <Text style={styles.emptyTitle}>No pigeons in the sky</Text>
        <Text style={styles.emptySubtitle}>
          Send a message to see your pigeons{'\n'}flying across the map in real time.
        </Text>
      </View>
    );
  }

  // Calculate initial map region to fit all flights
  const allPoints = activeFlights.flatMap((f) => [
    f.senderLocation,
    f.recipientLocation,
  ]);
  const avgLat = allPoints.reduce((sum, p) => sum + p.latitude, 0) / allPoints.length;
  const avgLon = allPoints.reduce((sum, p) => sum + p.longitude, 0) / allPoints.length;

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: avgLat,
          longitude: avgLon,
          latitudeDelta: 40,
          longitudeDelta: 40,
        }}
      >
        {activeFlights.map((flight) => {
          const pigeonData = pigeonPositions.get(flight.id);

          return (
            <React.Fragment key={flight.id}>
              {/* Flight path line */}
              <Polyline
                coordinates={[flight.senderLocation, flight.recipientLocation]}
                strokeColor={colors.inkFaded}
                strokeWidth={1.5}
                lineDashPattern={[8, 6]}
              />

              {/* Sender marker */}
              <Marker
                coordinate={flight.senderLocation}
                title="Origin"
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View style={styles.endpointMarker}>
                  <Text style={styles.endpointText}>📤</Text>
                </View>
              </Marker>

              {/* Recipient marker */}
              <Marker
                coordinate={flight.recipientLocation}
                title="Destination"
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View style={styles.endpointMarker}>
                  <Text style={styles.endpointText}>📥</Text>
                </View>
              </Marker>

              {/* Pigeon marker (animated position) */}
              {pigeonData && (
                <Marker
                  coordinate={pigeonData.position}
                  title={pigeonData.name}
                  description={`${Math.round(pigeonData.progress * 100)}% complete`}
                  anchor={{ x: 0.5, y: 0.5 }}
                >
                  <View style={styles.pigeonMarker}>
                    <Text style={styles.pigeonEmoji}>🐦</Text>
                    <Text style={styles.pigeonLabel}>{pigeonData.name}</Text>
                  </View>
                </Marker>
              )}
            </React.Fragment>
          );
        })}
      </MapView>

      {/* Flight count overlay */}
      <View style={styles.overlay}>
        <Text style={styles.overlayText}>
          {activeFlights.length} pigeon{activeFlights.length === 1 ? '' : 's'} in flight
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width,
    height,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: colors.parchment,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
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
  pigeonMarker: {
    alignItems: 'center',
  },
  pigeonEmoji: {
    fontSize: 24,
  },
  pigeonLabel: {
    backgroundColor: colors.parchment,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 10,
    fontWeight: '600',
    color: colors.ink,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  endpointMarker: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  endpointText: {
    fontSize: 20,
  },
  overlay: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    backgroundColor: colors.parchment,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 3,
  },
  overlayText: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
});
