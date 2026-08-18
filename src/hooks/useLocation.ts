import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { Coordinates } from '../types';

interface LocationState {
  coordinates: Coordinates | null;
  error: string | null;
  isLoading: boolean;
}

/**
 * Hook to get and watch the user's GPS location.
 * Requests permissions automatically on mount.
 */
export function useLocation(watch = false): LocationState {
  const [state, setState] = useState<LocationState>({
    coordinates: null,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    async function startLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
          setState({
            coordinates: null,
            error: 'Location permission denied. Pigeon Post needs your location to calculate flight distances.',
            isLoading: false,
          });
          return;
        }

        // Get initial position
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        setState({
          coordinates: {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          },
          error: null,
          isLoading: false,
        });

        // Optionally watch for changes
        if (watch) {
          subscription = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.Balanced,
              distanceInterval: 100, // update every 100m
            },
            (loc) => {
              setState((prev) => ({
                ...prev,
                coordinates: {
                  latitude: loc.coords.latitude,
                  longitude: loc.coords.longitude,
                },
              }));
            }
          );
        }
      } catch (err) {
        setState({
          coordinates: null,
          error: 'Could not get location. Please enable GPS.',
          isLoading: false,
        });
      }
    }

    startLocation();

    return () => {
      subscription?.remove();
    };
  }, [watch]);

  return state;
}
