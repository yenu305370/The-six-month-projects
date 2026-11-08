# Performance Optimization Design Document

## Introduction

This document describes the technical design for optimizing the performance of the Addis Eats food ordering web application. The design addresses performance bottlenecks in menu loading, search operations, image loading, animations, cart updates, catalog rendering, and resource management. The solution implements caching strategies, debouncing mechanisms, lazy loading, DOM optimization techniques, and memory management to deliver a smooth, responsive user experience.

## Architecture Overview

The performance optimization architecture consists of six core subsystems that work together to minimize load times, maximize responsiveness, and ensure efficient resource utilization:

```
┌─────────────────────────────────────────────────────────────┐
│                     Application Layer                        │
└────────────┬────────────────────────────────┬───────────────┘
             │                                │
    ┌────────▼────────┐              ┌───────▼────────┐
    │  Menu System    │              │  Search Engine │
    │  - Data Fetch   │              │  - Debouncing  │
    │  - Caching      │              │  - Filtering   │
    └────────┬────────┘              └───────┬────────┘
             │                                │
    ┌────────▼────────────────────────────────▼────────┐
    │            Render System                         │
    │  - Virtual DOM / DOM Batching                    │
    │  - Layout Optimization                           │
    │  - Staggered Animations                          │
    └────────┬─────────────────────────────────────────┘
             │
    ┌────────▼────────┬────────────┬──────────────────┐
    │                 │            │                  │
┌───▼──────┐  ┌──────▼─────┐  ┌──▼─────────┐  ┌────▼──────┐
│ Image    │  │ Animation  │  │ Cart       │  │ Storage   │
│ Loader   │  │ Engine     │  │ System     │  │ Manager   │
│ - Lazy   │  │ - CSS      │  │ - State    │  │ - Cache   │
│ - Priority│  │   Transform│  │ - Batch    │  │ - Eviction│
└──────────┘  └────────────┘  └────────────┘  └───────────┘
```

### Key Design Principles

1. **Lazy Loading**: Load resources only when needed to reduce initial page weight
2. **Caching**: Store frequently accessed data locally to minimize network requests
3. **Debouncing**: Delay rapid input events to reduce unnecessary computations
4. **DOM Batching**: Group DOM operations to minimize layout recalculations
5. **Hardware Acceleration**: Use CSS transform and opacity for smooth 60fps animations
6. **Event Delegation**: Attach event listeners to parent containers to reduce memory overhead
7. **Memory Management**: Cleanup references and implement cache eviction to prevent memory leaks

## Component Design

### 1. Menu System

The Menu System handles data fetching, caching, and cache invalidation for menu items.

**Data Structures:**

```javascript
// Menu cache entry
interface MenuCacheEntry {
  version: string;          // Cache version identifier
  timestamp: number;        // Cache creation time
  data: MenuItem[];         // Menu items array
}

// Menu item
interface MenuItem {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  price: number;
  category: string;
  imageUrl: string;
}
```

**Key Functions:**

```javascript
// Fetch menu data with caching
async function fetchMenuData(): Promise<MenuItem[]> {
  const cached = loadFromCache();
  
  if (cached && isCacheValid(cached.version)) {
    return cached.data;
  }
  
  const freshData = await fetch('/api/menu').then(res => res.json());
  saveToCache(freshData);
  return freshData;
}

// Cache validation
function isCacheValid(cachedVersion: string): boolean {
  const currentVersion = getAppVersion();
  return cachedVersion === currentVersion;
}

// Cache operations
function loadFromCache(): MenuCacheEntry | null {
  const cached = localStorage.getItem('menu_cache');
  return cached ? JSON.parse(cached) : null;
}

function saveToCache(data: MenuItem[]): void {
  const entry: MenuCacheEntry = {
    version: getAppVersion(),
    timestamp: Date.now(),
    data
  };
  localStorage.setItem('menu_cache', JSON.stringify(entry));
}
```

**Cache Invalidation Strategy:**

- Version-based invalidation: Compare app version with cache version
- On version mismatch, clear old cache and fetch fresh data
- Cache stored in localStorage with key `menu_cache`

### 2. Search Engine

The Search Engine provides fast, debounced search functionality with case-insensitive substring matching.

**Implementation:**

```javascript
class SearchEngine {
  private debounceTimer: number | null = null;
  private readonly DEBOUNCE_DELAY = 300; // milliseconds
  
  // Debounced search handler
  search(query: string, items: MenuItem[], callback: (results: MenuItem[]) => void): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    
    this.debounceTimer = setTimeout(() => {
      const results = this.performSearch(query, items);
      callback(results);
    }, this.DEBOUNCE_DELAY);
  }
  
  // Core search logic
  private performSearch(query: string, items: MenuItem[]): MenuItem[] {
    if (query === '') {
      return items; // Return all items for empty query
    }
    
    const normalizedQuery = query.toLowerCase();
    
    return items.filter(item => {
      return (
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.ingredients.some(ing => ing.toLowerCase().includes(normalizedQuery))
      );
    });
  }
  
  // Cleanup
  cleanup(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }
}
```

**Search Fields:**
- Item name (case-insensitive)
- Item description (case-insensitive)
- Ingredients array (case-insensitive)

**Debouncing:**
- 300ms delay between keystrokes
- Timer reset on each new input
- Cleanup on component unmount

### 3. Image Loader

The Image Loader implements lazy loading, progressive loading with placeholders, and error handling for food item images.

**HTML Structure:**

```html
<img 
  class="food-image"
  src="placeholder.jpg"
  data-src="actual-image.jpg"
  loading="lazy"
  alt="Dish Name"
  onerror="handleImageError(this)"
>
```

**Implementation:**

