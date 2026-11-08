# Implementation Plan: Performance Optimization

## Overview

This plan implements performance optimizations for the Addis Eats food ordering application, focusing on Next.js build configuration, lazy loading strategies, bundle size optimization, client/server component separation, and runtime performance improvements. The implementation will address menu loading, search operations, image optimization, animations, cart updates, and memory management to deliver a fast, responsive user experience.

## Tasks

- [ ] 1. Configure Next.js build optimizations
  - [ ] 1.1 Update next.config.js with bundle analyzer and optimization settings
    - Enable bundle analyzer to identify large dependencies
    - Configure image optimization with custom loader if needed
    - Set up compiler options for React optimization
    - Configure output bundling and minification
    - _Requirements: 6.5, 9.2_
  
  - [ ] 1.2 Configure dynamic imports for heavy dependencies (Recharts, Leaflet)
    - Set up dynamic import for Recharts components
    - Set up dynamic import for Leaflet map library
    - Add loading states for dynamically imported components
    - _Requirements: 9.2, 9.1_

- [ ] 2. Optimize client/server component architecture
  - [ ] 2.1 Audit and convert static components to Server Components
    - Identify components that don't need client interactivity
    - Convert menu display, hero section, and catalog to Server Components
    - Keep interactive components (cart, favorites, search) as Client Components
    - Add "use client" directive only where necessary
    - _Requirements: 6.5_
  
  - [ ] 2.2 Implement streaming and Suspense boundaries
    - Wrap slow-loading sections in Suspense boundaries
    - Create loading skeletons for menu grid and hero carousel
    - Stream menu data from server to reduce Time to First Byte
    - _Requirements: 6.5, 3.3_

- [ ] 3. Implement menu caching system
  - [ ] 3.1 Create cache management utilities
    - Create `lib/cache.ts` with cache entry types and version management
    - Implement `saveToCache`, `loadFromCache`, and `isCacheValid` functions
    - Add cache invalidation logic based on version identifier
    - _Requirements: 1.2, 1.3, 1.5_
  
  - [ ]* 3.2 Write property test for cache data integrity
    - **Property 1: Cache data integrity**
    - **Property 2: Cache invalidation on version mismatch**
    - **Property 3: Network request skipping with valid cache**
    - **Validates: Requirements 1.2, 1.3, 1.4, 1.5**
  
  - [ ] 3.3 Integrate caching into menu data fetching
    - Update menu API route or data fetching to check cache first
    - Fetch from server only on cache miss or invalidation
    - Ensure first load completes within 500ms, cached loads within 100ms
    - _Requirements: 1.1, 1.3, 1.4_

- [ ] 4. Implement optimized search engine
  - [ ] 4.1 Create debounced search component
    - Create `components/SearchBar.tsx` with debounced input handling
    - Implement 300ms debounce delay for search queries
    - Add case-insensitive substring matching for name, description, ingredients
    - Return all items when query is empty
    - _Requirements: 2.1, 2.4, 2.5_
  
  - [ ]* 4.2 Write property tests for search functionality
    - **Property 4: Debounced search consolidation**
    - **Property 5: Case-insensitive search matching**
    - **Property 6: Empty query returns all items**
    - **Validates: Requirements 2.1, 2.4, 2.5**
  
  - [ ] 4.3 Optimize search performance for large datasets
    - Ensure filtering completes within 150ms for 200 items
    - Test with realistic menu data sizes
    - Add memoization if needed for repeated searches
    - _Requirements: 2.2, 2.3_

- [ ] 5. Implement image optimization system
  - [ ] 5.1 Configure Next.js Image component usage
    - Replace standard `<img>` tags with `next/image` for automatic optimization
    - Configure image domains in next.config.js
    - Set up placeholder blur for loading states
    - Add priority loading for hero images
    - _Requirements: 3.1, 3.2, 3.3, 3.5_
  
  - [ ] 5.2 Add image error handling and fallbacks
    - Create fallback placeholder component for failed images
    - Implement onError handler to display dish name placeholder
    - Add fade-in transitions using CSS or Framer Motion
    - _Requirements: 3.4, 3.6_
  
  - [ ]* 5.3 Write property tests for image loading
    - **Property 7: Lazy loading attribute presence**
    - **Property 9: Placeholder display during loading**
    - **Property 10: Fallback on image error**
    - **Validates: Requirements 3.1, 3.3, 3.4**

- [ ] 6. Optimize animations for 60 FPS
  - [ ] 6.1 Update CSS animations to use transform and opacity only
    - Audit all CSS transitions and animations
    - Replace position/width/height animations with transform
    - Apply CSS containment (contain: layout style paint) to food cards
    - Use will-change hints sparingly during active animations
    - _Requirements: 4.1, 4.4_
  
  - [ ] 6.2 Implement performant hover effects and transitions
    - Apply translateY transform for food card hover (200ms transition)
    - Add staggered fade-in animations for grid items (50ms delays)
    - Use hardware-accelerated backdrop-filter for modals
    - Implement smooth carousel animation with transform
    - _Requirements: 4.2, 4.3, 4.5, 7.1, 7.2_
  
  - [ ]* 6.3 Write property tests for animation performance
    - **Property 12: Performant animation properties**
    - **Property 13: Transform on hover**
    - **Property 15: CSS containment on cards**
    - **Validates: Requirements 4.1, 4.2, 4.4**

