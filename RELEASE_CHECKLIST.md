# Image to PDF - Release Checklist

## Configuration Setup
- [ ] Get EAS Project ID: `eas project:info`
- [ ] Update `app.json` - Replace `YOUR_EAS_PROJECT_ID`
- [ ] Update `fastlane/Appfile` - Add Apple ID and Team ID
- [ ] Update `store-metadata/ios/review_information/` - Add contact details
- [ ] Update `store-metadata/ios/en-US/privacy_url.txt` - Add privacy policy URL
- [ ] Update `store-metadata/ios/en-US/support_url.txt` - Add support URL

## Screenshots
- [ ] Add iPhone screenshots to `screenshots/en-US/` (6 recommended)
- [ ] Add iPad screenshots (optional)
- [ ] Verify screenshot dimensions:
  - iPhone 6.7": 1284 x 2778 px
  - iPad Pro 12.9": 2048 x 2732 px

## Metadata Review
- [ ] App name: "Image to PDF"
- [ ] Description: Accurate and compelling
- [ ] Keywords: Relevant and searchable
- [ ] Category: Productivity
- [ ] Age rating: 4+
- [ ] Privacy policy: Valid URL
- [ ] Support URL: Valid URL

## Build & Submit
- [ ] Run: `npm run build:ios`
- [ ] Run: `npm run build:android`
- [ ] Wait for builds to complete (check https://expo.dev)
- [ ] Run: `fastlane ios upload_all`
- [ ] Run: `fastlane android upload_all`
- [ ] Run: `npm run submit:ios`
- [ ] Run: `npm run submit:android`

## App Store Connect
- [ ] Complete App Privacy details
- [ ] Set pricing & availability
- [ ] Add app review information
- [ ] Add version release notes
- [ ] Submit for review

## Google Play Console
- [ ] Complete content rating questionnaire
- [ ] Set target audience
- [ ] Set pricing & distribution
- [ ] Add release notes
- [ ] Submit for review

## Post-Submission
- [ ] Monitor app review status
- [ ] Respond to any review feedback
- [ ] Prepare for app launch
- [ ] Plan marketing/announcement

## Version Bumping (for future releases)
- [ ] Update `version` in `app.json`
- [ ] Update `buildNumber` in `app.json` (iOS)
- [ ] Update `versionCode` in `app.json` (Android)
- [ ] Update release notes in `store-metadata/`
- [ ] Rebuild and resubmit

## Useful Commands
```bash
# Check EAS project
eas project:info

# View build history
eas build:list

# Check credentials
eas credentials

# Build iOS
npm run build:ios

# Build Android
npm run build:android

# Upload iOS metadata
fastlane ios upload_all

# Upload Android metadata
fastlane android upload_all

# Submit to stores
npm run submit:ios
npm run submit:android
```

