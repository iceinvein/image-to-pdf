#!/bin/bash

# Image to PDF - Quick Start Release Script
# This script guides you through the release process

set -e

echo "=================================="
echo "Image to PDF - Release Quick Start"
echo "=================================="
echo ""

# Step 1: Get EAS Project ID
echo "Step 1: Getting EAS Project ID..."
echo "Run this command and copy the project ID:"
echo "  eas project:info"
echo ""
read -p "Press Enter after you've updated app.json with your EAS Project ID..."

# Step 2: Update Fastlane Appfile
echo ""
echo "Step 2: Update fastlane/Appfile"
echo "Edit fastlane/Appfile and add:"
echo "  - Your Apple ID email"
echo "  - Your Team ID"
echo ""
read -p "Press Enter after updating fastlane/Appfile..."

# Step 3: Update Store Metadata
echo ""
echo "Step 3: Update Store Metadata"
echo "Update these files with your information:"
echo "  - store-metadata/ios/en-US/privacy_url.txt"
echo "  - store-metadata/ios/en-US/support_url.txt"
echo "  - store-metadata/ios/review_information/* (contact details)"
echo ""
read -p "Press Enter after updating metadata..."

# Step 4: Add Screenshots
echo ""
echo "Step 4: Add Screenshots"
echo "Add screenshots to:"
echo "  - screenshots/en-US/ (iPhone screenshots)"
echo "  - screenshots/en-US/iPad/ (iPad screenshots - optional)"
echo ""
read -p "Press Enter after adding screenshots..."

# Step 5: Build
echo ""
echo "Step 5: Building for iOS and Android..."
echo "This may take 10-15 minutes..."
echo ""
npm run build:all

echo ""
echo "✅ Builds submitted! Monitor progress at:"
echo "   https://expo.dev/accounts/iceinvein/projects/image-to-pdf/builds"
echo ""
read -p "Press Enter after builds complete..."

# Step 6: Upload Metadata
echo ""
echo "Step 6: Uploading metadata and screenshots..."
echo ""
echo "Installing fastlane (if needed)..."
gem install fastlane 2>/dev/null || true

echo ""
echo "Uploading iOS metadata and screenshots..."
fastlane ios upload_all

echo ""
echo "Uploading Android metadata..."
fastlane android upload_all

# Step 7: Submit
echo ""
echo "Step 7: Submitting to App Stores..."
echo ""
npm run submit:ios
npm run submit:android

echo ""
echo "=================================="
echo "✅ Release Process Complete!"
echo "=================================="
echo ""
echo "Next steps:"
echo "1. Go to App Store Connect: https://appstoreconnect.apple.com"
echo "2. Complete App Privacy details"
echo "3. Set pricing & availability"
echo "4. Submit for review"
echo ""
echo "5. Go to Google Play Console: https://play.google.com/console"
echo "6. Complete content rating questionnaire"
echo "7. Submit for review"
echo ""