- [ ] 7. Checkpoint - Verify build and performance
  - Run production build and check bundle sizes with analyzer
  - Test menu loading times (cached and uncached)
  - Verify image lazy loading in browser DevTools
  - Ensure animations run at 60 FPS
  - Ask the user if questions arise

- [ ] 8. Implement optimized cart system
  - [ ] 8.1 Create cart state management with batching
    - Create `lib/cart.ts` with CartSystem class
    - Implement add, remove, and update quantity operations
    - Add batching logic for rapid updates (300ms batch window)
    - Integrate with localStorage for persistence
    - _Requirements: 5.1, 5.4_
  
  - [ ] 8.2 Add cart calculations and rendering optimization
    - Implement recalculate method for subtotal, discount, total
    - Complete calculations within 50ms
    - Use requestAnimationFrame for render scheduling
    - Handle empty cart state efficiently (skip calculations)
    - _Requirements: 5.3, 5.5_
  
  - [ ]* 8.3 Write property tests for cart operations
    - **Property 17: Cart state and storage consistency**
    - **Property 18: Cart calculation accuracy**
    - **Property 19: Batched quantity updates**
    - **Property 20: Empty cart state handling**
    - **Validates: Requirements 5.1, 5.3, 5.4, 5.5**
  
  - [ ] 8.4 Ensure cart UI updates within performance budget
    - State updates complete within 100ms
    - Render updates complete within 150ms
    - Test with multiple rapid quantity changes
    - _Requirements: 5.1, 5.2_

- [ ] 9. Implement render optimization system
  - [ ] 9.1 Create optimized grid rendering with DOM batching
    - Create `lib/render.ts` with RenderSystem class
    - Implement DocumentFragment batching for grid updates
    - Add DOM node reuse logic for category filter changes
    - Limit initial render to viewport items plus 10 buffer
    - _Requirements: 6.1, 6.3, 6.6_
  
  - [ ] 9.2 Add virtual scrolling or pagination for large catalogs
    - Implement virtual scrolling for datasets over 50 items
    - Add 500ms debounced scroll loading
    - Ensure initial render completes within 2s on 3G
    - _Requirements: 6.2, 6.4, 6.5_
  
  - [ ]* 9.3 Write property tests for render optimization
    - **Property 21: DOM batching with DocumentFragment**
    - **Property 22: Viewport-limited initial render**
    - **Property 23: Delayed scroll loading**
    - **Property 24: DOM node reuse on updates**
    - **Validates: Requirements 6.1, 6.3, 6.4, 6.6**

- [ ] 10. Implement navigation and theme system
  - [ ] 10.1 Create optimized navigation component
    - Implement theme toggle with CSS custom properties
    - Add 100ms debounced scroll handler for navbar state
    - Create mobile drawer with smooth open/close animations (300ms)
    - Persist theme preference to localStorage
    - _Requirements: 8.1, 8.2, 8.3, 8.5_
  
  - [ ]* 10.2 Write property tests for navigation system
    - **Property 28: Theme persistence**
    - **Property 29: Drawer visibility on toggle**
    - **Property 30: Debounced scroll events**
    - **Property 32: CSS custom property theme changes**
    - **Validates: Requirements 8.1, 8.2, 8.3, 8.5**
  
  - [ ] 10.3 Add navigation link handling
    - Close mobile drawer on link click
    - Smooth scroll to target section within 400ms
    - Test on mobile and desktop viewports
    - _Requirements: 8.4_

- [ ] 11. Implement map system with lazy loading
  - [ ] 11.1 Create async map loader component
    - Dynamically import Leaflet library only when checkout modal opens
    - Add loading indicators during map initialization
    - Initialize map within 500ms of modal open
    - Implement progressive tile loading with caching
    - _Requirements: 9.1, 9.2, 9.3, 9.6_
  
  - [ ] 11.2 Add map interaction handlers
    - Place delivery pin on map click within 200ms
    - Implement optional reverse geocoding (1500ms timeout)
    - Display location details in UI
    - Handle map errors gracefully
    - _Requirements: 9.4, 9.5_
  
  - [ ]* 11.3 Write property tests for map system
    - **Property 33: Map loading indicators**
    - **Property 34: Pin placement on click**
    - **Validates: Requirements 9.3, 9.4**

- [ ] 12. Implement form system with validation
  - [ ] 12.1 Create debounced form validation
    - Implement 400ms debounced validation for text inputs
    - Add inline error display without triggering reflow (use visibility, not display)
    - Create validators for email, phone, and text fields
    - _Requirements: 10.1, 10.4_
  
  - [ ] 12.2 Add delivery calculation and form submission
    - Update delivery fee and ETA within 100ms on subcity change
    - Validate all fields within 200ms on form submit
    - Clear form state and update storage within 300ms on success
    - _Requirements: 10.2, 10.3, 10.5_
  
  - [ ]* 12.3 Write property tests for form system
    - **Property 35: Debounced form validation**
    - **Property 36: Delivery calculation on dropdown change**
    - **Property 37: Complete form validation**
    - **Property 38: Form state clearing on success**
    - **Validates: Requirements 10.1, 10.2, 10.3, 10.5**