```javascript
class ImageLoader {
  private observer: IntersectionObserver;
  
  constructor() {
    // Intersection Observer for lazy loading
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.loadImage(entry.target as HTMLImageElement);
          }
        });
      },
      { rootMargin: '50px' } // Load 50px before entering viewport
    );
  }
  
  // Initialize lazy loading for images
  init(): void {
    const images = document.querySelectorAll('img[data-src]');
    images.forEach(img => this.observer.observe(img));
  }
  
  // Load individual image
  private loadImage(img: HTMLImageElement): void {
    const src = img.getAttribute('data-src');
    if (!src) return;
    
    img.classList.add('loading');
    
    img.src = src;
    img.onload = () => {
      img.classList.remove('loading');
      img.classList.add('loaded');
      this.observer.unobserve(img);
    };
  }
  
  // Handle image load errors
  handleError(img: HTMLImageElement): void {
    const dishName = img.getAttribute('alt') || 'Item';
    img.src = this.generateFallbackPlaceholder(dishName);
    img.classList.add('error');
  }
  
  // Generate fallback placeholder
  private generateFallbackPlaceholder(text: string): string {
    // Return data URL or path to fallback image
    return `/images/placeholder.svg?text=${encodeURIComponent(text)}`;
  }
  
  // Preload hero images
  preloadHeroImages(urls: string[]): void {
    urls.forEach(url => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = url;
      document.head.appendChild(link);
    });
  }
  
  // Cleanup
  cleanup(): void {
    this.observer.disconnect();
  }
}
```

**CSS for Image Transitions:**

```css
.food-image {
  background-color: #f0f0f0;
  transition: opacity 200ms ease-in-out;
}

.food-image.loading {
  opacity: 0.5;
}

.food-image.loaded {
  opacity: 1;
}

.food-image.error {
  opacity: 0.7;
  filter: grayscale(100%);
}
```

### 4. Animation Engine

The Animation Engine manages CSS-based animations using transform and opacity for optimal performance.

**Performance-Optimized CSS:**

```css
/* Food card hover animation */
.food-card {
  contain: layout style paint; /* CSS containment for isolation */
  transition: transform 200ms ease-out, opacity 200ms ease-out;
  will-change: transform; /* Hint for hardware acceleration */
}

.food-card:hover {
  transform: translateY(-8px);
}

/* Hero carousel animation */
.hero-dish-track {
  display: flex;
  animation: scroll 30s linear infinite;
  will-change: transform;
}

.hero-dish-track:hover {
  animation-play-state: paused;
}

@keyframes scroll {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}

/* Modal backdrop */
.modal-backdrop {
  backdrop-filter: blur(4px);
  transform: translateZ(0); /* Force hardware acceleration */
  transition: opacity 300ms ease-out;
}

/* Staggered fade-in for grid items */
.food-card {
  animation: fadeIn 400ms ease-out backwards;
}

.food-card:nth-child(1) { animation-delay: 0ms; }
.food-card:nth-child(2) { animation-delay: 50ms; }
.food-card:nth-child(3) { animation-delay: 100ms; }
/* ... continue pattern */

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

**Animation Management:**

```javascript
class AnimationEngine {
  // Apply staggered animations to elements
  applyStaggeredAnimation(elements: HTMLElement[], baseDelay: number = 50): void {
    elements.forEach((el, index) => {
      el.style.animationDelay = `${index * baseDelay}ms`;
    });
  }
  
  // Optimize will-change during animation
  optimizeWillChange(element: HTMLElement, property: string): void {
    element.style.willChange = property;
    
    // Remove will-change after animation completes
    element.addEventListener('transitionend', () => {
      element.style.willChange = 'auto';
    }, { once: true });
  }
  
  // Check if element uses only performant properties
  usesPerformantProperties(element: HTMLElement): boolean {
    const style = window.getComputedStyle(element);
    const transition = style.transition;
    
    // Only transform and opacity are performant
    const allowedProperties = ['transform', 'opacity'];
    const properties = transition.split(',').map(t => t.trim().split(' ')[0]);
    
    return properties.every(prop => 
      allowedProperties.includes(prop) || prop === 'all'
    );
  }
}
```

**Hero Carousel Implementation:**

```javascript
// Duplicate items for infinite scroll
function setupInfiniteScroll(container: HTMLElement): void {
  const items = Array.from(container.children);
  
  // Clone and append items for seamless loop
  items.forEach(item => {
    const clone = item.cloneNode(true);
    container.appendChild(clone);
  });
}
```

### 5. Render System

The Render System optimizes DOM operations through batching, virtual scrolling, and node reuse.

**DOM Batching with DocumentFragment:**

```javascript
class RenderSystem {
  // Batch render food items
  renderFoodGrid(items: MenuItem[], container: HTMLElement): void {
    const fragment = document.createDocumentFragment();
    
    items.forEach(item => {
      const card = this.createFoodCard(item);
      fragment.appendChild(card);
    });
    
    // Single DOM insertion
    container.innerHTML = '';
    container.appendChild(fragment);
  }
  
  // Create food card element
  private createFoodCard(item: MenuItem): HTMLElement {
    const card = document.createElement('div');
    card.className = 'food-card';
    card.innerHTML = `
      <img 
        class="food-image" 
        data-src="${item.imageUrl}" 
        loading="lazy" 
        alt="${item.name}"
      >
      <h3>${item.name}</h3>
      <p>${item.description}</p>
      <span class="price">${item.price} Birr</span>
    `;
    return card;
  }
  
