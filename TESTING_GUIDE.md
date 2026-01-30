# Media Upload/Delete Testing Guide

## Overview

This guide explains how to test the new media upload and delete functionality for the WebGamen territory game.

## Prerequisites

1. **GitHub Personal Access Token (PAT)**
   - Go to https://github.com/settings/tokens
   - Click "Generate new token (classic)"
   - Note: "WebGamen Media Manager"
   - Expiration: 90 days (recommended)
   - Scopes: Check **repo** (full control of private repositories)
   - Click "Generate token"
   - **IMPORTANT**: Copy the token immediately (it's only shown once!)

2. **Local Web Server**
   - You need a local web server to test (can't open HTML files directly due to CORS)
   - Options:
     ```bash
     # Python 3
     python -m http.server 8000

     # Node.js
     npx http-server -p 8000

     # PHP
     php -S localhost:8000
     ```

## Testing Steps

### 1. Start Local Server

```bash
cd /Users/hyungdonglee/Downloads/WorkFolder/VibeCoding/WebGamen-1
python -m http.server 8000
```

### 2. Test Admin Panel (Upload/Delete)

1. **Open Admin Panel**
   - Navigate to: http://localhost:8000/admin/

2. **Login**
   - Personal Access Token: [paste your GitHub PAT]
   - Repository Owner: [your GitHub username, e.g., "hyungdonglee"]
   - Repository Name: WebGamen-1
   - Click "Login"

3. **Upload Media**
   - You should see the upload area with stats showing "0 Media Files"
   - Click the upload dropzone or drag & drop an image/video
   - Supported formats:
     - Images: JPEG, PNG, WebP, GIF
     - Videos: MP4, WebM
   - Max file size: 25MB (will be automatically compressed for images)
   - Watch the progress bar
   - After upload completes, you should see:
     - Success message
     - Media appears in the grid below
     - Stats updated (e.g., "1 Media Files")

4. **Delete Media**
   - Click the "🗑️ Delete" button on any media item
   - Confirm the deletion dialog
   - Media should disappear from the grid
   - Stats should update

5. **Check GitHub Repository**
   - Go to your GitHub repository
   - Navigate to `assets/media/backgrounds/`
   - You should see uploaded files (e.g., `1738063200000-filename.jpg`)
   - Navigate to `config/media-config.json`
   - You should see the updated configuration with your media entries

### 3. Test Game Integration

1. **Open Territory Game**
   - Navigate to: http://localhost:8000/territory-game.html

2. **Check Background Loading**
   - Open browser DevTools (F12)
   - Go to Console tab
   - You should see a message: `Loaded X backgrounds from config`
   - If no backgrounds are uploaded yet, it will say: `No media config found, using defaults`

3. **Play Game**
   - Click "게임 시작" (Start Game)
   - Play the game and capture territory (70%+ to win)
   - When you win, the unlocked photo should be one of your uploaded images
   - If you uploaded videos, they should play in the background

4. **Test Multiple Uploads**
   - Upload 5 different images/videos via admin panel
   - Reload the game
   - Play through levels 1-5
   - Each level should reveal a different background from your uploads

## Expected Behavior

### Admin Panel

✅ **Login**
- Invalid token → "Authentication failed" error
- Valid token → Redirects to media manager
- Credentials saved to localStorage (auto-login on next visit)

✅ **Upload**
- Progress bar shows 0% → 100%
- Large images automatically compressed (max 1920x1080, 85% quality)
- Files larger than 25MB rejected with error
- Success message shows uploaded filename
- Media appears in grid immediately

✅ **Delete**
- Confirmation dialog appears
- After confirm, media removed from grid
- File deleted from GitHub repository
- Config updated automatically

✅ **Stats**
- Media count updates after upload/delete
- Max limit shows "5"
- Last updated shows relative time (e.g., "2 days ago", "Today")

### Game

✅ **Config Loading**
- Loads `/config/media-config.json` on page load
- Falls back to default photos if config is empty or unavailable
- Console message confirms loading status

✅ **Background Display**
- Uploaded images show in captured territory
- Videos play in background (if uploaded)
- Order matches the config (sorted by `order` field)

## Troubleshooting

### Admin Panel Issues

**"Authentication failed"**
- Check that your PAT is correct
- Ensure PAT has `repo` scope
- Verify repository owner and name are correct

**"Upload failed: GitHub API error"**
- Check internet connection
- Verify PAT hasn't expired
- Check file size (< 25MB)

**"Maximum 5 media files allowed"**
- Delete some existing media before uploading new ones

**Media doesn't appear after upload**
- Check browser console for errors
- Refresh the page
- Verify the file was actually uploaded to GitHub repo

### Game Issues

**"No media config found"**
- Normal if you haven't uploaded any media yet
- Game will use default Picsum photos
- Upload media via admin panel, then reload game

**Backgrounds not showing**
- Check that files exist in `assets/media/backgrounds/`
- Verify `config/media-config.json` has correct paths
- Check browser console for 404 errors
- Make sure `active: true` in config

**Videos not playing**
- Ensure video format is supported (MP4, WebM)
- Check video file isn't corrupted
- Try a smaller video file

## File Structure After Testing

After successful testing, your repository should have:

```
/
├── config/
│   └── media-config.json         ✅ Updated with your media
├── assets/
│   ├── js/
│   │   ├── github-api.js         ✅ Created
│   │   └── media-manager.js      ✅ Created
│   └── media/
│       └── backgrounds/
│           ├── 1738063200000-image1.jpg   ✅ Your uploads
│           ├── 1738063205000-image2.jpg
│           └── ...
├── admin/
│   └── index.html                ✅ Created
├── territory-game.html           ✅ Modified (loads from config)
└── TESTING_GUIDE.md              ✅ This file
```

## Next Steps

Once testing is complete:

1. **Commit Changes**
   ```bash
   git add .
   git commit -m "Add media upload/delete system with admin panel"
   git push origin master
   ```

2. **GitHub Pages Deployment**
   - Go to repository Settings > Pages
   - Source: Deploy from branch
   - Branch: master (or main)
   - Save
   - Wait 1-2 minutes
   - Visit: https://[your-username].github.io/WebGamen-1/

3. **Production Testing**
   - Test admin panel: https://[your-username].github.io/WebGamen-1/admin/
   - Test game: https://[your-username].github.io/WebGamen-1/territory-game.html
   - Upload media via admin panel
   - Verify backgrounds appear in game

4. **Instagram Integration**
   - Add link to Instagram bio: https://[your-username].github.io/WebGamen-1/territory-game.html
   - Test link from Instagram app
   - Verify page loads quickly on mobile

## Support

If you encounter issues:

1. Check browser console (F12) for errors
2. Verify GitHub PAT permissions
3. Ensure files are committed and pushed to GitHub
4. Clear browser cache and reload
5. Try a different browser

## Security Notes

- ✅ PAT is stored encrypted in localStorage
- ✅ HTTPS required for GitHub Pages (automatic)
- ⚠️ Don't share your PAT with anyone
- ⚠️ Regenerate PAT every 90 days
- ⚠️ Never commit PAT to repository
