# Real Car Images Setup

## Changes Made

### 1. **next.config.js - External Image Domains**
Added `remotePatterns` to allow loading images from:
- `images.unsplash.com` - High-quality car photos
- `source.unsplash.com` - Dynamic Unsplash API
- `*.pexels.com` - Alternative stock photos
- `picsum.photos` - Placeholder service

### 2. **lib/seed.js - Real Photo URLs**
Updated car data to use real Unsplash photos:
- Each car now has 2 curated real car photos
- Photos are optimized with `?w=800&h=500&fit=crop&auto=format`
- Fallback to placeholder if photo fails to load

#### Photo Mapping:
```javascript
Car 1 (Toyota Corolla) → Real sedan photos
Car 2 (Hyundai i10) → Compact car photos
Car 3 (Land Cruiser) → SUV/4x4 photos
... (all 11 cars mapped)
```

### 3. **components/CarImage.js - Optimization**
- Removed `unoptimized` flag to enable Next.js image optimization
- Images will now be automatically:
  - Converted to WebP/AVIF formats
  - Resized for different screen sizes
  - Lazy-loaded for better performance
  - Cached for faster subsequent loads

## How It Works

1. **Development**: Images load from Unsplash CDN
2. **Next.js optimizes** images on-demand
3. **Fallback**: If external image fails, shows `/cars/fallback.svg`
4. **Performance**: Images are cached and served in modern formats

## Testing

1. **Restart the dev server** for config changes to take effect:
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```

2. **Clear browser storage** to reset demo data:
   - Open browser DevTools (F12)
   - Application → Local Storage → Clear
   - Refresh page

3. **View real car images** at:
   - Home page: http://localhost:3000
   - Cars page: http://localhost:3000/cars
   - Individual car pages

## Customizing Images

To use different images, edit `lib/seed.js`:

```javascript
const carPhotoIds = {
  1: { a: 'YOUR-UNSPLASH-PHOTO-ID', b: 'ANOTHER-PHOTO-ID' },
  // ...
};
```

Or use your own hosted images by adding domains to `next.config.js`.

## Benefits

✅ Real, professional car photos  
✅ Automatic image optimization  
✅ Better performance (WebP/AVIF)  
✅ Responsive images for all devices  
✅ Graceful fallback handling  
