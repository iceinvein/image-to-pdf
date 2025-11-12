# Image to PDF

Convert images to PDF instantly with a privacy-first mobile app. No tracking, no data collection, no internet required.

## Features

✨ **Core Features**

- 📸 Convert images to PDF with one tap
- 🎨 Batch convert multiple images at once
- 🎛️ Adjust PDF quality and compression settings
- 💾 Save PDFs directly to your photo library
- 🌓 Light and dark mode support
- ⚡ Fast local processing - no internet needed

🔒 **Privacy First**

- No data collection or tracking
- No analytics or crash reporting
- No third-party services
- All processing happens locally on your device
- See [PRIVACY.md](PRIVACY.md) for details

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **PDF Generation**: pdf-lib
- **Image Processing**: expo-image-manipulator
- **Navigation**: React Navigation
- **State Management**: React Context
- **Styling**: React Native StyleSheet
- **Code Quality**: Biome

## Getting Started

### Prerequisites

- **Bun** 1.0+ (JavaScript runtime and package manager)
- Expo CLI: `bun install -g expo-cli`
- iOS: Xcode (for iOS development)
- Android: Android Studio (for Android development)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd image-to-pdf

# Install dependencies with Bun
bun install

# Start development server
bun start
```

### Development

```bash
# Run on iOS simulator
bun run ios

# Run on Android emulator
bun run android

# Run on web
bun start

# Lint and format code
bun run lint
```

## Project Structure

```
src/
├── components/        # React components
├── contexts/         # React Context providers (Theme, AppState)
├── hooks/            # Custom React hooks
├── utils/            # Utility functions
└── config/           # Configuration files

assets/              # App icons and splash screens
ios/                 # iOS native code
android/             # Android native code
store-metadata/      # App Store and Google Play metadata
```

## Building for Release

### iOS

```bash
bun run build:ios
bun run submit:ios
```

### Android

```bash
bun run build:android
bun run submit:android
```

See [RELEASE_GUIDE.md](RELEASE_GUIDE.md) for detailed release instructions.

## Scripts

| Command                  | Description                         |
| ------------------------ | ----------------------------------- |
| `bun start`              | Start Expo development server       |
| `bun run ios`            | Run on iOS simulator                |
| `bun run android`        | Run on Android emulator             |
| `bun run lint`           | Lint and format code with Biome     |
| `bun run build:ios`      | Build for iOS with EAS              |
| `bun run build:android`  | Build for Android with EAS          |
| `bun run build:all`      | Build for both platforms            |
| `bun run submit:ios`     | Submit iOS build to App Store       |
| `bun run submit:android` | Submit Android build to Google Play |

## Permissions

### iOS

- Photo Library Access (read images)
- Photo Library Add-Only (save PDFs)

### Android

- Read External Storage
- Write External Storage
- Read Media Images

## Documentation

- **[PRIVACY.md](PRIVACY.md)** - Privacy policy and data practices
- **[RELEASE_GUIDE.md](RELEASE_GUIDE.md)** - Detailed release instructions
- **[RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md)** - Pre-release checklist

## Contributing

Contributions are welcome! Please ensure code follows the project's style guide and passes linting.

```bash
bun run lint
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.
