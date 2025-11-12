# Image to PDF - App Store Release Setup

Your app is now ready for release! This document provides an overview of what's been set up.

## 📦 What's Been Created

### Configuration Files

- **`eas.json`** - EAS build and submit configuration
- **`fastlane/Appfile`** - iOS app credentials (needs your Apple ID & Team ID)
- **`fastlane/Fastfile`** - Fastlane automation for uploading metadata/screenshots
- **`app.json`** - Updated with iOS/Android build numbers and permissions
- **`package.json`** - Added build and submit npm scripts

### Store Metadata

- **`store-metadata/ios/`** - Complete iOS App Store metadata structure
- **`store-metadata/android/`** - Complete Google Play metadata structure

### Documentation

- **`RELEASE_GUIDE.md`** - Comprehensive step-by-step release guide
- **`RELEASE_CHECKLIST.md`** - Quick reference checklist
- **`QUICK_START.sh`** - Interactive script to guide you through release
- **`SETUP_SUMMARY.txt`** - Summary of what was created
- **`RELEASE_SETUP_COMPARISON.md`** - Comparison with true-compass setup

## 🚀 Quick Start (3 Steps)

### 1. Configure Your Credentials

```bash
# Get your EAS Project ID
eas project:info

# Update app.json with your EAS Project ID
# Update fastlane/Appfile with your Apple ID and Team ID
# Update store-metadata URLs and contact info
```

### 2. Add Screenshots

Place screenshots in `screenshots/en-US/`:

- iPhone screenshots (6 recommended)
- iPad screenshots (optional)

### 3. Build & Submit

```bash
# Build for both platforms
npm run build:all

# Upload metadata and screenshots
fastlane ios upload_all
fastlane android upload_all

# Submit to app stores
npm run submit:ios
npm run submit:android
```

## 📋 Detailed Workflow

### Phase 1: Setup (15 minutes)

1. Get EAS Project ID: `eas project:info`
2. Update `app.json` with your EAS Project ID
3. Update `fastlane/Appfile` with Apple ID and Team ID
4. Update store metadata files with your information
5. Add screenshots to `screenshots/en-US/`

### Phase 2: Build (15-20 minutes)

```bash
npm run build:ios      # Build for iOS
npm run build:android  # Build for Android
```

Monitor builds at: <https://expo.dev/accounts/iceinvein/projects/image-to-pdf/builds>

### Phase 3: Upload (5 minutes)

```bash
fastlane ios upload_all      # Upload iOS metadata & screenshots
fastlane android upload_all  # Upload Android metadata
```

### Phase 4: Submit (2 minutes)

```bash
npm run submit:ios      # Submit iOS build to App Store
npm run submit:android  # Submit Android build to Google Play
```

### Phase 5: App Store Setup (30 minutes)

**App Store Connect:**

- Complete App Privacy details
- Set pricing & availability
- Add app review information
- Submit for review

**Google Play Console:**

- Complete content rating questionnaire
- Set target audience
- Set pricing & distribution
- Submit for review

## 🔧 Available Commands

### Build Commands

```bash
npm run build:ios       # Build for iOS only
npm run build:android   # Build for Android only
npm run build:all       # Build for both platforms
```

### Submit Commands

```bash
npm run submit:ios      # Submit latest iOS build
npm run submit:android  # Submit latest Android build
```

### Fastlane Commands

```bash
# iOS
fastlane ios upload_screenshots    # Upload screenshots only
fastlane ios upload_metadata       # Upload metadata only
fastlane ios upload_all            # Upload both
fastlane ios download_screenshots  # Download existing
fastlane ios download_metadata     # Download existing

# Android
fastlane android upload_screenshots  # Upload screenshots and metadata
fastlane android upload_metadata     # Upload metadata only
fastlane android upload_all          # Upload both
fastlane android download_metadata   # Download existing
```

### EAS Commands

```bash
eas project:info        # Get project information
eas build:list          # View build history
eas credentials         # Manage credentials
```

## 📁 Directory Structure

```
image-to-pdf/
├── eas.json                          # EAS configuration
├── app.json                          # Expo app configuration (UPDATED)
├── package.json                      # npm scripts (UPDATED)
├── fastlane/
│   ├── Appfile                       # iOS credentials
│   └── Fastfile                      # Fastlane lanes
├── store-metadata/
│   ├── ios/
│   │   ├── en-US/                    # iOS metadata
│   │   ├── review_information/       # Review contact info
│   │   └── age_rating_config.json    # Age rating
│   └── android/
│       └── en-US/                    # Android metadata
├── screenshots/
│   └── en-US/                        # Add screenshots here
├── RELEASE_GUIDE.md                  # Comprehensive guide
├── RELEASE_CHECKLIST.md              # Quick checklist
├── QUICK_START.sh                    # Interactive script
└── README_RELEASE.md                 # This file
```

## ✅ Pre-Release Checklist

- [ ] EAS Project ID obtained and added to `app.json`
- [ ] Apple ID and Team ID added to `fastlane/Appfile`
- [ ] Store metadata reviewed and customized
- [ ] Privacy policy URL added
- [ ] Support URL added
- [ ] Contact information updated
- [ ] Screenshots added to `screenshots/en-US/`
- [ ] App builds successfully: `npm run build:all`
- [ ] Metadata uploads successfully: `fastlane ios upload_all`
- [ ] Builds submit successfully: `npm run submit:ios`

## 🔗 Resources

- [EAS Documentation](https://docs.expo.dev/eas/)
- [Fastlane Documentation](https://docs.fastlane.tools/)
- [App Store Connect](https://appstoreconnect.apple.com)
- [Google Play Console](https://play.google.com/console)
- [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play Policies](https://play.google.com/about/developer-content-policy/)

## 📞 Support

If you encounter issues:

1. Check `RELEASE_GUIDE.md` for detailed troubleshooting
2. Review EAS build logs: `eas build:list`
3. Check fastlane credentials: `eas credentials`
4. Consult the official documentation links above

## 🎯 App Information

- **App Name:** Image to PDF
- **iOS Bundle ID:** com.iceinvein.imagetopdf
- **Android Package:** com.iceinvein.imagetopdf
- **Version:** 1.0.0
- **Category:** Productivity
- **Age Rating:** 4+

---

**Setup completed on:** November 12, 2024
**Based on:** true-compass release configuration
**Status:** Ready for configuration and release
