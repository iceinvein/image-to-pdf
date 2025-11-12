# Image to PDF - App Store Release Guide

## Pre-Release Checklist

### 1. Setup Configuration Files

- [x] `eas.json` - EAS build and submit configuration
- [x] `fastlane/Appfile` - iOS app identifier and credentials
- [x] `fastlane/Fastfile` - Fastlane lanes for uploading metadata/screenshots
- [x] `app.json` - Updated with iOS/Android build numbers and permissions
- [x] `package.json` - Added build and submit scripts

### 2. Update Required Information

**In `app.json`:**
- [ ] Replace `YOUR_EAS_PROJECT_ID` with your actual EAS project ID
  ```bash
  eas project:info  # Get your project ID
  ```

**In `fastlane/Appfile`:**
- [ ] Uncomment and add your Apple ID email
- [ ] Add your Team ID (find in Apple Developer portal)
- [ ] Add iTunes Connect Team ID if different

**In `store-metadata/ios/review_information/`:**
- [ ] Update `first_name.txt` with your name
- [ ] Update `last_name.txt` with your name
- [ ] Update `email_address.txt` with your contact email
- [ ] Update `phone_number.txt` with your phone number
- [ ] Update `demo_user.txt` and `demo_password.txt` if needed

**In `store-metadata/ios/en-US/`:**
- [ ] Update `privacy_url.txt` with your privacy policy URL
- [ ] Update `support_url.txt` with your support URL

### 3. Prepare Screenshots

Add screenshots to `screenshots/en-US/`:
- iPhone screenshots (6 recommended)
- iPad screenshots (optional but recommended)

Screenshot dimensions:
- iPhone 6.7": 1284 x 2778 px
- iPad Pro 12.9": 2048 x 2732 px

### 4. Build for Production

```bash
# Build for iOS
npm run build:ios

# Build for Android
npm run build:android

# Build for both
npm run build:all
```

Monitor the build at: https://expo.dev/accounts/iceinvein/projects/image-to-pdf/builds

### 5. Upload Metadata & Screenshots

```bash
# Install fastlane (if not already installed)
sudo gem install fastlane

# Upload iOS metadata and screenshots
cd ~/Documents/workspace/image-to-pdf
fastlane ios upload_all

# Upload Android metadata
fastlane android upload_all
```

### 6. Submit to App Stores

```bash
# Submit iOS build to App Store
npm run submit:ios

# Submit Android build to Google Play
npm run submit:android
```

### 7. Complete App Store Connect Setup

1. Go to https://appstoreconnect.apple.com
2. Select your app
3. Complete:
   - [ ] App Privacy details
   - [ ] Pricing & Availability
   - [ ] App Review Information
   - [ ] Version Release Notes
4. Submit for review

### 8. Complete Google Play Console Setup

1. Go to https://play.google.com/console
2. Select your app
3. Complete:
   - [ ] Content rating questionnaire
   - [ ] Target audience
   - [ ] Pricing & distribution
   - [ ] Release notes
4. Submit for review

## Fastlane Commands

### iOS

```bash
fastlane ios upload_screenshots    # Upload screenshots only
fastlane ios upload_metadata       # Upload metadata only
fastlane ios upload_all            # Upload both
fastlane ios download_screenshots  # Download existing
fastlane ios download_metadata     # Download existing
```

### Android

```bash
fastlane android upload_screenshots  # Upload screenshots and metadata
fastlane android upload_metadata     # Upload metadata only
fastlane android upload_all          # Upload both
fastlane android download_metadata   # Download existing
```

## App Information

- **App Name:** Image to PDF
- **iOS Bundle ID:** com.iceinvein.imagetopdf
- **Android Package:** com.iceinvein.imagetopdf
- **Version:** 1.0.0
- **Category:** Productivity
- **Age Rating:** 4+

## Troubleshooting

### Build Issues
- Check EAS build logs: `eas build:list`
- Verify credentials: `eas credentials`

### Fastlane Issues
- Ensure App Store Connect credentials are set up
- Run: `fastlane ios upload_metadata` to test connection

### Submission Issues
- Check app review guidelines
- Verify all required metadata is complete
- Review app privacy policy requirements

## Resources

- [EAS Documentation](https://docs.expo.dev/eas/)
- [Fastlane Documentation](https://docs.fastlane.tools/)
- [App Store Connect](https://appstoreconnect.apple.com)
- [Google Play Console](https://play.google.com/console)