  // Virtual scrolling for large datasets
  renderVirtualized(
    items: MenuItem[], 
    container: HTMLElement,
    viewportHeight: number,
    itemHeight: number
  ): void {
    const visibleCount = Math.ceil(viewportHeight / itemHeight);
    const bufferCount = 10;
    const totalVisible = visibleCount + bufferCount;
    
    let scrollTop = 0;
    
    const render = () => {
      const startIndex = Math.floor(scrollTop / itemHeight);
      const endIndex = Math.min(startIndex + totalVisible, items.length);
      const visibleItems = items.slice(startIndex, endIndex);
      
      this.renderFoodGrid(visibleItems, container);
      container.style.paddingTop = `${startIndex * itemHeight}px`;
    };
    
    container.parentElement?.addEventListener('scroll', (e) => {
      scrollTop = (e.target as HTMLElement).scrollTop;
      requestAnimationFrame(render);
    });
    
    render();
  }
  
  // Reuse DOM nodes when updating
  updateFoodGrid(items: MenuItem[], container: HTMLElement): void {
    const existingCards = Array.from(container.children) as HTMLElement[];
    
    items.forEach((item, index) => {
      if (existingCards[index]) {
        // Update existing node
        this.updateFoodCard(existingCards[index], item);
      } else {
        // Create new node
        container.appendChild(this.createFoodCard(item));
      }
    });
    
    // Remove excess nodes
    for (let i = items.length; i < existingCards.length; i++) {
      existingCards[i].remove();
    }
  }
  
  // Update existing card data
  private updateFoodCard(card: HTMLElement, item: MenuItem): void {
    const img = card.querySelector('img') as HTMLImageElement;
    const title = card.querySelector('h3') as HTMLElement;
    const desc = card.querySelector('p') as HTMLElement;
    const price = card.querySelector('.price') as HTMLElement;
    
    if (img) img.setAttribute('data-src', item.imageUrl);
    if (title) title.textContent = item.name;
    if (desc) desc.textContent = item.description;
    if (price) price.textContent = `${item.price} Birr`;
  }
}
```

**Scroll-based Loading:**

```javascript
class ScrollLoader {
  private scrollTimer: number | null = null;
  private readonly SCROLL_DELAY = 500;
  
  setupScrollLoading(
    container: HTMLElement,
    loadMore: () => void
  ): void {
    container.addEventListener('scroll', () => {
      if (this.scrollTimer) {
        clearTimeout(this.scrollTimer);
      }
      
      this.scrollTimer = setTimeout(() => {
        const { scrollTop, scrollHeight, clientHeight } = container;
        
        // Load more when near bottom (200px threshold)
        if (scrollTop + clientHeight >= scrollHeight - 200) {
          loadMore();
        }
      }, this.SCROLL_DELAY);
    });
  }
  
  cleanup(): void {
    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
    }
  }
}
```

### 6. Cart System

The Cart System manages state updates, calculations, and batched rendering for shopping cart operations.

**Data Structures:**

```javascript
interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
}
```

**Implementation:**

```javascript
class CartSystem {
  private state: CartState;
  private updateQueue: Array<() => void> = [];
  private batchTimer: number | null = null;
  private readonly BATCH_DELAY = 300;
  
  constructor() {
    this.state = this.loadFromStorage() || this.getEmptyState();
  }
  
  // Add item to cart
  addItem(item: MenuItem): void {
    const existingItem = this.state.items.find(i => i.id === item.id);
    
    if (existingItem) {
      existingItem.quantity++;
    } else {
      this.state.items.push({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1
      });
    }
    
    this.recalculate();
    this.saveToStorage();
    this.scheduleRender();
  }
  
  // Update item quantity
  updateQuantity(itemId: string, quantity: number): void {
    this.queueUpdate(() => {
      const item = this.state.items.find(i => i.id === itemId);
      if (item) {
        item.quantity = quantity;
        if (quantity <= 0) {
          this.state.items = this.state.items.filter(i => i.id !== itemId);
        }
      }
      this.recalculate();
    });
  }
  
  // Batch multiple updates
  private queueUpdate(update: () => void): void {
    this.updateQueue.push(update);
    
    if (this.batchTimer) {
      clearTimeout(this.batchTimer);
    }
    
    this.batchTimer = setTimeout(() => {
      this.processBatch();
    }, this.BATCH_DELAY);
  }
  
  // Process batched updates
  private processBatch(): void {
    this.updateQueue.forEach(update => update());
    this.updateQueue = [];
    this.saveToStorage();
    this.scheduleRender();
  }
  
  // Recalculate totals
  private recalculate(): void {
    if (this.state.items.length === 0) {
      this.state = this.getEmptyState();
      return;
    }
    
    this.state.subtotal = this.state.items.reduce(
      (sum, item) => sum + (item.price * item.quantity),
      0
    );
    
    this.state.discount = this.calculateDiscount(this.state.subtotal);
    this.state.total = this.state.subtotal - this.state.discount;
  }
  
  // Calculate discount based on subtotal
  private calculateDiscount(subtotal: number): number {
    if (subtotal >= 500) return subtotal * 0.1; // 10% off
    if (subtotal >= 300) return subtotal * 0.05; // 5% off
    return 0;
  }
  
  // Storage operations
  private saveToStorage(): void {
    localStorage.setItem('cart', JSON.stringify(this.state));
  }
  
  private loadFromStorage(): CartState | null {
    const stored = localStorage.getItem('cart');
    return stored ? JSON.parse(stored) : null;
  }
  
  // Empty state
  private getEmptyState(): CartState {
    return {
      items: [],
      subtotal: 0,
      discount: 0,
      total: 0
    };
  }
  
  // Schedule render (debounced)
  private scheduleRender(): void {
    requestAnimationFrame(() => {
      this.render();
    });
  }
  
