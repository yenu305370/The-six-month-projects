# Habesha Eatery • Kitchen Display System (KDS)

An event-driven, real-time Kitchen Display System (KDS) and telemetry console built for high-throughput restaurant orchestration. It models stage-by-stage culinary workflows using asynchronous JavaScript, Promise-based state management, and a high-contrast Habesha-themed UI.

---

## Features

- **Sequential & Parallel Concurrency:** Stage-by-stage batch execution using `Promise.all()` alongside independent single-item preparation pipelines.
- **Dynamic CSS Animations:** Synchronized linear progress transitions bound to cooking durations.
- **Real-Time Telemetry Feed:** Timestamped operational logs detailing order lifecycles and station triggers.
- **Accessible & Responsive Interface:** Dark luxury UI powered by CSS Grid, Flexbox, custom CSS custom properties, and WCAG AA-compliant contrast ratios.

---

## Tech Stack

- **HTML5:** Semantic layout and structured station containers.
- **CSS3:** Custom properties (variables), Glassmorphism, CSS Grid, and linear transitions.
- **JavaScript (ES6+):** Asynchronous flow (`async/await`, `Promises`, `setTimeout`), Array manipulation (`map`, `reduce`), and DOM mutation.

---

## Architecture Overview

habesha-kds/
├── index.html # Application view structure and telemetry wrapper
├── style.css # Design tokens, responsive grid, and UI states
├── app.js # Menu configuration, async pipeline, and telemetry engine
└── README.md # Project documentation

### Key Modules

- **State Management (`app.js`):** Tracks metrics (`totalCount`, `activeCount`, `completedCount`) and updates header ribbons dynamically.
- **Async Execution Engine (`prepareItem`):** Disables controls, binds CSS animation timing dynamically via inline styles, and resolves completion promises.
- **Service Orchestrator (`runRestaurantService`):** Iterates sequentially through courses while executing station items concurrently within each course.

---

## Getting Started

1. Clone or download the repository:

   ```bash
   git clone [https://github.com/sq2-yenenensh-shaka/habesha-kds.git](https://github.com/sq2-yenenesh-shaka/habesha-kds.git)
   cd habesha-kds


   Usage

   Fire Full Feast: Triggers automated course-by-course preparation (Drinks → Starters → Mains → Coffee Ceremony).
   ```

Individual Cook: Triggers individual ticket cooking queues on demand.

Clear / Reset: Purges telemetry buffers and resets station states to Ready.
