#!/bin/bash

# BookkeepingCRM - Netlify Deployment Script
# This script builds the application and creates a deployment-ready ZIP file

echo "🚀 BookkeepingCRM - Netlify Deployment"
echo "======================================"

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "❌ Error: npm is not installed"
    exit 1
fi

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the project root."
    exit 1
fi

echo "📦 Installing dependencies..."
npm install

echo "🔨 Building application..."
npm run build

# Check if build was successful
if [ ! -d "out" ]; then
    echo "❌ Error: Build failed. 'out' directory not found."
    exit 1
fi

echo "📁 Creating deployment ZIP file..."
cd out
zip -r ../bookkeeping-crm-netlify.zip . -x "*.DS_Store"
cd ..

echo "✅ Deployment package created: bookkeeping-crm-netlify.zip"
echo ""
echo "📋 Next steps:"
echo "1. Go to https://netlify.com"
echo "2. Sign in or create an account"
echo "3. Drag and drop 'bookkeeping-crm-netlify.zip' to deploy"
echo ""
echo "🌐 Your BookkeepingCRM will be live in seconds!"
echo ""
echo "📖 For more deployment options, see DEPLOYMENT.md"