  // Render cart UI
  private render(): void {
    const container = document.getElementById('cart-container');
    if (!container) return;
    
    if (this.state.items.length === 0) {
      container.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
      return;
    }
    
    container.innerHTML = `
      <div class="cart-items">
        ${this.state.items.map(item => `
          <div class="cart-item">
            <span>${item.name}</span>
            <span>x${item.quantity}</span>
            <span>${item.price * item.quantity} Birr</span>
          </div>
        `).join('')}
      </div>
      <div class="cart-totals">
        <div>Subtotal: ${this.state.subtotal} Birr</div>
        ${this.state.discount > 0 ? `<div>Discount: -${this.state.discount} Birr</div>` : ''}
        <div class="total">Total: ${this.state.total} Birr</div>
      </div>
    `;
  }
}
```

### 7. Storage Manager

The Storage Manager handles localStorage operations with size limits and LRU cache eviction.

**Implementation:**

```javascript
class StorageManager {
  private readonly MAX_SIZE = 5 * 1024 * 1024; // 5 MB
  private accessLog: Map<string, number> = new Map();
  
  // Set item with size checking
  setItem(key: string, value: any): void {
    const serialized = JSON.stringify(value);
    const size = new Blob([serialized]).size;
    
    // Check if we need to evict
    while (this.getTotalSize() + size > this.MAX_SIZE) {
      this.evictLeastRecentlyUsed();
    }
    
    localStorage.setItem(key, serialized);
    this.accessLog.set(key, Date.now());
  }
  
  // Get item and update access time
  getItem(key: string): any | null {
    const value = localStorage.getItem(key);
    if (value) {
      this.accessLog.set(key, Date.now());
      return JSON.parse(value);
    }
    return null;
  }
  
  // Calculate total storage size
  private getTotalSize(): number {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        const value = localStorage.getItem(key) || '';
        total += new Blob([value]).size;
      }
    }
    return total;
  }
  
  // Evict least recently used item
  private evictLeastRecentlyUsed(): void {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;
    
    this.accessLog.forEach((time, key) => {
      if (time < oldestTime) {
        oldestTime = time;
        oldestKey = key;
      }
    });
    
    if (oldestKey) {
      localStorage.removeItem(oldestKey);
      this.accessLog.delete(oldestKey);
    }
  }
  
  // Clear all managed items
  clear(): void {
    this.accessLog.forEach((_, key) => {
      localStorage.removeItem(key);
    });
    this.accessLog.clear();
  }
}
```

### 8. Navigation System

The Navigation System handles theme toggling, mobile menu, and scroll-based navbar updates with debouncing.

**Implementation:**

```javascript
class NavigationSystem {
  private scrollTimer: number | null = null;
  private readonly SCROLL_DEBOUNCE = 100;
  
  // Theme toggle
  toggleTheme(): void {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    // Update DOM with CSS custom properties
    document.documentElement.setAttribute('data-theme', newTheme);
    
    // Persist to storage
    localStorage.setItem('theme', newTheme);
  }
  
  // Mobile menu toggle
  toggleMobileMenu(): void {
    const drawer = document.getElementById('mobile-drawer');
    if (!drawer) return;
    
    const isOpen = drawer.classList.contains('open');
    
    if (isOpen) {
      drawer.classList.remove('open');
      drawer.classList.add('closing');
      setTimeout(() => drawer.classList.remove('closing'), 300);
    } else {
      drawer.classList.add('open');
    }
  }
  
  // Debounced scroll handler
  setupScrollHandler(): void {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;
    
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
      if (this.scrollTimer) {
        clearTimeout(this.scrollTimer);
      }
      
      this.scrollTimer = setTimeout(() => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > lastScroll && currentScroll > 100) {
          navbar.classList.add('hidden');
        } else {
          navbar.classList.remove('hidden');
        }
        
        lastScroll = currentScroll;
      }, this.SCROLL_DEBOUNCE);
    });
  }
  
  // Navigate to section and close mobile menu
  navigateToSection(sectionId: string): void {
    // Close mobile menu
    const drawer = document.getElementById('mobile-drawer');
    if (drawer?.classList.contains('open')) {
      this.toggleMobileMenu();
    }
    
    // Smooth scroll to section
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  }
  
  // Cleanup
  cleanup(): void {
    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
    }
  }
}
```

### 9. Map System

The Map System handles asynchronous loading of Leaflet, map initialization, and tile caching.

**Async Library Loading:**

```javascript
class MapSystem {
  private map: any = null;
  private marker: any = null;
  
  // Load Leaflet library asynchronously
  async loadLeaflet(): Promise<void> {
    if (window.L) return; // Already loaded
    
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Leaflet'));
      document.head.appendChild(script);
      
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    });
  }
  
  // Initialize map
  async initMap(containerId: string): Promise<void> {
    await this.loadLeaflet();
    
    const container = document.getElementById(containerId);
    if (!container) throw new Error('Map container not found');
    
    // Show loading indicator
    container.classList.add('loading');
    
    this.map = L.map(containerId).setView([9.03, 38.74], 13);
    
    // Configure tile layer with caching
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
      crossOrigin: true
    }).addTo(this.map);
    
    // Remove loading indicator when tiles load
    this.map.on('load', () => {
      container.classList.remove('loading');
    });
    
    // Handle map clicks
    this.map.on('click', (e: any) => {
      this.placeMarker(e.latlng);
    });
  }
  
  // Place delivery pin
  placeMarker(latlng: any): void {
    if (this.marker) {
      this.marker.setLatLng(latlng);
    } else {
      this.marker = L.marker(latlng).addTo(this.map);
    }
    
    // Optionally perform reverse geocoding
    this.reverseGeocode(latlng);
  }
  
  // Reverse geocoding (with timeout)
  async reverseGeocode(latlng: any): Promise<void> {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latlng.lat}&lon=${latlng.lng}&format=json`,
        { signal: AbortSignal.timeout(1500) }
      );
      
      const data = await response.json();
      
      // Display location details
      this.displayLocationDetails(data.display_name);
    } catch (error) {
      console.error('Geocoding failed:', error);
    }
  }
  
  // Display location details
  private displayLocationDetails(address: string): void {
    const detailsEl = document.getElementById('location-details');
    if (detailsEl) {
      detailsEl.textContent = address;
    }
  }
  
  // Cleanup
  cleanup(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }
}
```

