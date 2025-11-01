# Frontend System Design 101 Masterclass

## Table of Contents

- [Introduction](#introduction)
    - [What is Frontend System Design?](#what-is-frontend-system-design)
    - [Why Frontend System Design Matters](#why-frontend-system-design-matters)
    - [Types of Frontend System Design Questions](#types-of-frontend-system-design-questions)
- [Core Fundamentals](#core-fundamentals)
    - [Browser Architecture](#browser-architecture)
        - [Request-Response Lifecycle](#request-response-lifecycle)
        - [Critical Rendering Path](#critical-rendering-path)
        - [Browser Storage Mechanisms](#browser-storage-mechanisms)
    - [Web Fundamentals](#web-fundamentals)
        - [Web Communication](#web-communication)
        - [Web Authentication & Authorization](#web-authentication--authorization)
        - [Web Security](#web-security)
    - [State Management](#state-management)
        - [Client State vs Server State](#client-state-vs-server-state)
        - [State Management Patterns](#state-management-patterns)
        - [Choosing the Right Solution](#choosing-the-right-solution)
        - [Data Normalization](#data-normalization)
    - [Performance & Core Web Vitals](#performance--core-web-vitals)
        - [Metrics That Matter](#metrics-that-matter)
        - [Optimization Techniques](#optimization-techniques)
    - [Accessibility & Internationalization](#accessibility--internationalization)
- [Advanced Concepts](#advanced-concepts)
    - [Real-time Collaboration](#real-time-collaboration)
        - [Operational Transformation (OT)](#operational-transformation-ot)
        - [CRDTs](#crdts)
        - [WebSockets vs Polling vs SSE](#websockets-vs-polling-vs-sse)
    - [WebRTC Implementation](#webrtc-implementation)
    - [Advanced UI Patterns](#advanced-ui-patterns)
        - [Virtualization](#virtualization)
        - [Drag and Drop](#drag-and-drop)
        - [Infinite Scrolling](#infinite-scrolling)
    - [Rendering Patterns](#rendering-patterns)
        - [CSR](#csr)
        - [SSR](#ssr)
        - [ISR](#isr)
        - [SSG](#ssg)
        - [CSR vs SSR vs ISR vs SSG](#csr-vs-ssr-vs-isr-vs-ssg)
    - [Theming & Customization](#theming--customization)
        - [Design Tokens](#design-tokens)
        - [CSS Variables](#css-variables)
        - [Component Theming Patterns](#component-theming-patterns)
- [The RADIO Framework](#the-radio-framework)
    - [Requirements Exploration](#requirements-exploration)
    - [Architecture Design](#architecture-design)
    - [Data Model](#data-model)
    - [Interface Definition](#interface-definition)
    - [Optimizations & Deep Dive](#optimizations--deep-dive)
- [System Design Examples](#system-design-examples)
    - [Social Media Feed (Twitter/Facebook)](#social-media-feed-twitterfacebook)
    - [E-commerce Platform (Amazon)](#e-commerce-platform-amazon)
    - [Collaborative Editor (Google Docs)](#collaborative-editor-google-docs)
    - [Video Streaming (Netflix/YouTube)](#video-streaming-netflixyoutube)
    - [Chat Application (Messenger/Slack)](#chat-application-messengerslack)
- [Interview Strategies](#interview-strategies)
    - [Evaluation Criteria](#evaluation-criteria)
    - [Common Mistakes](#common-mistakes)
    - [Time Management](#time-management)
    - [Communication Tips](#communication-tips)

## Introduction

### What is Frontend System Design?

Frontend system design is the art and science of architecting client-side applications that are scalable, performant, maintainable, and provide exceptional user experiences. Unlike backend system design which focuses on servers, databases, and distributed systems, frontend system design concentrates on browser architecture, user interactions, state management, and client-side performance.

```mermaid
graph TD
    subgraph Traditional System Design
        A[Backend Focus] --> B[Servers & Databases]
        B --> C[Distributed Systems]
        C --> D[Scalability & Load Balancing]
    end
    
    subgraph Frontend System Design
        E[Client Focus] --> F[Browser Architecture]
        F --> G[User Experience]
        G --> H[State & Performance]
    end
    
    style A fill:#ff9999
    style E fill:#99ccff
```

### Why Frontend System Design Matters

Modern web applications are no longer simple document viewers—they're complex, interactive applications that rival desktop software in functionality. Consider applications like:

- **Figma**: Real-time collaborative design with complex canvas rendering
- **Google Docs**: Concurrent editing with conflict resolution
- **Netflix**: Adaptive video streaming with predictive caching
- **Facebook**: Infinite scrolling feeds with real-time updates

These applications require sophisticated frontend architectures that go far beyond basic HTML/CSS/JavaScript knowledge.

### Types of Frontend System Design Questions

There are two primary categories of questions you’ll encounter, based on GreatFrontEnd’s playbook: Applications and UI Components. Expect to design at the right level of detail for the chosen category and focus on client-side architecture, UX, performance, accessibility, and trade-offs.

```mermaid
graph TD
    Q[Frontend System Design Questions] --> A[Applications]
    Q --> C[UI Components]

    A --> A1[News Feed]
    A --> A2[Chat/Messaging]
    A --> A3[E‑commerce]
    A --> A4[Video Streaming]
    A --> A5[Collaborative Apps]

    C --> C1[Autocomplete]
    C --> C3[Modal]
    C --> C5[Rich Text Editor]
    C --> C6[Data Table]
    C --> C8[Multiselect]
```

#### Applications — what to emphasize
- News Feed (Facebook/Twitter): virtualized list, cursor pagination, real‑time updates, optimistic interactions, media handling.
- Messaging/Chat (Messenger/Slack/Discord): WebSocket/SSE, message sync and pagination, typing/read receipts, offline queueing.
- E‑commerce (Amazon/eBay): product listing/search/filter, PDP, cart (hybrid state), checkout resilience, SEO/SSR.
- Video Streaming (Netflix/YouTube): player UI, ABR buffering, analytics and QoE, resume watching.
- Collaborative Apps (Docs/Sheets/Notion): concurrency control (OT/CRDT), presence/cursors, conflict resolution, offline.

Tips for application design:
- Start with high‑level app architecture and key modules, then deep‑dive into 2–3 unique/impactful areas.
- Align with product constraints (scale, devices, offline) and quantify targets (LCP, INP, FPS, memory).
- Discuss progressive enhancement, graceful degradation, and error/edge cases.

#### UI Components — what to emphasize
- Break down subcomponents; define external API (props/options) and internal state/flows.
- Cover accessibility (roles, keyboard, focus management, ARIA), performance, and UX nuances.
- Theming/Customization: design tokens and CSS variables; slot/override patterns; composition over inheritance.

Common component prompts:
- Autocomplete, Dropdown menu, Modal dialog, Image carousel, Rich text editor, Data table (sorting/pagination), Datepicker, Multiselect, Embeddable poll widget.

Interview guidance
- For either type, follow the RADIO framework: clarify Requirements → sketch Architecture → outline Data/Interfaces → dive into Optimizations. See The RADIO Framework below.

---

## Core Fundamentals

### Browser Architecture

Understanding how browsers work is fundamental to designing efficient frontend systems.

#### Request-Response Lifecycle

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant DNS
    participant CDN
    participant Server
    participant Database
    
    User->>Browser: Click "Like" button
    Browser->>Browser: JavaScript Event Handler
    Browser->>DNS: Resolve api.facebook.com
    DNS-->>Browser: IP Address
    Browser->>CDN: HTTPS Request
    CDN->>Server: Forward Request
    Server->>Database: Update like count
    Database-->>Server: Success
    Server-->>CDN: JSON Response
    CDN-->>Browser: Cached Response
    Browser->>Browser: Update DOM
    Browser-->>User: Visual Feedback
```

**Key Concepts:**
1. **DNS Resolution**: Converting domain names to IP addresses
2. **TCP/TLS Handshake**: Establishing secure connections
3. **HTTP Request/Response**: Data transfer protocol
4. **Browser Processing**: Parsing, rendering, and execution

#### Critical Rendering Path

The sequence of steps browsers take to convert HTML, CSS, and JavaScript into pixels on screen:

```mermaid
graph LR
    A[HTML] --> B[DOM Tree]
    C[CSS] --> D[CSSOM Tree]
    B --> E[Render Tree]
    D --> E
    E --> F[Layout]
    F --> G[Paint]
    G --> H[Composite]
    
    style A fill:#e8f5e9
    style C fill:#e3f2fd
    style H fill:#fff3e0
```

**Optimization strategies (explanation-first):**
- Inline only above-the-fold critical CSS or extract it via a build step; load the rest non‑blocking.
- Defer/async non‑critical scripts; keep critical path JS minimal.
- Preload key assets (fonts, hero media) and preconnect/dns‑prefetch critical origins.
- Reduce render‑blocking work: smaller CSS, avoid sync JS on load, prevent layout thrashing.
- Measure with Lighthouse/WebPageTest; aim for LCP < 2.5s, CLS < 0.1, INP < 200ms.

#### Browser Storage Mechanisms

Different storage options serve different purposes in frontend applications:

```mermaid
graph TD
    subgraph Browser Storage
        A[Cookies<br/>4KB] 
        B[LocalStorage<br/>5-10MB]
        C[SessionStorage<br/>5-10MB]
        D[IndexedDB<br/>50MB+]
        E[Cache API<br/>Varies]
    end
    
    A --> F[Auth Tokens]
    B --> G[User Preferences]
    C --> H[Form Data]
    D --> I[Offline Data]
    E --> J[Service Worker Cache]
    
    style A fill:#ffebee
    style B fill:#e8f5e9
    style C fill:#fff3e0
    style D fill:#e3f2fd
    style E fill:#f3e5f5
```

**Decision guide (when to use what):**
- Cookies (≤4KB):
  - Use for session identifiers, CSRF tokens (non‑HttpOnly), AB test bucketing, locale hints.
  - Prefer HttpOnly + Secure + SameSite for auth/session cookies (set server‑side). Not for large payloads or PII.
- localStorage (≈5–10MB, synchronous):
  - Use for UI preferences (theme, density, last‑used tab), dismissals, cached feature flags.
  - Cross‑tab availability; avoid secrets; large writes block the main thread; clear on site data wipe.
- sessionStorage (per‑tab, clears on tab close):
  - Use for multi‑step wizard state, in‑progress form drafts, OAuth state/PKCE verifier.
  - Not shared across tabs/windows; safer than localStorage for transient data.
- IndexedDB (tens/hundreds of MBs, async):
  - Use for offline caches (feed pages, product catalogs), documents/drafts, large key‑value stores, file metadata.
  - Structured queries, transactions, and versioning; suitable for background sync strategies.
- Cache Storage (via Service Worker):
  - Use for HTTP responses: app shell, images, API responses, video segments; enables offline and fast replays.
  - Manage staleness and invalidation (cache keys, TTLs); never store secrets.
- In‑memory (JS variables only):
  - Use for ephemeral UI state that must reset on reload (focus, hover, transient selections).

Comparison — storing auth/session tokens across options

| Aspect | Cookie (HttpOnly, Secure, SameSite) | localStorage | sessionStorage | IndexedDB | Cache Storage |
|---|---|---|---|---|---|
| XSS exposure | Low (HttpOnly not readable by JS) | High | High | High | N/A (not for secrets) |
| CSRF risk | Possible (auto‑sent); mitigate with SameSite/CSRF token | Not auto‑sent | Not auto‑sent | Not auto‑sent | N/A |
| Auto sent with requests | Yes | No | No | No | N/A |
| Scope/lifetime | Per domain/path; controlled expiry | Persist until cleared | Per‑tab; clears on close | Persist until cleared | N/A |
| Recommended for auth? | Yes (best practice) | No | No | No | No |

Takeaways:
- Prefer server‑set HttpOnly cookies for session/auth; combine SameSite=Lax/Strict and CSRF tokens for state‑changing requests.
- Avoid storing tokens in Web Storage/IndexedDB due to XSS theft risk; if unavoidable, harden with CSP, strict sanitization, and short lifetimes.

Notes:
- Encrypt sensitive client data and prefer server/session tokens over client persistence.
- Define retention/eviction strategy and document synchronization behavior (who wins on conflicts?).
 - Storage quotas and eviction vary by browser; implement cache versioning and LRU/TTL policies for IndexedDB/Cache Storage.
 - Consider cross‑device needs: for shared state (e.g., cart), sync to server and reconcile on login; treat client storage as a cache.

### Web Fundamentals

#### Web Communication

- HTTP versions:
  - HTTP/1.1: keep-alive, one request per TCP stream (HOL blocking with slow responses).
  - HTTP/2: binary framing, multiplexing, header compression (HPACK); one connection per origin.
  - HTTP/3: QUIC (UDP) for faster handshake, better loss recovery, and true stream independence.
- Methods & semantics: GET/HEAD (safe, idempotent), PUT (idempotent), PATCH (partial), POST (non-idempotent), DELETE (idempotent by contract).
- Status codes: 200/201/204; 301/302/307/308; 400/401/403/404/409/422/429; 500/502/503/504.
- Content negotiation: Accept/Accept-Language/Accept-Encoding; use Brotli (br) for text.
- Caching: Cache-Control (public, private, max-age, s-maxage, stale-while-revalidate), ETag/If-None-Match, Last-Modified/If-Modified-Since, Vary.
- Patterns: REST, GraphQL (single endpoint; cache by query + variables), gRPC-Web (binary), streaming (SSE), bidirectional (WebSocket).

#### Web Authentication & Authorization

- Sessions vs tokens:
  - Browser apps prefer server-set HttpOnly, Secure, SameSite cookies for sessions; avoid storing access tokens in Web Storage.
  - If tokens are needed, keep in memory only and rotate/shorten lifetimes.
- Authorization: enforce on the server; model with RBAC/ABAC; expose minimal claims/feature flags for UI gating.

Session cookie example:

```http
Set-Cookie: sessionId=abc.def; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600
```

Client-side UI gating (do not rely on this for security):

```js
const canEdit = user.roles.includes('editor');
if (canEdit) showEditButton();
```

#### Web Security

Threats and controls (frontend-focused):
- XSS: escape outputs; sanitize untrusted HTML (e.g., DOMPurify); enable CSP and Trusted Types.
- CSRF: SameSite cookies + CSRF tokens; prefer BFF so cookies aren’t exposed to JS.
- Clickjacking: use frame-ancestors 'none' (or 'self'); avoid legacy X-Frame-Options where possible.
- CORS: scope Access-Control-Allow-Origin precisely; never use "*" with credentials; preflight for non-simple requests.
- Supply chain: lock dependencies; use Subresource Integrity (SRI) for third-party scripts.
- Transport/privacy: HTTPS everywhere, HSTS, no mixed content; minimize PII in logs; set Referrer-Policy.

Security headers (example):

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{{nonce}}' 'strict-dynamic'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; require-trusted-types-for 'script'; upgrade-insecure-requests
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
```

Sanitizing user HTML safely:

```js
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(userHtml);
container.innerHTML = clean;
```

CORS preflight (illustrative):

```http
OPTIONS /api/items HTTP/1.1
Origin: https://app.example.com
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type, authorization

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: content-type, authorization
Access-Control-Max-Age: 600
```

### State Management

#### Client State vs Server State

Understanding the distinction between client and server state is crucial for proper architecture:

```mermaid
graph TD
    subgraph State Types
        A[Application State]
        A --> B[Server State]
        A --> C[Client State]
        
        B --> D[User Data]
        B --> E[Posts/Comments]
        B --> F[Shared Resources]
        
        C --> G[UI State]
        C --> H[Form Input]
        C --> I[Local Preferences]
    end
    
    style B fill:#e3f2fd
    style C fill:#e8f5e9
```

**State Categorization Exercise:**

| Data | Type | Storage Strategy |
|------|------|------------------|
| User Profile | Server State | Cache with TTL |
| Shopping Cart | Hybrid | LocalStorage + Server Sync |
| Modal Open/Closed | Client State | Component State |
| Search Filter | Client State | URL Parameters |
| Feed Posts | Server State | Normalized Store |
| Theme Preference | Client State | LocalStorage |

#### State Management Patterns

```mermaid
graph TD
    A[State Complexity] --> B{How many components need it?}
    B -->|One| C[Component State<br/>useState/useReducer]
    B -->|Few Related| D[Lifting State Up]
    B -->|Many Unrelated| E{Is it server data?}
    E -->|Yes| F[Server State Manager<br/>React Query/SWR]
    E -->|No| G{How complex?}
    G -->|Simple| H[Context API]
    G -->|Complex| I[Redux/Zustand/MobX]
```

#### Choosing the Right Solution

Guidelines:
- Prefer local component state for ephemeral UI concerns; lift state only when multiple siblings need it.
- Use Context sparingly for low-frequency, app-wide values (theme, locale, auth).
- Treat server data as a cache; use data-fetching libraries to manage staleness, retries, and deduplication.
- Reach for a dedicated store (Redux/Zustand/MobX) when many unrelated components coordinate, or when updates must be predictable and traceable.

Examples:
- Filters in a product grid: client state (URL params + component state), derived server query.
- Shopping cart: hybrid (local persistence + server sync) with optimistic updates and reconciliation rules.
- Modal visibility: component state; avoid global flags unless truly cross-cutting.

#### Data Normalization

Normalize server-derived data into entities keyed by id and reference them by ids in lists. This removes duplication across screens, enables O(1) updates, simplifies deduplication, and makes cache invalidation predictable.

When to normalize:
- Large lists/pagination (feeds, catalogs), entities reused across lists (same user/product appearing many times).
- Real-time and optimistic updates with partial patches; offline sync and reconciliation.
- Shared data consumed by many unrelated components.

Skip normalization when data is small, purely local to a component, or not reused elsewhere.

Denormalized API response (example):

```json
{
  "items": [
    {
      "id": "p1",
      "author": { "id": "u1", "name": "Alice" },
      "comments": [
        { "id": "c1", "author": { "id": "u2", "name": "Bob" }, "text": "Nice!" }
      ],
      "text": "Hello"
    }
  ],
  "nextCursor": "..."
}
```

Normalized store shape:

```json
{
  "entities": {
    "users": {
      "u1": { "id": "u1", "name": "Alice" },
      "u2": { "id": "u2", "name": "Bob" }
    },
    "posts": {
      "p1": { "id": "p1", "authorId": "u1", "commentIds": ["c1"], "text": "Hello" }
    },
    "comments": {
      "c1": { "id": "c1", "postId": "p1", "authorId": "u2", "text": "Nice!" }
    }
  },
  "lists": {
    "feed": ["p1"]
  }
}
```

Notes:
- Keep ordering in separate lists; entities remain source of truth.
- Libraries can help (e.g., normalizr, Redux Toolkit createEntityAdapter), but the pattern is library-agnostic.

### Performance & Core Web Vitals

#### Metrics That Matter

```mermaid
graph LR
    subgraph Core Web Vitals
        A[LCP<br/>Largest Contentful Paint<br/>< 2.5s] 
        B[FID<br/>First Input Delay<br/>< 100ms]
        C[CLS<br/>Cumulative Layout Shift<br/>< 0.1]
    end
    
    A --> D[Loading Performance]
    B --> E[Interactivity]
    C --> F[Visual Stability]
    
    style A fill:#e8f5e9
    style B fill:#e3f2fd
    style C fill:#fff3e0
```

#### Optimization Techniques

Focus areas and how to discuss them:
- Code splitting: split by route and intent; lazy‑load non‑critical modules; balance initial JS vs interaction latency.
- Images: serve AVIF/WebP, responsive sizes (srcset/sizes), lazy‑load below‑the‑fold, set width/height to avoid CLS.
- Scheduling: debounce bursty inputs (search), throttle scroll/resize; schedule non‑urgent work with requestIdleCallback.
- Network: compress (Brotli), preconnect critical origins, cache with immutable fingerprints and long max‑age.
- Measure: budgets for JS/CSS/images; verify with Lighthouse, Core Web Vitals, and RUM.

### Accessibility & Internationalization

**Accessibility Checklist (explanation):**
- Use semantic HTML; add ARIA roles/states only when native semantics are insufficient.
- Ensure full keyboard operability and visible focus; trap focus in modals and return focus on close.
- Associate labels with inputs; provide alt text for images; announce dynamic changes via live regions.
- Maintain contrast ratios; respect prefers-reduced-motion and prefers-color-scheme.
- Internationalization: externalize strings, pluralization, RTL support, locale-aware date/number formatting.

---

## Advanced Concepts

### Real-time Collaboration

Real-time collaboration is at the heart of modern applications like Google Docs, Figma, and Notion. Two main approaches dominate this space:

#### Operational Transformation (OT)

Used by Google Docs, OT transforms operations to handle concurrent edits:

```mermaid
sequenceDiagram
    participant Alice
    participant Server
    participant Bob
    
    Note over Alice,Bob: Initial document: "Hello"
    
    Alice->>Server: Insert "Hi " at position 0
    Bob->>Server: Insert " World" at position 5
    
    Server->>Server: Transform operations
    Note over Server: Alice's op: Insert "Hi " at 0<br/>Bob's op: Insert " World" at 8 (transformed)
    
    Server->>Alice: Apply Bob's transformed operation
    Server->>Bob: Apply Alice's operation
    
    Note over Alice,Bob: Final: "Hi Hello World"
```

Discussion points (instead of code):
- Central server transforms conflicting ops so all clients converge; version every op and define transform rules per type.
- Pros: compact ops, simple document model; Cons: intricate transform logic, harder offline reconciliation.
- Best for single‑document editors with an authoritative server; requires robust ack/retry and out‑of‑order handling.

#### CRDTs

Conflict-free Replicated Data Types guarantee convergence without transformation:

```mermaid
graph TD
    subgraph CRDT Structure
        A[Document CRDT]
        A --> B["Character 1<br/>ID&#58; alice-1<br/>Value&#58; 'H'"]
        A --> C["Character 2<br/>ID&#58; alice-2<br/>Value&#58; 'i'"]
        A --> D["Character 3<br/>ID&#58; bob-1<br/>Value&#58; '!'"]
        
        B --> E["Position&#58; between(start, alice-2)"]
        C --> F["Position&#58; between(alice-1, bob-1)"]
        D --> G["Position&#58; between(alice-2, end)"]
    end
    
    style A fill:#e3f2fd
```

Discussion points (instead of code):
- Each change carries a unique identifier and causal ordering; replicas merge without a central authority (eventual consistency).
- Pros: great offline support and simple merging; Cons: metadata growth, tombstones, and compaction needs.
- Good fit: peer‑to‑peer or intermittent connectivity; plan for GC/compaction and snapshotting.

#### WebSockets vs Polling vs SSE

```mermaid
graph TD
    subgraph Communication Patterns
        A[Real-time Needs] --> B{Bidirectional?}
        B -->|Yes| C[WebSocket]
        B -->|No| D{Frequency?}
        D -->|High| E[Server-Sent Events]
        D -->|Low| F[Long Polling]
        D -->|Very Low| G[Short Polling]
    end
    
    C --> H[Chat, Gaming, Collab]
    E --> I[Notifications, Feeds]
    F --> J[Status Updates]
    G --> K[Periodic Checks]
```

**Comparison:**

| Feature | WebSocket | Polling | SSE |
|---------|-----------|---------|-----|
| Direction | Bidirectional | Client→Server | Server→Client |
| Real-time | Yes | No (interval) | Yes |
| Complexity | High | Low | Medium |
| Battery/Resource | High | Medium | Low |
| Firewall Issues | Sometimes | Rarely | Rarely |

### WebRTC Implementation

WebRTC enables peer-to-peer communication for video calls, screen sharing, and file transfers:

```mermaid
sequenceDiagram
    participant Alice
    participant Sig as Signaling Server
    participant Bob
    participant ST as STUN/TURN
    
    Alice->>Sig: Create Room
    Bob->>Sig: Join Room
    
    Alice->>ST: Get ICE Candidates
    ST-->>Alice: Public IP/Port
    
    Alice->>Sig: Send Offer + ICE
    Sig->>Bob: Forward Offer + ICE
    
    Bob->>ST: Get ICE Candidates
    ST-->>Bob: Public IP/Port
    
    Bob->>Sig: Send Answer + ICE
    Sig->>Alice: Forward Answer + ICE
    
    Alice-->>Bob: Direct P2P Connection established
    Bob-->>Alice: Media streams flow directly
```

What to cover instead of code:
- Components: signaling server, ICE (STUN/TURN), peer connection, and media tracks.
- Topologies: P2P for 1:1; SFU for groups; discuss bandwidth, CPU, and latency trade‑offs.
- NAT traversal: ICE candidate gathering, prioritization; TURN fallback when direct paths fail.
- Failure modes: permission denials, network changes, renegotiation, device switches.
- Privacy/Security: permissions UX, E2E keys (if applicable), and recording policies.

### Advanced UI Patterns

#### Virtualization

Virtual scrolling renders only visible items, crucial for large lists:

```mermaid
graph TD
    subgraph Virtual Scrolling
        A[10,000 Items Total]
        B[Viewport: 10 Visible]
        C[Buffer: 5 Above/Below]
        
        A --> D[Only 20 DOM Nodes]
        B --> D
        C --> D
        
        D --> E[99.8% Memory Saved]
    end
    
    style B fill:#e8f5e9
    style E fill:#4caf50,color:#fff
```

What to emphasize:
- Fixed vs dynamic row heights and their impact on scroll math; overscan to prevent blanking.
- Windowing libraries vs custom: trade‑offs in flexibility, accessibility, and performance.
- Placeholders/skeletons, sticky headers, and keyboard navigation considerations.

#### Drag and Drop

Implementing smooth drag and drop with proper visual feedback:

Key considerations:
- Native HTML5 DnD vs pointer events + libraries; mobile support and accessibility implications.
- Reorder logic (compute insertion index), visual affordances (ghost, placeholder), and drop-target discovery.
- Keyboard-accessible DnD patterns and announcements for screen readers.

#### Infinite Scrolling

Implementing performant infinite scroll with loading states:

Interview points:
- Use an IntersectionObserver sentinel; handle backpressure, errors, and end‑of‑list gracefully.
- Preserve scroll position on navigation; deep link support with URL state.
- Consider SEO and accessibility: provide a “Load more” button fallback and announce loading status.

---

### Rendering Patterns

Rendering strategy profoundly impacts startup performance, SEO, operational cost, and developer workflow. The main patterns are Client‑Side Rendering (CSR), Server‑Side Rendering (SSR), Static Site Generation (SSG), and Incremental Static Regeneration (ISR). Most real apps are hybrid (mix per route).

#### CSR

Client renders everything in the browser after downloading JS.

- Pros: simplest hosting, great for authenticated apps, flexible per‑user personalization, low server CPU.
- Cons: slower FCP/LCP without careful skeletons and preloading; SEO depends on crawler JS support; large hydration cost.
- Use for: dashboards, internal tools, heavy interactions, low SEO requirements.

```mermaid
sequenceDiagram
    participant B as Browser
    participant CDN as CDN
    participant API as API
    B->>CDN: GET /
    CDN-->>B: 200 HTML (shell)
    B->>CDN: GET app.js
    CDN-->>B: 200 app.js
    B->>API: GET /data
    API-->>B: 200 JSON
    B->>B: Render UI
```

Practical tips:
- Ship a fast shell: inline critical CSS, defer non‑critical JS, lazy‑load routes and heavy widgets.
- Prefetch next routes/data on hover/idle; cache server data (SWR/React Query) and use service workers where appropriate.

#### SSR

Server renders HTML per request (optionally streamed), then the client hydrates.

- Pros: fast FCP, SEO‑friendly, shareable previews; aligns with CDN caching for semi‑static pages.
- Cons: higher TTFB, server cost under load, hydration mismatches possible, more complex pipelines.
- Use for: marketing/landing pages, public content that needs SEO, personalized but cacheable experiences.

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as App Server
    participant API as API
    B->>S: GET /
    S->>API: Fetch data
    API-->>S: 200 JSON
    S-->>B: 200 HTML (rendered)
    B->>S: GET /assets/app.js
    S-->>B: 200 app.js
    B->>B: Hydrate
```

Practical tips:
- Cache HTML at CDN with appropriate keys; avoid cache fragmentation (be careful with per‑user cookies).
- Stream SSR for above‑the‑fold, progressively hydrate, and split client bundles.

#### ISR

Static output with time‑ or event‑based background revalidation (stale‑while‑revalidate semantics).

- Pros: near‑SSG speed at the edge with bounded staleness; good for huge catalogs.
- Cons: brief stale windows; invalidation orchestration; single‑flight needed to avoid thundering herds.
- Use for: product/detail pages, documentation, blogs/news with frequent edits, marketplace listings.

```mermaid
sequenceDiagram
    participant B as Browser
    participant CDN as CDN
    participant S as Build/Render
    B->>CDN: GET /page
    CDN-->>B: 200 HTML (may be stale)
    Note over CDN,S: Revalidate in background when TTL expires or on demand
    CDN->>S: Regenerate /page
    S-->>CDN: New HTML stored
```

Practical tips:
- Choose TTLs per route; add on‑demand revalidation hooks for critical updates.
- Implement request coalescing during rebuilds; monitor cache hit ratio and rebuild latency.

#### SSG

HTML is generated at build time and served from the CDN.

- Pros: best TTFB/FCP from edge, inexpensive to serve, highly reliable.
- Cons: long builds for large sites; content can be stale until rebuild; limited per‑user personalization (defer to CSR or edge).
- Use for: marketing sites, docs, blogs, static knowledge bases, mostly read‑only content.

```mermaid
graph TD
    A[Build] --> B[Generate HTML]
    B --> C[Upload to CDN]
    C --> D[Serve from Edge]
```

#### CSR vs SSR vs ISR vs SSG

| Aspect | CSR | SSR | ISR | SSG |
|---|---|---|---|---|
| TTFB | Fast (edge HTML shell) | Higher (server work) | Edge‑fast (cached) | Edge‑fast |
| FCP/SEO | Weaker without care; SEO depends on JS | Strong; SEO‑ready | Strong once generated | Strong |
| Freshness | Live (client fetch) | Live (per request) | Bounded by TTL/revalidation | Stale until rebuild |
| Personalization | Easy (client) | Easy (server) | Limited on HTML; personalize via CSR/edge | Limited; CSR for user‑specific |
| Op cost | Low | Medium/High | Low/Medium | Low |

Decision guidance:
- Public SEO pages: prefer SSR/SSG/ISR; massive catalogs: ISR; highly interactive authed dashboards: CSR (or hybrid SSR shell + CSR).
- Personalization at scale: SSR at edge or CSR; avoid cache fragmentation by separating per‑user content from cacheable HTML.
- Always measure: optimize for FCP/LCP and total JS (hydration) rather than one metric alone.

### Theming & Customization

Design for customization so products can change brand, color mode, density, and component look without forking. Favor a token‑driven system, CSS variables for runtime theming, and clear override APIs.

#### Design Tokens

- Purpose: a single source of truth for visual decisions (color, type, spacing, radius, shadow, motion, z‑index).
- Hierarchy: base tokens (raw values) → semantic tokens (intent like bg/surface, text/primary) → component tokens (e.g., button/bg).
- Scales: predictable steps (space 1..n, radius xs..xl, font sizes/weights). Keep naming consistent and technology‑agnostic.

Example (tokens → CSS variables):

```css
:root {
  /* base/semantic */
  --color-bg-surface: #ffffff;
  --color-fg-default: #111827;
  --color-brand-600: #2563eb;
  --space-2: 8px; --space-3: 12px;
  --radius-sm: 4px; --radius-md: 8px;
}
[data-theme="dark"] {
  --color-bg-surface: #0b0f19;
  --color-fg-default: #e5e7eb;
  --color-brand-600: #3b82f6;
}
```

Guidelines:
- Prefer semantic tokens in component styles: background: var(--color-bg-surface) not hardcoded hex.
- Extend with component tokens when needed (e.g., --button-bg, --card-shadow).
- Version and lint tokens; keep contrast and motion guidelines encoded in design review.

#### CSS Variables

- Runtime theming: use custom properties at :root or theme boundaries (e.g., [data-theme="dark"]).
- Cascade works for scoping (nest a dark card inside a light page). Avoid inline styles for theme values; set variables in CSS and consume them in rules.
- Provide fallbacks: color: var(--link, var(--color-brand-600));
- Respect user preferences by defaulting to prefers-color-scheme and allowing manual toggle.

Example theme toggle:

```js
const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
document.documentElement.setAttribute('data-theme', next);
```

#### Component Theming Patterns

Common APIs (pick a small, consistent set):
- Variants/sizes props map to classes or variables (e.g., variant="primary" size="sm").
- Slot/part selectors for sub‑elements (e.g., Button__icon, Card__header) or CSS variables per part (e.g., --btn-icon-size).
- className/style pass‑through for escape hatches; an sx‑style prop (object) if your stack supports it.

Precedence (lowest → highest):
1) component defaults 2) tokens/theme 3) variant/size 4) state (hover/focus/disabled) 5) consumer overrides.

Example button using variables + variants:

```css
.Button { 
  --btn-bg: var(--color-brand-600);
  --btn-fg: #fff;
  --btn-radius: var(--radius-sm);
  --btn-px: var(--space-3); --btn-py: var(--space-2);
  background: var(--btn-bg); color: var(--btn-fg);
  border-radius: var(--btn-radius); padding: var(--btn-py) var(--btn-px);
}
.Button--secondary { --btn-bg: transparent; --btn-fg: var(--color-brand-600); }
.Button__icon { margin-inline-end: 0.5em; }
/* Theming boundary */
[data-theme="dark"] .Button { --btn-bg: #1d4ed8; }
```

Best practices:
- Expose stable part hooks (class names or CSS parts) and document which tokens a component consumes.
- Avoid leaking library‑specific styling primitives into public API unless your stack mandates them.
- Keep overrides minimal and deterministic; test dark mode, high‑contrast, and reduced‑motion variants.

## The RADIO Framework

The RADIO framework provides a structured approach to frontend system design interviews:

```mermaid
graph LR
    A[R - Requirements<br/>15% time] --> B[A - Architecture<br/>20% time]
    B --> C[D - Data Model<br/>10% time]
    C --> D[I - Interface<br/>15% time]
    D --> E[O - Optimizations<br/>40% time]
    
    style A fill:#e8f5e9
    style B fill:#e3f2fd
    style C fill:#fff3e0
    style D fill:#f3e5f5
    style E fill:#ffebee
```

### Requirements Exploration

**Key questions to ask:**
- Functional: core user journeys, MVP vs nice‑to‑have, inputs/outputs, error states, analytics needs.
- Non‑functional: scale (concurrent users, data volume), performance targets (CWV), devices/browsers, offline, accessibility.
- Technical: constraints, integrations, SEO, real‑time needs, security/privacy, release/rollback strategy.

### Architecture Design

**Common Frontend Architecture Patterns:**

```mermaid
graph TD
    subgraph Client Architecture
        A[Application Shell]
        A --> B[Router]
        A --> C[State Manager]
        
        B --> D[View Components]
        D --> E[Presentation Layer]
        D --> F[Container Components]
        
        C --> G[Client Store]
        C --> H[Server Cache]
        
        F --> I[Business Logic]
        I --> J[API Layer]
    end
    
    J --> K[Backend Services]
    
    style A fill:#e3f2fd
    style C fill:#e8f5e9
    style J fill:#fff3e0
```

**Example Architecture for News Feed (talk track):**
- App shell handles routing, auth, and global concerns; feature modules own data fetching and UI composition.
- Separate server‑derived cache (queries) from client UI state; normalize lists for efficient updates.
- API layer abstracts transport; observability captures user timings, errors, and business KPIs.

### Data Model

**Defining Entities and Relationships:**

```mermaid
erDiagram
    USER ||--o{ POST : creates
    USER ||--o{ COMMENT : writes
    POST ||--o{ COMMENT : has
    POST ||--o{ REACTION : receives
    USER ||--o{ REACTION : gives
    
    USER {
        string id
        string name
        string avatar
        timestamp lastActive
    }
    
    POST {
        string id
        string authorId
        string content
        array media
        timestamp created
        object stats
    }
    
    COMMENT {
        string id
        string postId
        string authorId
        string content
        timestamp created
    }
    
    REACTION {
        string userId
        string postId
        string type
    }
```

Data that originates from the server, usually from a database and meant to be seen by multiple people or accessed from multiple different devices. Common examples include user data (name, profile picture) and user-generated data (feed posts, comments).

Client-only data
Client-only data, also commonly known as state, is data that only needs to live on the client and does not have to be sent to the server for writing into the database. Client data can be further broken down into two:

Data to be persisted: Usually user input such as data entered into form fields. These data usually has to be sent to the server and saved into a database for it to be useful.
Ephemeral data: Temporary state that lasts for a short time. Common examples include form validation state, current navigation tab, whether a section is expanded, etc. It's usually acceptable to lose these data when the browser tab is closed.
When listing the data fields, it'd be useful to identify what kind of data that field is, whether it's server-originated data or client-only data.

Data model example
Here's a basic example of data model for the various entities using the News Feed question.

| Source | Entity | Belongs to | Fields |
|---|---|---|---|
| Server | Post | Feed Post | id, created_time, content, image, author (a User), reactions |
| Server | Feed | Feed UI | posts (list of Posts), pagination (pagination metadata) |
| Server | User | Client Store | id, name, profile_photo_url |
| User input (client) | NewPost | Feed Composer UI | message, image |

Depending on how far you progress along in the question and how the requirements have evolved and grown during the interview, you might need to add more fields. It's a dynamic and iterative process.

You might want to write these fields near the components which owns them in your architecture diagram.

### Interface Definition

**API Design for Components (outline):**
- GET /api/feed?cursor=&limit=&filter= — returns posts[], nextCursor, hasMore.
- POST /api/posts — body: content, media[]; returns created post.
- POST /api/posts/:id/reactions — body: type; returns updated counts.
- WebSocket events: post:created/updated/deleted, reaction:added, user:typing.
- Component contracts: props include data, loading/error, and async handlers.

### Optimizations & Deep Dive

**Performance Optimization Strategies:**

```mermaid
graph TD
    A[Optimization Areas] --> B[Network]
    A --> C[Rendering]
    A --> D[Memory]
    A --> E[Computation]
    
    B --> F[Caching<br/>CDN<br/>Compression]
    C --> G[Virtual DOM<br/>Memo<br/>Lazy Load]
    D --> H[Cleanup<br/>WeakMap<br/>Pagination]
    E --> I[Web Workers<br/>Debounce<br/>Throttle]
    
    style A fill:#e3f2fd
    style B fill:#e8f5e9
    style C fill:#fff3e0
    style D fill:#ffebee
    style E fill:#f3e5f5
```

**Implementation focus (what to say):**
- Network: request deduplication, caching, compression, batching; discuss cache keys and invalidation.
- Rendering: memoization, virtualization, selective re-renders, and avoiding layout thrashing.
- Memory: lifecycles/cleanup, pagination, and weak references for large maps.
- Compute: offload heavy work to Web Workers; stream results when possible.

---

## System Design Examples

### Social Media Feed (Twitter/Facebook)

**Requirements:**
- Display chronological/algorithmic feed
- Real-time updates for new posts
- Support likes, comments, shares
- Infinite scrolling with 10k+ posts
- Rich media support (images, videos, polls)

**Architecture:**

```mermaid
graph TD
    subgraph Frontend
        A[Feed Container] --> B[Post List]
        A --> C[Post Composer]
        B --> D[Virtual Scroller]
        D --> E[Post Component]
        E --> F[Interactions]
        E --> G[Media Viewer]
    end
    
    subgraph State Management
        H[Feed Store] --> I[Normalized Posts]
        H --> J[Pagination State]
        K[Realtime Manager] --> L[WebSocket]
    end
    
    subgraph API Layer
        M[REST API] --> N[GraphQL]
        O[WebSocket Server]
    end
    
    A --> H
    C --> M
    K --> O
    H --> M
```

Talk track:
- Requirements: real‑time updates, infinite scroll, reactions, media, accessibility.
- Architecture: virtualized list, normalized cache, optimistic UI, WebSocket fan‑out, graceful degradation.
- Trade‑offs: push vs poll, pagination strategy (cursor vs offset), consistency vs latency.
- Edge cases: duplicate events, rollback on errors, media preloading, blocked users.

### E-commerce Platform (Amazon)

**Requirements:**
- Product catalog with search/filter
- Shopping cart with persistence
- Real-time inventory updates
- Checkout flow with payment
- Order tracking

**Architecture:**

```mermaid
graph TD
    subgraph Product Discovery
        A[Search Bar] --> B[Filters]
        B --> C[Product Grid]
        C --> D[Product Card]
    end
    
    subgraph Product Detail
        E[Image Gallery] --> F[Zoom Feature]
        G[Product Info] --> H[Add to Cart]
        I[Reviews] --> J[Rating System]
    end
    
    subgraph Cart & Checkout
        K[Cart Manager] --> L[Local Storage]
        K --> M[Price Calculator]
        N[Checkout Flow] --> O[Payment Gateway]
    end
    
    subgraph State
        P[Product Cache] --> Q[Inventory Updates]
        R[Cart State] --> S[Sync Service]
    end
```

**Talk track:**
- Requirements: browse/search/filter, cart persistence across devices, inventory accuracy, checkout resilience.
- Architecture: product cache with faceted search, cart as hybrid state, optimistic cart updates with server reconciliation.
- Trade‑offs: consistency vs UX in cart, SSR/SEO for listing pages, image/CDN strategy.
- Edge cases: stockouts during checkout, price changes, partial refunds, multi‑currency/tax.

### Collaborative Editor (Google Docs)

**Requirements:**
- Real-time collaborative editing
- Conflict resolution
- Cursor position tracking
- Version history
- Offline editing with sync

**Talk track:**
- Requirements: concurrent edits, presence, cursors, history, offline.
- OT vs CRDT: choose based on topology and offline needs; discuss transform rules vs metadata growth.
- Architecture: editor core, sync engine, presence service, persistence and snapshots.
- Edge cases: conflicting edits, undo/redo semantics, late joins, selection mapping across versions.

### Video Streaming (Netflix/YouTube)

**Requirements:**
- Adaptive bitrate streaming
- Video player controls
- Buffering strategy
- Recommendations
- Watch progress sync

**Architecture:**

```mermaid
graph TD
    subgraph Video Player
        A[Player UI] --> B[Controls]
        B --> C[Playback Engine]
        C --> D[Buffer Manager]
        D --> E[Adaptive Bitrate]
    end
    
    subgraph Streaming
        F[Manifest Parser] --> G[Segment Fetcher]
        G --> H[DRM Handler]
        E --> G
    end
    
    subgraph Analytics
        I[Quality Monitor] --> J[Playback Events]
        J --> K[User Behavior]
    end
    
    C --> I
```

**Talk track:**
- Requirements: ABR, smooth playback, DRM, analytics, resume watching.
- Player pipeline: manifest parsing, segment fetching, buffer management, ABR policy (throughput‑ vs buffer‑based).
- Trade‑offs: latency vs quality, startup delay vs buffering risk, prefetch next episode.
- Edge cases: network variability, codec/DRM support, seek behavior and keyframes.

### Chat Application (Messenger/Slack)

**Requirements:**
- Real-time messaging
- Message status (sent/delivered/read)
- Typing indicators
- File sharing
- Message history sync

**Talk track:**
- Requirements: real‑time delivery, typing/read receipts, retries, attachments, search.
- Architecture: conversations cache, message store, WebSocket events, HTTP pagination/backfill.
- Trade‑offs: delivery semantics (at‑least‑once vs exactly‑once UX), ordering across devices, presence model.
- Edge cases: reconnection/backfill, duplicate messages, attachment upload failures, encryption.

---

## Interview Strategies

### Evaluation Criteria

Interviewers evaluate candidates across six key dimensions:

```mermaid
graph TD
    A[Evaluation Criteria] --> B[Problem Exploration]
    A --> C[Architecture]
    A --> D[Technical Proficiency]
    A --> E[Tradeoff Analysis]
    A --> F[Product Sense]
    A --> G[Communication]
    
    B --> B1[Requirements gathering]
    C --> C1[Component design]
    D --> D1[Domain knowledge]
    E --> E1[Multiple solutions]
    F --> F1[User focus]
    G --> G1[Clear explanation]
    
    style A fill:#e3f2fd
```

Guidance by axis (what strong performance looks like and common pitfalls):

#### Problem Exploration
- What good looks like: clarifies users, goals, scope, constraints (scale, devices, offline, SEO), success metrics, and risks; states assumptions explicitly; uncovers edge cases and failure modes early.
- Red flags: jumps to solutions, ignores constraints, vague requirements, no quantification, no assumptions/risk callouts.

#### Architecture
- What good looks like: clear component/module boundaries, data flow, state ownership (client vs server), rendering strategy choice (CSR/SSR/SSG/ISR) with rationale, caching and invalidation plan, resilience (retries, backoff), observability (logs/metrics/traces), and deployment/CDN strategy.
- Red flags: monolithic diagrams, unclear ownership, over‑engineering, no cache strategy, ignores hydration/perf cost, hand‑waves integration points.

#### Technical Proficiency
- What good looks like: solid grasp of web fundamentals (HTTP/2/3, caching, TLS), browser rendering pipeline, state management patterns, accessibility, security (XSS/CSRF/CORS/CSP), performance (CWV), and realistic APIs; identifies bottlenecks and proposes concrete fixes.
- Red flags: buzzwords without depth, ignores security/privacy, wrong protocol assumptions, impractical APIs, no measurement mindset.

#### Tradeoff Analysis
- What good looks like: presents 2–3 alternatives, compares with evidence (latency, cost, complexity), quantifies where possible, chooses deliberately, and describes rollback/iteration plan.
- Red flags: single solution mindset, hand‑wavy pros/cons, no decision criteria, ignores operational cost and team velocity.

#### Product Sense
- What good looks like: user‑centric flows, progressive enhancement and graceful degradation, accessibility by default, empty/error/loading states, analytics/experimentation hooks, and sensible scope cuts for MVP vs v2.
- Red flags: perfect‑world assumptions, ignores UX nuances, no fallback for JS disabled/slow networks, no success metrics.

#### Communication
- What good looks like: structured narrative (requirements → architecture → data/interfaces → optimizations), crisp diagrams, time management, listens and adapts to hints, and summarizes decisions and tradeoffs.
- Red flags: disorganized thinking, meandering, defensive when challenged, runs out of time without prioritizing.

Mini‑checklist to self‑evaluate: Did I quantify targets? Declare assumptions? Draw data/state boundaries? Pick a rendering strategy? Explain caching and invalidation? Address security, accessibility, and observability? State tradeoffs and a plan B?

### Common Mistakes

**Avoid These Pitfalls:**

| Mistake | Why It Happens | How to Avoid |
|---------|---------------|--------------|
| Jumping to implementation | Nervousness, eager to show coding skills | Always clarify requirements first |
| Over-engineering | Trying to impress | Start simple, iterate |
| Ignoring hints | Tunnel vision | Listen actively, be flexible |
| Using buzzwords incorrectly | Trying to sound knowledgeable | Only use terms you understand |
| Not considering scale | Focusing on functionality only | Always discuss scalability |
| Forgetting about UX | Engineering-only mindset | Think like a user |

### Time Management

**45-Minute Interview Breakdown:**

```mermaid
pie title Time Allocation
    "Requirements" : 7
    "Architecture" : 10
    "Data Model" : 5
    "APIs" : 8
    "Deep Dive" : 25
    "Q&A" : 5
```

### Communication Tips

**Effective Communication Patterns:**
- Structured thinking: “Let me confirm the requirements, then sketch the architecture, and dive into critical paths.”
- Trade‑offs: “Option A prioritizes startup performance; Option B improves interactivity. Given LCP goals, I’d start with A.”
- Clarifications: scale, SLAs/SLOs, devices, offline, SEO, accessibility, security/privacy.
- Narration: think aloud, state assumptions, and explicitly call out risks and mitigations.

---





