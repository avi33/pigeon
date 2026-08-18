import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { User, PigeonFlight, Conversation, FlockMember } from '../types';

// ── State Shape ──

interface AppState {
  currentUser: User | null;
  flights: PigeonFlight[];
  conversations: Conversation[];
  flock: FlockMember[];
  isLoading: boolean;
}

const initialState: AppState = {
  currentUser: null,
  flights: [],
  conversations: [],
  flock: [],
  isLoading: false,
};

// ── Actions ──

type Action =
  | { type: 'SET_USER'; payload: User }
  | { type: 'ADD_FLIGHT'; payload: PigeonFlight }
  | { type: 'UPDATE_FLIGHT'; payload: { id: string; updates: Partial<PigeonFlight> } }
  | { type: 'SET_FLIGHTS'; payload: PigeonFlight[] }
  | { type: 'SET_CONVERSATIONS'; payload: Conversation[] }
  | { type: 'ADD_FLOCK_MEMBER'; payload: FlockMember }
  | { type: 'SET_FLOCK'; payload: FlockMember[] }
  | { type: 'SET_LOADING'; payload: boolean };

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, currentUser: action.payload };

    case 'ADD_FLIGHT':
      return { ...state, flights: [action.payload, ...state.flights] };

    case 'UPDATE_FLIGHT':
      return {
        ...state,
        flights: state.flights.map((f) =>
          f.id === action.payload.id ? { ...f, ...action.payload.updates } : f
        ),
      };

    case 'SET_FLIGHTS':
      return { ...state, flights: action.payload };

    case 'SET_CONVERSATIONS':
      return { ...state, conversations: action.payload };

    case 'ADD_FLOCK_MEMBER':
      return { ...state, flock: [...state.flock, action.payload] };

    case 'SET_FLOCK':
      return { ...state, flock: action.payload };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    default:
      return state;
  }
}

// ── Context ──

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
}>({ state: initialState, dispatch: () => {} });

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