### 10. Form System

The Form System handles debounced validation and efficient form state management.

**Implementation:**

```javascript
class FormSystem {
  private validationTimer: number | null = null;
  private readonly VALIDATION_DELAY = 400;
  
  // Debounced field validation
  validateField(field: HTMLInputElement, validator: (value: string) => string | null): void {
    if (this.validationTimer) {
      clearTimeout(this.validationTimer);
    }
    
    this.validationTimer = setTimeout(() => {
      const error = validator(field.value);
      this.displayFieldError(field, error);
    }, this.VALIDATION_DELAY);
  }
  
  // Display inline error without reflow
  private displayFieldError(field: HTMLInputElement, error: string | null): void {
    const errorEl = field.nextElementSibling as HTMLElement;
    
    if (!errorEl || !errorEl.classList.contains('field-error')) {
      return;
    }
    
    // Use visibility instead of display to avoid reflow
    if (error) {
      errorEl.textContent = error;
      errorEl.style.visibility = 'visible';
      errorEl.style.opacity = '1';
      field.classList.add('invalid');
    } else {
      errorEl.style.visibility = 'hidden';
      errorEl.style.opacity = '0';
      field.classList.remove('invalid');
    }
  }
  
  // Update delivery calculation
  updateDeliveryInfo(subcity: string): void {
    const deliveryFeeEl = document.getElementById('delivery-fee');
    const etaEl = document.getElementById('delivery-eta');
    
    const { fee, eta } = this.calculateDelivery(subcity);
    
    if (deliveryFeeEl) deliveryFeeEl.textContent = `${fee} Birr`;
    if (etaEl) etaEl.textContent = eta;
  }
  
  // Calculate delivery fee and ETA
  private calculateDelivery(subcity: string): { fee: number; eta: string } {
    const deliveryData: Record<string, { fee: number; eta: string }> = {
      'bole': { fee: 50, eta: '25-35 min' },
      'kirkos': { fee: 60, eta: '30-40 min' },
      'yeka': { fee: 70, eta: '35-45 min' },
      'default': { fee: 80, eta: '40-50 min' }
    };
    
    return deliveryData[subcity.toLowerCase()] || deliveryData.default;
  }
  
  // Validate all fields
  validateAll(form: HTMLFormElement): boolean {
    const fields = Array.from(form.querySelectorAll('input[required], select[required]'));
    let isValid = true;
    
    fields.forEach(field => {
      const input = field as HTMLInputElement;
      const validator = this.getValidator(input.type);
      const error = validator(input.value);
      
      if (error) {
        isValid = false;
        this.displayFieldError(input, error);
      }
    });
    
    return isValid;
  }
  
  // Get validator for field type
  private getValidator(type: string): (value: string) => string | null {
    const validators: Record<string, (value: string) => string | null> = {
      email: (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(value) ? null : 'Invalid email address';
      },
      tel: (value) => {
        const phoneRegex = /^(\+251|0)[97]\d{8}$/;
        return phoneRegex.test(value) ? null : 'Invalid phone number';
      },
      text: (value) => {
        return value.trim().length >= 2 ? null : 'Field must have at least 2 characters';
      }
    };
    
    return validators[type] || validators.text;
  }
  
  // Clear form state
  clearForm(form: HTMLFormElement): void {
    form.reset();
    
    // Clear all error messages
    const errorElements = form.querySelectorAll('.field-error');
    errorElements.forEach(el => {
      (el as HTMLElement).style.visibility = 'hidden';
      (el as HTMLElement).style.opacity = '0';
    });
    
    // Remove invalid classes
    const fields = form.querySelectorAll('.invalid');
    fields.forEach(field => field.classList.remove('invalid'));
  }
  
  // Cleanup
  cleanup(): void {
    if (this.validationTimer) {
      clearTimeout(this.validationTimer);
    }
  }
}
```

### 11. Favorites System

The Favorites System uses event delegation and batched storage writes for efficient favorite management.

**Implementation:**

```javascript
class FavoritesSystem {
  private favorites: Set<string>;
  private writeQueue: Set<string> = new Set();
  private writeTimer: number | null = null;
  private readonly BATCH_DELAY = 500;
  
  constructor() {
    this.favorites = this.loadFromStorage();
    this.setupEventDelegation();
  }
  
  // Event delegation for favorite buttons
  private setupEventDelegation(): void {
    const container = document.getElementById('menu-grid');
    if (!container) return;
    
    container.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const button = target.closest('.favorite-btn') as HTMLElement;
      
      if (button) {
        const itemId = button.getAttribute('data-item-id');
        if (itemId) {
          this.toggle(itemId);
        }
      }
    });
  }
  
  // Toggle favorite status
  toggle(itemId: string): void {
    if (this.favorites.has(itemId)) {
      this.favorites.delete(itemId);
    } else {
      this.favorites.add(itemId);
    }
    
    this.updateIcon(itemId);
    this.scheduleBatchWrite(itemId);
  }
  
  // Update favorite icon
  private updateIcon(itemId: string): void {
    const button = document.querySelector(
      `.favorite-btn[data-item-id="${itemId}"]`
    ) as HTMLElement;
    
    if (!button) return;
    
    if (this.favorites.has(itemId)) {
      button.classList.add('active');
      button.innerHTML = '❤️';
    } else {
      button.classList.remove('active');
      button.innerHTML = '🤍';
    }
  }
  
  // Batch storage writes
  private scheduleBatchWrite(itemId: string): void {
    this.writeQueue.add(itemId);
    
    if (this.writeTimer) {
      clearTimeout(this.writeTimer);
    }
    
    this.writeTimer = setTimeout(() => {
      this.flushWrites();
    }, this.BATCH_DELAY);
  }
  
  // Flush batched writes to storage
  private flushWrites(): void {
    localStorage.setItem('favorites', JSON.stringify(Array.from(this.favorites)));
    this.writeQueue.clear();
  }
  
  // Load from storage
  private loadFromStorage(): Set<string> {
    const stored = localStorage.getItem('favorites');
    return stored ? new Set(JSON.parse(stored)) : new Set();
  }
  
  // Filter items by favorites
  filterFavorites(items: MenuItem[]): MenuItem[] {
    return items.filter(item => this.favorites.has(item.id));
  }
  
  // Check if item is favorited
  isFavorite(itemId: string): boolean {
    return this.favorites.has(itemId);
  }
  
  // Cleanup
  cleanup(): void {
    if (this.writeTimer) {
      clearTimeout(this.writeTimer);
      this.flushWrites(); // Flush any pending writes
    }
  }
}
```

