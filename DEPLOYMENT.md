# 🚀 Vercel Deployment Guide

## ✅ Fixed Issues:
1. Added `postinstall` script to auto-generate Prisma client
2. Updated build command to include Prisma generation
3. Created `vercel.json` configuration
4. Deprecation warnings are normal and won't break deployment

## 📝 Deployment Steps:

### 1. Commit Changes
```bash
git add .
git commit -m "Ready for Vercel deployment"
git push origin main
```

### 2. Deploy on Vercel

#### Option A: Vercel Dashboard (Recommended)
1. Go to https://vercel.com
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure:
   - Framework Preset: **Next.js**
   - Root Directory: `./`
   - Build Command: Leave default (uses package.json)
   - Output Directory: Leave default

5. **Add Environment Variables:**
   ```
   DATABASE_URL=your-supabase-postgresql-url
   NEXTAUTH_URL=https://your-app.vercel.app
   NEXTAUTH_SECRET=your-generated-secret
   GOOGLE_CLIENT_ID=your-google-client-id (optional)
   GOOGLE_CLIENT_SECRET=your-google-client-secret (optional)
   ```

6. Click **Deploy**

#### Option B: Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Add environment variables
vercel env add DATABASE_URL
vercel env add NEXTAUTH_URL
vercel env add NEXTAUTH_SECRET
vercel env add GOOGLE_CLIENT_ID
vercel env add GOOGLE_CLIENT_SECRET

# Deploy to production
vercel --prod
```

### 3. Run Database Migrations
```bash
# Pull environment variables
vercel env pull .env.local

# Run migrations
npx prisma migrate deploy

# Or use Vercel CLI
vercel env pull
npx prisma db push
```

### 4. Update Google OAuth (if using)
1. Go to Google Cloud Console
2. Add your Vercel domain to authorized redirect URIs:
   ```
   https://your-app.vercel.app/api/auth/callback/google
   ```

### 5. Update NEXTAUTH_URL
In Vercel dashboard, update `NEXTAUTH_URL` to your actual domain:
```
NEXTAUTH_URL=https://your-app.vercel.app
```

## ⚠️ Important Notes:

### About Deprecation Warnings:
```
npm warn deprecated level-*
```
These are from `y-socket.io` dependency. They're just warnings and won't break your app.

### Docker Code Execution:
Docker won't work on Vercel (serverless limitation). Options:
1. **Remove code execution feature** (simplest)
2. **Use external API:**
   - Judge0 API: https://judge0.com
   - Piston API: https://github.com/engineer-man/piston
   - Glot.io API: https://glot.io

### Socket.IO on Vercel:
Socket.IO works but has limitations:
- WebSocket connections may timeout
- Consider using Vercel's Edge Functions or external Socket.IO server

## 🔍 Troubleshooting:

### Build Fails with Prisma Error:
```bash
# Ensure DATABASE_URL is set in Vercel
# Check Supabase connection string format
```

### "Module not found" Error:
```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

### Authentication Not Working:
```bash
# Check NEXTAUTH_URL matches your domain
# Verify NEXTAUTH_SECRET is set
# Update Google OAuth redirect URIs
```

### Database Connection Error:
```bash
# Verify DATABASE_URL in Vercel environment variables
# Check Supabase database is running
# Ensure connection string includes ?schema=public
```

## ✅ Verification Checklist:

- [ ] Code pushed to GitHub
- [ ] Vercel project created
- [ ] All environment variables added
- [ ] Build successful
- [ ] Database migrations run
- [ ] Can access homepage
- [ ] Can login/signup
- [ ] Can create interview
- [ ] Can join interview
- [ ] Video/audio works (if WebRTC supported)

## 🎉 Success!

Your app should now be live at: `https://your-app.vercel.app`

Test all features and enjoy! 🚀
