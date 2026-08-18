# 🕊️ Pigeon Post

**Send messages the old-fashioned way — by bird.**

A cross-platform (iOS + Android) messaging app where your texts are carried by virtual carrier pigeons. Messages travel at real pigeon speed (~110 mph) based on the actual GPS distance between sender and recipient. A text across town arrives in seconds. A message across the ocean? Days.

> Not every pigeon makes it. There's a 0.2% chance yours gets lost forever.

## Features

- **GPS-based delivery** — Flight time calculated from real-world distance using the Haversine formula
- **Live pigeon tracking** — Watch your bird fly across a real map in real time
- **Pick your bird** — Five real species with real cruising speeds, from a 320 km/h peregrine falcon to a 50 km/h barn swallow
- **Speed variance** — Every bird flies at its cruising speed ±25%, so arrival is always approximate
- **Pigeon mortality** — 0.2% chance your pigeon gets distracted and your message is lost forever
- **The Aviary** — Your message inbox, pigeon-style
- **Your Flock** — Friend list management
- **Parchment UI** — Old-world aesthetic with warm, aged tones

## Tech Stack

- **React Native** + **Expo** — Cross-platform iOS & Android
- **TypeScript** — Type-safe throughout
- **React Navigation** — Tab + stack navigation
- **React Native Maps** — Live pigeon tracking
- **Firebase** — Auth, Firestore, Realtime Database (backend)
- **Expo Location** — GPS for distance calculation

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19.4+ (React Native 0.81 requires it)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- A Firebase project ([create one free](https://console.firebase.google.com/))

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/pigeon-post.git
cd pigeon-post
npm install
```

### 2. Configure Firebase

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com/)
2. Enable **Authentication** (Email/Password or Anonymous)
3. Enable **Cloud Firestore**
4. Enable **Realtime Database**
5. Copy your config into `src/utils/firebase.ts`

### 3. Run

```bash
# Start Expo dev server
npx expo start

# Run on specific platform
npx expo start --android
npx expo start --ios
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

## Project Structure

```
pigeon-post/
├── App.tsx                    # Entry point, navigation setup
├── app.json                   # Expo configuration
├── package.json
├── assets/                    # App icon, adaptive icon, splash mark
├── src/
│   ├── components/
│   │   └── PigeonCard.tsx     # Flight status card with progress bar
│   ├── context/
│   │   └── AppContext.tsx      # Global state (useReducer)
│   ├── hooks/
│   │   └── useLocation.ts     # GPS location hook
│   ├── screens/
│   │   ├── AviaryScreen.tsx   # Message inbox
│   │   ├── SendScreen.tsx     # Compose & send
│   │   ├── MapScreen.tsx      # Live pigeon tracking map
│   │   └── FlockScreen.tsx    # Friend management
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces
│   └── utils/
│       ├── pigeon.ts          # Core flight mechanics
│       ├── birds.ts           # Bird species catalog & speeds
│       ├── firebase.ts        # Firebase config (scaffolding — not yet wired up)
│       └── theme.ts           # Colors, typography, spacing
└── README.md
```

## Core Mechanics (src/utils/pigeon.ts)

| Mechanic | Detail |
|---|---|
| Base speed | Set by the chosen bird (see below); homing pigeon 177 km/h (110 mph) is the default |
| Speed variance | ±25% per flight |
| Distance | Haversine great-circle calculation |
| Lost chance | 0.2% per flight |
| Position tracking | Spherical interpolation along flight path |

### Birds (src/utils/birds.ts)

| Bird | Cruising speed | Notes |
|---|---|---|
| 🦅 Peregrine Falcon | 320 km/h | The fastest animal alive |
| 🕊️ Homing Pigeon | 177 km/h | The classic, and the default |
| 🦢 Albatross | 127 km/h | Crosses oceans without flapping |
| 🦤 Ostrich | 70 km/h | Cannot fly. Runs the whole way |
| 🐦 Barn Swallow | 50 km/h | In no particular hurry |

Speed is the only stat that varies by species — the ±25% variance and the 0.2% lost chance are
global. Add or retune a bird by editing the `BIRDS` array in `src/utils/birds.ts`; nothing else
needs to change.

## Roadmap

- [ ] Firebase authentication (sign up / log in)
- [ ] Real-time message sync via Firestore
- [ ] Push notifications when a pigeon arrives
- [x] Multiple bird types with different speeds
- [ ] Weather effects on flight time
- [ ] Pigeon graveyard (memorial for lost birds)
- [ ] Message encryption (wax seal mode)
- [ ] Achievements & stats (distance flown, pigeons lost)
- [ ] Bird naming & customization
- [ ] Sound effects (cooing, wing flaps)

## Ideas for Making It Your Own

- **Weather system** — Rain slows pigeons, tailwinds speed them up
- **Per-bird reliability** — Bird species now set speed; give each one its own loss rate and range too (a swallow gets distracted; an albatross can't be stopped)
- **Night mode** — Pigeons rest at night, resuming at dawn
- **Flock leaderboard** — Who's sent the most pigeons?
- **Message in a bottle** — Random delivery to a stranger

## License

MIT — do whatever you want with it.

---

*Built with ❤️ and a healthy disrespect for instant messaging.*