### 12. Memory Management System

The Memory Management System ensures cleanup of event listeners, timers, and DOM references.

**Implementation:**

```javascript
class MemoryManager {
  private eventListeners: Array<{
    element: Element;
    event: string;
    handler: EventListener;
  }> = [];
  
  private timers: Set<number> = new Set();
  private intervals: Set<number> = new Set();
  
  // Register event listener with cleanup tracking
  addEventListener(
    element: Element,
    event: string,
    handler: EventListener,
    options?: AddEventListenerOptions
  ): void {
    element.addEventListener(event, handler, options);
    this.eventListeners.push({ element, event, handler });
  }
  
  // Register timer with cleanup tracking
  setTimeout(callback: () => void, delay: number): number {
    const id = window.setTimeout(() => {
      callback();
      this.timers.delete(id);
    }, delay);
    this.timers.add(id);
    return id;
  }
  
  // Register interval with cleanup tracking
  setInterval(callback: () => void, delay: number): number {
    const id = window.setInterval(callback, delay);
    this.intervals.add(id);
    return id;
  }
  
  // Clear specific timer
  clearTimeout(id: number): void {
    window.clearTimeout(id);
    this.timers.delete(id);
  }
  
  // Clear specific interval
  clearInterval(id: number): void {
    window.clearInterval(id);
    this.intervals.delete(id);
  }
  
  // Cleanup all registered resources
  cleanup(): void {
    // Remove event listeners
    this.eventListeners.forEach(({ element, event, handler }) => {
      element.removeEventListener(event, handler);
    });
    this.eventListeners = [];
    
    // Clear timers
    this.timers.forEach(id => window.clearTimeout(id));
    this.timers.clear();
    
    // Clear intervals
    this.intervals.forEach(id => window.clearInterval(id));
    this.intervals.clear();
  }
  
  // Setup automatic cleanup on page unload
  setupAutoCleanup(): void {
    window.addEventListener('beforeunload', () => {
      this.cleanup();
    });
  }
}
```

## Data Models

### Menu Item

```javascript
interface MenuItem {
  id: string;              // Unique identifier
  name: string;            // Item name
  description: string;     // Item description
  ingredients: string[];   // List of ingredients
  price: number;           // Price in Birr
  category: string;        // Category (e.g., "fasting", "breakfast")
  imageUrl: string;        // Image URL
  featured?: boolean;      // Featured in hero section
}
```

### Cart Item

```javascript
interface CartItem {
  id: string;              // Menu item ID
  name: string;            // Item name
  price: number;           // Item price
  quantity: number;        // Quantity in cart
}
```

### Cache Entry

```javascript
interface CacheEntry<T> {
  version: string;         // App version identifier
  timestamp: number;       // Cache creation timestamp
  data: T;                 // Cached data
}
```

### Storage Metadata

```javascript
interface StorageMetadata {
  key: string;             // Storage key
  size: number;            // Data size in bytes
  lastAccessed: number;    // Last access timestamp
}
```

## Error Handling

### Network Errors

```javascript
async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  maxRetries: number = 3
): Promise<Response> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response;
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
  throw new Error('Max retries exceeded');
}
```

### Image Load Errors

```javascript
function handleImageError(img: HTMLImageElement): void {
  img.src = '/images/fallback-placeholder.svg';
  img.classList.add('error');
  console.warn(`Failed to load image: ${img.getAttribute('data-src')}`);
}
```

### Storage Quota Errors

```javascript
function safeStorageSet(key: string, value: any): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      console.error('Storage quota exceeded');
      // Trigger cache eviction
      storageManager.evictLeastRecentlyUsed();
      // Retry
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}
```

### Map Initialization Errors

```javascript
async function initMapSafe(containerId: string): Promise<void> {
  try {
    await mapSystem.initMap(containerId);
  } catch (error) {
    console.error('Map initialization failed:', error);
    const container = document.getElementById(containerId);
    if (container) {
      container.innerHTML = `
        <div class="map-error">
          <p>Unable to load map. Please check your connection.</p>
          <button onclick="retryMapInit()">Retry</button>
        </div>
      `;
    }
  }
}
```

## Performance Targets

### Load Time Targets
- Initial page render: < 2s on 3G
- First menu fetch: < 500ms
- Cached menu load: < 100ms
- Map initialization: < 500ms

### Interaction Targets
- Search results update: < 150ms (processing) + 200ms (render)
- Cart update: < 100ms (state) + 150ms (render)
- Theme toggle: < 100ms
- Form validation: < 200ms
- Favorite toggle: < 100ms (state) + 150ms (render)

### Animation Targets
- All animations: 60 FPS (16.67ms per frame)
- Hover effects: < 200ms transition
- Modal animations: < 300ms
- Staggered grid animations: 50ms between items

### Resource Targets
- localStorage usage: < 5MB total
- Image lazy loading: Load when within 50px of viewport
- Virtual scrolling threshold: 50+ items

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Cache data integrity

