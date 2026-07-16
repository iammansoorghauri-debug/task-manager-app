# Deployment Guide

## Pre-Deployment Checklist

### Environment Setup

- [x] `.env.example` created with all required variables
- [x] Environment validation implemented in `src/lib/validateEnv.ts`
- [x] Firebase configuration validated at startup

### Code Quality

- [x] Routes properly configured with 404 handling
- [x] Protected routes guard authenticated pages
- [x] Error handling in auth flows
- [x] TypeScript strict mode enabled
- [x] ESLint configured

### Build Verification

```bash
# Test local build
npm run build       # Should complete without errors
npm run preview     # Should run locally without issues
npm run lint        # Should pass all checks
npm run test        # Should pass all tests
```

---

## Deployment Options

### 1. **Netlify Deployment** ✅ Recommended

**Configuration:** Already set in `netlify.toml`

**Steps:**

```bash
# 1. Push to Git repository
git add .
git commit -m "Ready for deployment"
git push origin main

# 2. Connect in Netlify Dashboard
# - Go to https://app.netlify.com
# - Click "New site from Git"
# - Select your repository
# - Build command: npm run build
# - Publish directory: dist

# 3. Add Environment Variables in Netlify Dashboard
# Site Settings → Environment → Add these variables:
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_FIREBASE_DATABASE_URL
```

**SPA Routing:** Already configured in `netlify.toml`

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

This ensures all routes fallback to `index.html` for client-side routing.

---

### 2. **Vercel Deployment** ✅ Alternative

**Configuration:** Already set in `vercel.json`

**Steps:**

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Deploy
vercel

# 3. Or connect GitHub repository
# - Go to https://vercel.com
# - Import project from Git
# - Vercel auto-detects Vite config
# - Add environment variables in project settings
```

**Environment Variables:**

- Add same Firebase variables to Vercel project settings
- Will be injected during build

**Automatic Configuration:**

- `vercel.json` specifies build command and output
- No need for additional SPA redirect config

---

### 3. **Docker Deployment** (Optional)

Create `Dockerfile`:

```dockerfile
# Build stage
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Runtime stage
FROM node:22-alpine
WORKDIR /app
RUN npm install -g http-server
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["http-server", "dist", "-p", "3000", "-c-1"]
```

Build and run:

```bash
docker build -t my-task-app .
docker run -p 3000:3000 -e VITE_FIREBASE_API_KEY=... my-task-app
```

---

## Environment Variables Setup

### Local Development

```bash
# 1. Copy template
cp .env.example .env

# 2. Fill with your Firebase credentials
# Get these from: https://console.firebase.google.com/
# Project Settings → Service Accounts → Web

# 3. Example .env
VITE_FIREBASE_API_KEY=AIzaSyD...
VITE_FIREBASE_AUTH_DOMAIN=myproject.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=myproject-12345
# ... etc
```

### Production (Netlify)

```
Settings → Environment → Add variables
```

### Production (Vercel)

```
Settings → Environment Variables → Add variables
```

---

## Firebase Security Rules

### Authentication Rules

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "tasks": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid",
        ".indexOn": ["timestamp"]
      }
    }
  }
}
```

Apply in Firebase Console:

- Realtime Database → Rules → Paste above rules

---

## Testing Before Deployment

### 1. Build Test

```bash
npm run build
# Check for any errors
```

### 2. Preview Test

```bash
npm run preview
# Visit http://localhost:4173
# Test all routes:
# - /login
# - /register
# - / (should redirect to /login if not authenticated)
# - /nonexistent (should show 404)
```

### 3. Functional Test

```bash
npm run dev
# Manual testing:
# 1. Create new account at /register
# 2. Logout if needed
# 3. Login at /login
# 4. Create/edit tasks on dashboard
# 5. Test logout
```

### 4. Linting & Testing

```bash
npm run lint
# Should pass without errors

npm run test
# Should pass all tests
```

---

## Post-Deployment Validation

### Checklist

- [ ] Site loads without errors
- [ ] Firebase environment variables working
- [ ] Login/Register flows complete
- [ ] Protected routes redirect unauthenticated users
- [ ] 404 page appears on invalid routes
- [ ] HTTPS enabled (auto on Netlify/Vercel)
- [ ] Tasks create/update/delete properly
- [ ] Page refresh preserves state
- [ ] Mobile responsive

### Monitor

```
Netlify: Analytics → Error tracking
Vercel: Analytics → Functions → Logs
Firebase Console → Realtime Database → Rules
```

---

## Troubleshooting

### Issue: "Cannot find module" errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue: Environment variables not loading

```bash
# Check .env file exists in root
# Verify all VITE_ prefixed variables
# Restart dev server
npm run dev
```

### Issue: Firebase connection errors

```bash
# Check API key is correct
# Verify Firebase project is active
# Check database region matches
# Test in Firebase Console
```

### Issue: SPA routing returning 404

```bash
# Netlify: Verify netlify.toml has redirects rule
# Vercel: SPA routing auto-configured
# Check deployment logs for errors
```

---

## Performance Optimization

### Current Optimizations

- [x] Vite for fast builds
- [x] React 19 with optimizations
- [x] Tailwind CSS with tree-shaking
- [x] Code splitting in routes
- [x] Lazy loading components

### Recommendations for Production

```typescript
// src/routes/AppRoutes.tsx - Add lazy loading
import { lazy, Suspense } from 'react'

const Login = lazy(() => import('../features/auth/components/Login'))
const Register = lazy(() => import('../features/auth/components/Register'))
const Dashboard = lazy(() => import('../features/tasks/Dashboard'))

// Wrap in Suspense
<Suspense fallback={<LoadingSpinner />}>
  <Route path="/login" element={<Login />} />
</Suspense>
```

---

## Monitoring & Analytics

### Firebase Console

- Monitor authentication usage
- Track Realtime Database reads/writes
- View error logs
- Monitor functions (if using)

### Netlify Analytics

- Build success/failure
- Deployment logs
- Site analytics
- Error tracking

### Vercel Analytics

- Web Vitals
- Function performance
- Build analytics
- Error tracking

---

## Rollback Plan

### If deployment fails:

```bash
# Netlify: Auto rollback available in dashboard
# Vercel: Select previous deployment from list

# Manual rollback:
git revert HEAD
git push origin main
# Redeploy from Git
```

---

## Next Steps

1. ✅ Local testing complete
2. → Set up Firebase project (if not done)
3. → Deploy to Netlify or Vercel
4. → Configure custom domain (optional)
5. → Set up monitoring
6. → Plan CI/CD pipeline
