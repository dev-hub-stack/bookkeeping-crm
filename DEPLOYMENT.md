# BookkeepingCRM - Netlify Deployment Guide

This guide explains how to deploy the BookkeepingCRM application to Netlify.

## 📦 Build Output

The application has been configured for static export and is ready for Netlify deployment. The build output is located in the `out/` directory.

## 🚀 Deployment Options

### Option 1: Drag & Drop Deployment (Quickest)

1. **Build the application** (if not already done):
   ```bash
   npm run build
   ```

2. **Create a ZIP file** of the `out` directory:
   ```bash
   cd out
   zip -r ../bookkeeping-crm-netlify.zip .
   cd ..
   ```

3. **Deploy to Netlify**:
   - Go to [Netlify](https://netlify.com)
   - Sign in or create an account
   - Drag and drop the `bookkeeping-crm-netlify.zip` file to the deployment area
   - Your site will be deployed instantly!

### Option 2: Git-based Deployment (Recommended for production)

1. **Push your code to a Git repository** (GitHub, GitLab, or Bitbucket)

2. **Connect to Netlify**:
   - Go to [Netlify](https://netlify.com)
   - Click "New site from Git"
   - Connect your Git provider
   - Select your repository

3. **Configure build settings**:
   - Build command: `npm run build`
   - Publish directory: `out`
   - Node version: `18` (set in Environment Variables)

4. **Deploy**: Netlify will automatically build and deploy your site

## ⚙️ Configuration Files

The following files have been created for Netlify deployment:

### `netlify.toml`
- Configures build settings
- Sets up redirects for SPA routing
- Configures caching headers
- Sets PWA-specific headers

### `next.config.ts`
- Configured for static export (`output: 'export'`)
- Disabled image optimization for static hosting
- Enabled trailing slashes for better compatibility

## 🔧 Environment Variables

If you need to set environment variables:

1. Go to your Netlify site dashboard
2. Navigate to Site settings > Environment variables
3. Add any required variables

## 📱 PWA Features

The application includes Progressive Web App features:

- **Manifest**: `/manifest.json` with app metadata
- **Service Worker**: `/sw.js` for offline functionality
- **Icons**: Various sizes in `/icons/` directory
- **Offline Page**: `/offline.html` for when users are offline

## 🎯 Post-Deployment Steps

After deployment:

1. **Test the application** on the provided Netlify URL
2. **Configure custom domain** (optional) in Netlify settings
3. **Enable HTTPS** (automatically enabled by Netlify)
4. **Test PWA features** by installing the app on mobile devices

## 📊 Performance

The static build includes:

- **Optimized bundles**: Code splitting and tree shaking
- **Static assets**: All pages pre-rendered as HTML
- **Caching headers**: Configured for optimal performance
- **Compressed assets**: Gzip compression enabled

## 🔍 Troubleshooting

### Common Issues:

1. **404 errors on refresh**: Fixed by the redirect rule in `netlify.toml`
2. **PWA not installing**: Check that all icon files exist in `/icons/`
3. **Service worker issues**: Ensure `/sw.js` is accessible

### Build Errors:

If you encounter build errors:

1. Check that all dependencies are installed: `npm install`
2. Verify Node.js version (18+ recommended)
3. Check the build logs in Netlify dashboard

## 📝 Notes

- The application uses mock data for demonstration
- Authentication is simulated (no real backend)
- All features work offline after initial load
- Mobile-responsive design optimized for all devices

## 🆘 Support

If you encounter issues:

1. Check the Netlify build logs
2. Verify all files are present in the `out/` directory
3. Test the build locally: `npm run build && npx serve out`

---

**Ready to deploy!** 🚀

The `out/` directory contains everything needed for Netlify deployment.