*For any* menu data that is successfully cached, loading from cache should return data equivalent to the originally cached data with the correct version identifier.

**Validates: Requirements 1.2, 1.3**

### Property 2: Cache invalidation on version mismatch

*For any* cached data with a version identifier different from the current app version, the cache should be invalidated and fresh data should be fetched.

**Validates: Requirements 1.5**

### Property 3: Network request skipping with valid cache

*For any* valid cached state (correct version and unexpired), no network request should be made when loading menu data.

**Validates: Requirements 1.4**

### Property 4: Debounced search consolidation

*For any* sequence of rapid search inputs, the search engine should consolidate them through debouncing such that only the final input triggers filtering.

**Validates: Requirements 2.1**

### Property 5: Case-insensitive search matching

*For any* search query and menu items, search results should include all items where the query (ignoring case) matches any substring in the item's name, description, or ingredients.

**Validates: Requirements 2.4**

### Property 6: Empty query returns all items

*For any* menu dataset, when the search query is empty, all items in the active category should be returned.

**Validates: Requirements 2.5**

### Property 7: Lazy loading attribute presence

*For any* food item image rendered in the catalog, the image element should have the lazy loading attribute applied.

**Validates: Requirements 3.1**

### Property 8: Image priority with viewport visibility

*For any* image that is within the viewport or about to enter the viewport (within 50px margin), the image should be loaded with priority.

**Validates: Requirements 3.2**

### Property 9: Placeholder display during loading

*For any* image in loading state, a placeholder (background color or placeholder image) should be visible until the image loads.

**Validates: Requirements 3.3**

### Property 10: Fallback on image error

*For any* image that fails to load, a fallback placeholder containing the dish name should be displayed.

**Validates: Requirements 3.4**

### Property 11: Fade-in transition on load

*For any* image that successfully loads, a fade-in transition should be applied when the image becomes visible.

**Validates: Requirements 3.6**

### Property 12: Performant animation properties

*For any* CSS transition or animation applied by the animation engine, only transform and opacity properties should be used (not position, width, height, or other layout-triggering properties).

**Validates: Requirements 4.1**

### Property 13: Transform on hover

*For any* food card hover event, a translateY transform should be applied to the card.

**Validates: Requirements 4.2**

### Property 14: Staggered category animations

*For any* category filter change, the grid should update with staggered animation delays applied to individual items.

**Validates: Requirements 4.3**

### Property 15: CSS containment on cards

*For any* food card element, CSS containment properties should be applied to isolate layout recalculations.

**Validates: Requirements 4.4**

### Property 16: Hardware-accelerated modal effects

*For any* modal open or close event, backdrop-filter and hardware acceleration hints (will-change or transform3d) should be applied.

**Validates: Requirements 4.5**

### Property 17: Cart state and storage consistency

*For any* cart modification (add item, remove item, update quantity), both the cart state and localStorage should be updated together.

**Validates: Requirements 5.1**

### Property 18: Cart calculation accuracy

*For any* cart with items, the subtotal should equal the sum of (price × quantity) for all items, and the total should equal subtotal minus discount.

**Validates: Requirements 5.3**

### Property 19: Batched quantity updates

*For any* sequence of rapid quantity updates within a short time window, the updates should be batched into a single render operation.

**Validates: Requirements 5.4**

### Property 20: Empty cart state handling

*For any* cart with zero items, the empty state message should be displayed and billing calculations should be skipped.

**Validates: Requirements 5.5**

### Property 21: DOM batching with DocumentFragment

*For any* grid render operation with multiple items, DOM insertions should be batched using DocumentFragment or equivalent technique.

**Validates: Requirements 6.1**

### Property 22: Viewport-limited initial render

*For any* viewport size, the initial catalog render should display only the visible items plus a small buffer (10 items).

**Validates: Requirements 6.3**

### Property 23: Delayed scroll loading

*For any* scroll event, additional items should be loaded with debouncing to prevent excessive loading operations.

**Validates: Requirements 6.4**

### Property 24: DOM node reuse on updates

*For any* category filter change, existing DOM nodes should be reused when possible rather than destroyed and recreated.

**Validates: Requirements 6.6**

### Property 25: Transform-based hero animation

*For any* hero carousel animation, CSS transform should be used instead of position properties (left, top).

**Validates: Requirements 7.1**

### Property 26: Will-change during animation

*For any* hero carousel animation cycle, the will-change property should be applied during animation and removed after completion.

**Validates: Requirements 7.2**

### Property 27: Animation pause on hover

*For any* hover event on the hero carousel, the animation should pause (animation-play-state: paused).

**Validates: Requirements 7.3**

### Property 28: Theme persistence

*For any* theme toggle operation, the new theme should be applied to the DOM and persisted to localStorage atomically.

**Validates: Requirements 8.1**

### Property 29: Drawer visibility on toggle

*For any* hamburger menu click, the mobile drawer should become visible (or hidden if already open) with appropriate animation classes applied.

**Validates: Requirements 8.2**

### Property 30: Debounced scroll events

*For any* sequence of rapid scroll events, navbar state changes should be debounced to reduce unnecessary updates.

**Validates: Requirements 8.3**

### Property 31: Navigation closes drawer

*For any* navigation link click when the mobile drawer is open, the drawer should close and scrolling to the target section should be triggered.

**Validates: Requirements 8.4**

### Property 32: CSS custom property theme changes

*For any* theme change, the implementation should modify CSS custom properties (not individual element styles) to apply the theme.

**Validates: Requirements 8.5**

### Property 33: Map loading indicators

*For any* map initialization, loading indicators should be displayed during tile loading and removed when loading completes.

**Validates: Requirements 9.3**

### Property 34: Pin placement on click

*For any* map click event, a delivery pin should be placed at the clicked coordinates.

**Validates: Requirements 9.4**