- [ ] 13. Implement favorites system with event delegation
  - [ ] 13.1 Create favorites management with event delegation
    - Implement event delegation on parent container for favorite buttons
    - Store favorites in Set for O(1) lookup
    - Batch localStorage writes with 500ms delay
    - Update icon state within 150ms
    - _Requirements: 11.1, 11.2, 11.4, 11.5_
  
  - [ ] 13.2 Add favorites filtering
    - Filter menu items by favorites category within 250ms
    - Display only favorited items when filter is active
    - Integrate with search and category filters
    - _Requirements: 11.3_
  
  - [ ]* 13.3 Write property tests for favorites system
    - **Property 39: Favorites state and storage consistency**
    - **Property 40: Favorite icon updates with state**
    - **Property 41: Favorites filtering accuracy**
    - **Property 42: Batched favorites storage writes**
    - **Property 43: Event delegation pattern**
    - **Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5**

- [ ] 14. Implement memory management system
  - [ ] 14.1 Create memory manager utility
    - Create `lib/memoryManager.ts` with cleanup tracking
    - Track event listeners, timers, and intervals for cleanup
    - Implement automatic cleanup on page unload
    - Provide helper methods for setTimeout, setInterval with tracking
    - _Requirements: 12.1, 12.2, 12.6_
  
  - [ ] 14.2 Implement storage size management
    - Create `lib/storageManager.ts` with size limit enforcement (5MB)
    - Implement LRU cache eviction strategy
    - Track access times for all cached items
    - Evict oldest items when quota is exceeded
    - _Requirements: 12.3, 12.4, 12.5_
  
  - [ ]* 14.3 Write property tests for memory management
    - **Property 44: Modal cleanup on close**
    - **Property 45: Storage size limit enforcement**
    - **Property 46: LRU cache eviction**
    - **Property 47: Timer cleanup on navigation**
    - **Validates: Requirements 12.2, 12.3, 12.4, 12.6**

- [ ] 15. Integrate all systems and wire components together
  - [ ] 15.1 Wire systems into main application
    - Initialize memory manager on app mount
    - Connect cache system to menu data fetching
    - Integrate search, cart, and favorites systems
    - Set up cleanup on component unmount
    - _Requirements: All requirements_
  
  - [ ] 15.2 Add hero carousel with infinite scroll
    - Duplicate hero items for seamless infinite scroll
    - Use CSS transform for animation (not position)
    - Apply will-change during animation, remove after
    - Pause animation on hover
    - Maintain 60 FPS performance
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_
  
  - [ ]* 15.3 Write integration tests for performance targets
    - Test menu fetch timing (< 500ms first load, < 100ms cached)
    - Test search performance (< 150ms for 200 items)
    - Test cart update timing (< 100ms state, < 150ms render)
    - Test initial page render on simulated 3G (< 2s)
    - _Requirements: 1.1, 1.3, 2.2, 5.1, 5.2, 6.5_

- [ ] 16. Final checkpoint - Performance validation and testing
  - Run Lighthouse audit and verify Core Web Vitals
  - Test all interactions meet timing requirements
  - Verify memory usage stays stable during long sessions
  - Check localStorage size stays under 5MB limit
  - Run all property-based tests with 100+ iterations
  - Ensure all tests pass, ask the user if questions arise

## Notes

- Tasks marked with `*` are optional property-based and integration tests that can be skipped for faster MVP
- The design document uses vanilla JavaScript patterns, but implementation will use Next.js/React patterns (hooks, components, App Router)
- Next.js provides built-in image optimization, so some custom lazy loading logic can be replaced with `next/image`
- Server Components should be the default; only use Client Components for interactivity
- Dynamic imports with `next/dynamic` will handle Recharts and Leaflet lazy loading
- All timing requirements from the design must be validated through testing
- Property tests validate universal correctness properties across random inputs
- Integration tests measure actual performance against timing targets

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "2.1"] },
    { "id": 1, "tasks": ["2.2", "3.1", "6.1"] },
    { "id": 2, "tasks": ["3.2", "3.3", "4.1", "5.1", "6.2"] },
    { "id": 3, "tasks": ["4.2", "4.3", "5.2", "5.3", "6.3"] },
    { "id": 4, "tasks": ["8.1", "9.1", "10.1"] },
    { "id": 5, "tasks": ["8.2", "8.3", "9.2", "10.2"] },
    { "id": 6, "tasks": ["8.4", "9.3", "10.3", "11.1", "13.1", "14.1"] },
    { "id": 7, "tasks": ["11.2", "11.3", "12.1", "13.2", "14.2"] },
    { "id": 8, "tasks": ["12.2", "12.3", "13.3", "14.3"] },
    { "id": 9, "tasks": ["15.1", "15.2"] },
    { "id": 10, "tasks": ["15.3"] }
  ]
}
```