### Property 35: Debounced form validation

*For any* sequence of rapid form input events on the same field, validation should be debounced to reduce unnecessary validation calls.

**Validates: Requirements 10.1**

### Property 36: Delivery calculation on dropdown change

*For any* subcity dropdown change, delivery fee and ETA should be recalculated and displayed.

**Validates: Requirements 10.2**

### Property 37: Complete form validation

*For any* form submission attempt, all required fields should be validated before allowing submission.

**Validates: Requirements 10.3**

### Property 38: Form state clearing on success

*For any* successful order placement, the form state should be cleared and localStorage should be updated.

**Validates: Requirements 10.5**

### Property 39: Favorites state and storage consistency

*For any* favorite toggle operation, both the favorites state and localStorage should be updated together.

**Validates: Requirements 11.1**

### Property 40: Favorite icon updates with state

*For any* favorites state change for an item, the corresponding favorite icon should be updated to reflect the new state.

**Validates: Requirements 11.2**

### Property 41: Favorites filtering accuracy

*For any* favorites filter application, only items that are marked as favorites should be displayed.

**Validates: Requirements 11.3**

### Property 42: Batched favorites storage writes

*For any* sequence of rapid favorite toggle operations, localStorage writes should be batched into a single write operation.

**Validates: Requirements 11.5**

### Property 43: Event delegation pattern

*For any* collection of interactive elements (favorite buttons, cart buttons), event listeners should be attached to parent containers using event delegation, not individual elements.

**Validates: Requirements 11.4, 12.1**

### Property 44: Modal cleanup on close

*For any* modal close operation, temporary DOM references and event listeners associated with that modal should be removed.

**Validates: Requirements 12.2**

### Property 45: Storage size limit enforcement

*For any* localStorage write operation, the total storage size should remain under the 5MB limit, triggering eviction if necessary.

**Validates: Requirements 12.3**

### Property 46: LRU cache eviction

*For any* cache overflow situation where the size limit is exceeded, the least recently used cache entry should be evicted first.

**Validates: Requirements 12.4**

### Property 47: Timer cleanup on navigation

*For any* page navigation or component unmount event, all active timers and intervals should be cleaned up.

**Validates: Requirements 12.6**

## Testing Strategy

The testing strategy combines property-based testing for universal behaviors with integration tests for performance measurements and external service interactions.

### Property-Based Tests

Property-based tests will validate the correctness properties listed above using a minimum of 100 iterations per property. Each test will:

1. Generate random test data (menu items, cart states, search queries, etc.)
2. Execute the relevant system operation
3. Verify the property holds for the generated inputs
4. Tag the test with the feature name and property reference

Example test structure:

```javascript
import { fc, test } from '@fast-check/vitest';

test.prop([fc.array(fc.menuItem())])('Property 1: Cache data integrity', (menuData) => {
  // Cache the data
  const cached = cacheMenuData(menuData, 'v1.0');
  
  // Load from cache
  const loaded = loadFromCache();
  
  // Verify integrity
  expect(loaded.data).toEqual(menuData);
  expect(loaded.version).toBe('v1.0');
});
```

### Integration Tests

Integration tests will measure timing and performance targets:

```javascript
describe('Performance Integration Tests', () => {
  test('Menu fetch completes within 500ms', async () => {
    const startTime = performance.now();
    await fetchMenuData();
    const duration = performance.now() - startTime;
    expect(duration).toBeLessThan(500);
  });
  
  test('Search filtering completes within 150ms for 200 items', () => {
    const items = generateMenuItems(200);
    const startTime = performance.now();
    searchEngine.performSearch('pizza', items);
    const duration = performance.now() - startTime;
    expect(duration).toBeLessThan(150);
  });
});
```

### Unit Tests

Unit tests will verify specific examples and edge cases:

```javascript
describe('Search Engine', () => {
  test('Empty query returns all items', () => {
    const items = [item1, item2, item3];
    const results = searchEngine.performSearch('', items);
    expect(results).toEqual(items);
  });
  
  test('Case-insensitive matching', () => {
    const items = [{ name: 'Pizza', ...}];
    const results1 = searchEngine.performSearch('pizza', items);
    const results2 = searchEngine.performSearch('PIZZA', items);
    expect(results1).toEqual(results2);
  });
});
```

## Deployment Considerations

### Build Optimization

- **Code splitting**: Split large JavaScript bundles by route
- **Tree shaking**: Remove unused code from production builds
- **Minification**: Minify JavaScript and CSS
- **Compression**: Enable gzip or brotli compression

### CDN Configuration

- **Static assets**: Serve images, CSS, and JS from CDN
- **Cache headers**: Set appropriate cache-control headers
- **Image optimization**: Use WebP format with fallbacks

### Monitoring

- **Performance metrics**: Track Core Web Vitals (LCP, FID, CLS)
- **Error tracking**: Monitor JavaScript errors and network failures
- **Resource timing**: Track asset load times
- **User experience**: Monitor time-to-interactive and page load metrics

## Future Enhancements

1. **Service Worker**: Implement offline support and background sync
2. **Progressive Web App**: Add PWA manifest and app-like experience
3. **Image CDN**: Integrate with image optimization service (Cloudinary, ImageKit)
4. **Code Splitting**: Implement dynamic imports for route-based code splitting
5. **Prefetching**: Prefetch likely navigation targets based on user behavior
6. **WebP Images**: Serve modern image formats with fallbacks
7. **HTTP/2 Push**: Leverage HTTP/2 for critical resource preloading

## Conclusion

This performance optimization design provides a comprehensive solution for improving the Addis Eats application's speed and responsiveness. By implementing caching, lazy loading, debouncing, DOM optimization, and memory management, the application will deliver a smooth user experience across all devices and network conditions. The correctness properties ensure that optimizations maintain functional correctness while achieving performance targets.
