# Luxury Interior Design Platform — System Design Document

**Version:** 1.0  
**Date:** May 2026  
**Classification:** Architecture & Product Specification

---

## Table of Contents

1. [System Analysis](#1-system-analysis)
2. [Database Schema](#2-database-schema)
3. [UI/UX Structure](#3-uiux-structure)
4. [Sitemap](#4-sitemap)
5. [Admin Panel Structure](#5-admin-panel-structure)
6. [API Architecture](#6-api-architecture)
7. [Performance & SEO Best Practices](#7-performance--seo-best-practices)
8. [Advanced Feature Suggestions](#8-advanced-feature-suggestions)

---

## 1. System Analysis

### 1.1 User Roles

| Role | Description |
|---|---|
| **Guest** | Browses designs, views gallery, reads blog, submits consultation requests |
| **Registered Client** | All guest capabilities + saves wishlists, tracks consultation status, compares designs |
| **Designer / Content Manager** | Manages designs, categories, components, blog posts |
| **Admin** | Full system access including user management, analytics, SEO tools, settings |

---

### 1.2 Use Case Diagram (Described)

```
┌────────────────────────────────────────────────────────────────┐
│                      SYSTEM BOUNDARY                           │
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                      GUEST                              │  │
│  │  ● Browse Home Page                                     │  │
│  │  ● Filter & Search Design Gallery                       │  │
│  │  ● View Design Detail                                   │  │
│  │  ● View Category / Component Hierarchy                  │  │
│  │  ● Submit Consultation Request (with file upload)       │  │
│  │  ● Read Blog                                            │  │
│  │  ● Switch Language (AR / EN)                            │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                  REGISTERED CLIENT                      │  │
│  │  ● All Guest actions                                    │  │
│  │  ● Save / Manage Wishlist                               │  │
│  │  ● Compare Designs Side-by-Side                         │  │
│  │  ● Track Consultation Request Status                    │  │
│  │  ● Receive Email / WhatsApp Notifications               │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │               DESIGNER / CONTENT MANAGER                │  │
│  │  ● CRUD: Designs, Categories, Components                │  │
│  │  ● Upload & Manage Media                                │  │
│  │  ● Manage Blog Posts                                    │  │
│  │  ● View Consultation Requests                           │  │
│  │  ● Update Request Status                                │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                       ADMIN                             │  │
│  │  ● All Designer actions                                 │  │
│  │  ● Manage Users & Roles                                 │  │
│  │  ● View Analytics Dashboard                             │  │
│  │  ● Manage SEO (meta, sitemap, structured data)          │  │
│  │  ● Manage Testimonials                                  │  │
│  │  ● Configure System Settings                            │  │
│  └─────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

---

### 1.3 User Stories

#### Guest / Public

- **US-01:** As a visitor, I want to browse featured interior design projects on the home page so I can quickly understand the company's portfolio quality.
- **US-02:** As a visitor, I want to filter the gallery by room type, design style, and apartment size so I can find designs relevant to my needs.
- **US-03:** As a visitor, I want to view a detailed design page with a full image gallery, material list, and cost estimate so I can evaluate suitability.
- **US-04:** As a visitor, I want to submit a consultation request with my contact details and floor plan so I can get a professional quote.
- **US-05:** As a visitor, I want to read blog articles about design trends so I can stay informed.
- **US-06:** As a visitor, I want to switch between Arabic and English so I can use the site in my preferred language.

#### Registered Client

- **US-07:** As a client, I want to save designs to a wishlist so I can revisit and compare them later.
- **US-08:** As a client, I want to compare two or three designs side-by-side so I can make an informed decision.
- **US-09:** As a client, I want to track the status of my consultation request so I know when to expect a response.

#### Admin / Designer

- **US-10:** As a designer, I want to add a new interior design with multiple images, videos, material lists, and tags so clients can explore it fully.
- **US-11:** As an admin, I want to see a dashboard of views, request counts, and popular designs so I can understand business performance.
- **US-12:** As an admin, I want to manage SEO metadata per page so the site ranks well in search engines.
- **US-13:** As an admin, I want to update the status of a consultation request (New → Under Review → Contacted → Completed) and notify the client.

---

### 1.4 Data Flow Diagram

```
CLIENT BROWSER
     │
     ▼
[CDN / Edge Cache]  ────────► [AWS S3 / Cloud Storage]
     │                           (images, videos, docs)
     ▼
[React Frontend (Next.js)]
     │  REST + JWT
     ▼
[Laravel API Gateway]
     │
     ├──► [Auth Service]         (JWT, role verification)
     ├──► [Design Service]       (gallery, filters, details)
     ├──► [Category Service]     (hierarchical categories)
     ├──► [Consultation Service] (form submission, status)
     ├──► [Blog Service]         (posts, tags, comments)
     ├──► [Wishlist Service]     (user-specific saves)
     ├──► [Admin Service]        (CRUD, analytics, SEO)
     └──► [Notification Service] (email via SMTP, WhatsApp API)
              │
              ▼
         [MySQL Database]
```

---

## 2. Database Schema

### 2.1 Entity Relationship Overview

```
users ──────────── consultation_requests
  │                       │
  │                       └─── request_files
  └── wishlists ── wishlist_items
                          │
                    designs ──── design_images
                       │   └─── design_tags
                       │   └─── design_components
                       │              │
                       │        components ─── component_images
                       │
                    categories (self-referencing tree)
                       │
                    sub_categories
```

---

### 2.2 Table Definitions

#### `users`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | Auto-increment |
| name | VARCHAR(150) | |
| email | VARCHAR(191) UNIQUE | |
| phone | VARCHAR(30) | |
| password | VARCHAR(255) | Hashed (bcrypt) |
| role | ENUM('admin','designer','client') | Default: 'client' |
| preferred_language | ENUM('en','ar') | Default: 'en' |
| email_verified_at | TIMESTAMP NULL | |
| created_at / updated_at | TIMESTAMP | |

---

#### `categories`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| parent_id | BIGINT UNSIGNED FK → categories.id NULL | Self-referencing |
| slug | VARCHAR(191) UNIQUE | |
| name_en | VARCHAR(191) | |
| name_ar | VARCHAR(191) | |
| description_en | TEXT NULL | |
| description_ar | TEXT NULL | |
| icon | VARCHAR(255) NULL | Icon URL or class |
| sort_order | SMALLINT | |
| is_active | BOOLEAN | Default: true |
| created_at / updated_at | TIMESTAMP | |

**Example hierarchy:**  
`Apartments (root) → Bedroom (child) → Bed / Wardrobe / Lighting (grandchild)`

---

#### `designs`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| category_id | BIGINT UNSIGNED FK → categories.id | Room type |
| slug | VARCHAR(191) UNIQUE | SEO-friendly |
| title_en | VARCHAR(255) | |
| title_ar | VARCHAR(255) | |
| description_en | TEXT | |
| description_ar | TEXT | |
| design_style | ENUM('modern','classic','neo_classical','minimal','luxury') | |
| apartment_size | ENUM('small','medium','large') | <50 / 50-100 / >100 m² |
| area_m2 | DECIMAL(8,2) NULL | |
| approximate_cost | DECIMAL(12,2) NULL | |
| currency | VARCHAR(10) | Default: 'USD' |
| color_palette | JSON | Array of hex strings |
| materials | JSON | Array of material strings |
| video_url | VARCHAR(500) NULL | YouTube / Vimeo embed |
| is_featured | BOOLEAN | Default: false |
| is_published | BOOLEAN | Default: false |
| view_count | INT UNSIGNED | Default: 0 |
| meta_title | VARCHAR(255) NULL | |
| meta_description | VARCHAR(500) NULL | |
| created_by | BIGINT UNSIGNED FK → users.id | |
| created_at / updated_at | TIMESTAMP | |
| deleted_at | TIMESTAMP NULL | Soft delete |

---

#### `design_images`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| design_id | BIGINT UNSIGNED FK → designs.id | |
| image_url | VARCHAR(500) | S3 URL |
| thumbnail_url | VARCHAR(500) | S3 URL (optimized) |
| alt_en | VARCHAR(255) NULL | |
| alt_ar | VARCHAR(255) NULL | |
| is_cover | BOOLEAN | Default: false |
| sort_order | SMALLINT | |
| created_at / updated_at | TIMESTAMP | |

---

#### `design_tags`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| name_en | VARCHAR(100) UNIQUE | |
| name_ar | VARCHAR(100) UNIQUE | |

#### `design_tag_pivot` (Many-to-Many)
| Column | Type |
|---|---|
| design_id | BIGINT UNSIGNED FK |
| tag_id | BIGINT UNSIGNED FK |

---

#### `components`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| category_id | BIGINT UNSIGNED FK → categories.id | |
| name_en | VARCHAR(255) | |
| name_ar | VARCHAR(255) | |
| description_en | TEXT NULL | |
| description_ar | TEXT NULL | |
| price | DECIMAL(12,2) NULL | |
| material_type | VARCHAR(191) NULL | |
| dimensions | VARCHAR(191) NULL | e.g. "200×150×90 cm" |
| manufacturer | VARCHAR(191) NULL | |
| is_active | BOOLEAN | Default: true |
| created_at / updated_at | TIMESTAMP | |

---

#### `component_images`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| component_id | BIGINT UNSIGNED FK → components.id | |
| image_url | VARCHAR(500) | |
| sort_order | SMALLINT | |
| created_at / updated_at | TIMESTAMP | |

---

#### `design_components` (Many-to-Many with notes)
| Column | Type | Notes |
|---|---|---|
| design_id | BIGINT UNSIGNED FK | |
| component_id | BIGINT UNSIGNED FK | |
| notes | TEXT NULL | Design-specific notes |
| quantity | TINYINT | Default: 1 |

---

#### `consultation_requests`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| user_id | BIGINT UNSIGNED FK NULL | Nullable (guests) |
| name | VARCHAR(150) | |
| phone | VARCHAR(30) | |
| email | VARCHAR(191) | |
| city | VARCHAR(100) | |
| apartment_area | DECIMAL(8,2) NULL | m² |
| design_type | VARCHAR(191) NULL | Preferred style |
| budget | DECIMAL(12,2) NULL | |
| budget_currency | VARCHAR(10) | Default: 'USD' |
| number_of_rooms | TINYINT UNSIGNED NULL | |
| description | TEXT NULL | |
| status | ENUM('new','under_review','contacted','completed') | Default: 'new' |
| admin_notes | TEXT NULL | Internal notes |
| assigned_to | BIGINT UNSIGNED FK → users.id NULL | Assigned designer |
| created_at / updated_at | TIMESTAMP | |

---

#### `request_files`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| request_id | BIGINT UNSIGNED FK → consultation_requests.id | |
| file_url | VARCHAR(500) | S3 URL |
| file_name | VARCHAR(255) | Original filename |
| file_type | VARCHAR(50) | pdf, image, dwg, etc. |
| file_size | INT UNSIGNED | Bytes |
| created_at | TIMESTAMP | |

---

#### `wishlists`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| user_id | BIGINT UNSIGNED FK → users.id | |
| name | VARCHAR(191) | Default: 'My Wishlist' |
| created_at / updated_at | TIMESTAMP | |

#### `wishlist_items`
| Column | Type |
|---|---|
| wishlist_id | BIGINT UNSIGNED FK |
| design_id | BIGINT UNSIGNED FK |
| added_at | TIMESTAMP |

---

#### `blog_posts`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| author_id | BIGINT UNSIGNED FK → users.id | |
| slug | VARCHAR(191) UNIQUE | |
| title_en | VARCHAR(255) | |
| title_ar | VARCHAR(255) | |
| body_en | LONGTEXT | |
| body_ar | LONGTEXT | |
| cover_image_url | VARCHAR(500) NULL | |
| is_published | BOOLEAN | Default: false |
| published_at | TIMESTAMP NULL | |
| meta_title | VARCHAR(255) NULL | |
| meta_description | VARCHAR(500) NULL | |
| view_count | INT UNSIGNED | Default: 0 |
| created_at / updated_at | TIMESTAMP | |
| deleted_at | TIMESTAMP NULL | Soft delete |

---

#### `testimonials`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| client_name | VARCHAR(150) | |
| city | VARCHAR(100) NULL | |
| rating | TINYINT UNSIGNED | 1–5 |
| quote_en | TEXT | |
| quote_ar | TEXT | |
| avatar_url | VARCHAR(500) NULL | |
| is_published | BOOLEAN | Default: false |
| sort_order | SMALLINT | |
| created_at / updated_at | TIMESTAMP | |

---

#### `seo_metadata`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| page_key | VARCHAR(191) UNIQUE | e.g. 'home', 'gallery' |
| meta_title_en | VARCHAR(255) NULL | |
| meta_title_ar | VARCHAR(255) NULL | |
| meta_description_en | VARCHAR(500) NULL | |
| meta_description_ar | VARCHAR(500) NULL | |
| og_image_url | VARCHAR(500) NULL | |
| structured_data | JSON NULL | Schema.org JSON-LD |
| updated_at | TIMESTAMP | |

---

#### `page_views` (Analytics)
| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| viewable_type | VARCHAR(191) | Polymorphic (Design, BlogPost) |
| viewable_id | BIGINT UNSIGNED | |
| ip_address | VARCHAR(45) | IPv4/IPv6 |
| user_agent | TEXT NULL | |
| session_id | VARCHAR(191) NULL | |
| viewed_at | TIMESTAMP | |

---

## 3. UI/UX Structure

### 3.1 Design System

| Token | Value |
|---|---|
| Primary Color | `#C8A96E` (Warm Gold) |
| Secondary Color | `#1A1A2E` (Deep Charcoal) |
| Background | `#FAF8F5` (Off-White / Warm Cream) |
| Surface | `#FFFFFF` |
| Accent | `#8B7355` (Muted Bronze) |
| Text Primary | `#2C2C2C` |
| Text Secondary | `#7A7A7A` |
| Heading Font | `Cormorant Garamond` (serif, luxury editorial) |
| Body Font | `Inter` / `DM Sans` (clean, readable) |
| Arabic Font | `Noto Naskh Arabic` |
| Border Radius | `4px` (sharp, architectural) |
| Base Spacing | `8px` grid |

**Motion principles:** 300–500ms ease transitions, scroll-triggered fade-in, parallax on hero, staggered card entries.

---

### 3.2 Home Page Layout

```
┌────────────────────────────────────────────────────────────────┐
│  NAVIGATION BAR (sticky, transparent → solid on scroll)       │
│  Logo | Home  Gallery  Blog  About  Contact  [Book Now]  EN/AR │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  HERO SECTION (full-viewport, auto-sliding images or video)   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                  [Full-bleed image/video]                │  │
│  │                                                          │  │
│  │   Headline:  "Where Luxury Meets Living"                 │  │
│  │   Sub:       "Bespoke interior design for discerning..." │  │
│  │                                                          │  │
│  │              [ Book a Consultation ]  [ View Portfolio ] │  │
│  └──────────────────────────────────────────────────────────┘  │
│  Slide indicators (dots) + prev/next arrows                    │
├────────────────────────────────────────────────────────────────┤
│  DESIGN STYLE CATEGORIES  (horizontal scroll on mobile)        │
│  ┌────────┐ ┌─────────┐ ┌───────────┐ ┌─────────┐ ┌───────┐  │
│  │ Modern │ │ Classic │ │Neo-Classic│ │ Minimal │ │Luxury │  │
│  └────────┘ └─────────┘ └───────────┘ └─────────┘ └───────┘  │
├────────────────────────────────────────────────────────────────┤
│  FEATURED PROJECTS  (masonry grid, 3 columns → 1 on mobile)   │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
│  │  Project 1   │ │  Project 2   │ │  Project 3   │          │
│  │  [Image]     │ │  [Image]     │ │  [Image]     │          │
│  │  Title       │ │  Title       │ │  Title       │          │
│  │  Style · m²  │ │  Style · m²  │ │  Style · m²  │          │
│  └──────────────┘ └──────────────┘ └──────────────┘          │
│                      [ View All Designs ]                      │
├────────────────────────────────────────────────────────────────┤
│  COMPANY OVERVIEW  (two-column: text left, image right)        │
│  Mission statement + key statistics (projects, years, clients) │
├────────────────────────────────────────────────────────────────┤
│  TESTIMONIALS CAROUSEL                                         │
│  ← Quote | Client Name | City | ★★★★★ →                       │
├────────────────────────────────────────────────────────────────┤
│  CTA BANNER (full-width, gold background)                      │
│  "Ready to transform your space?"  [ Book Your Consultation ] │
├────────────────────────────────────────────────────────────────┤
│  FOOTER                                                        │
│  Logo | Links | Social Icons | Phone | Email | WhatsApp        │
│  © 2026  |  Privacy Policy  |  Sitemap                        │
└────────────────────────────────────────────────────────────────┘
```

---

### 3.3 Design Gallery Page

```
┌────────────────────────────────────────────────────────────────┐
│  PAGE HEADER:  "Our Portfolio"                                 │
│  Breadcrumb: Home > Gallery                                    │
├────────────────────────────────────────────────────────────────┤
│  FILTER BAR (sticky below nav on scroll)                       │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Room Type: [All] [Bedroom] [Reception] [Kitchen] [Bath]  │  │
│  │ Style:     [All] [Modern] [Classic] [Neo-Classic] ...    │  │
│  │ Size:      [All] [<50m²]  [50-100m²] [>100m²]           │  │
│  │ Search: [___________________]    Sort: [Newest ▼]        │  │
│  └──────────────────────────────────────────────────────────┘  │
├────────────────────────────────────────────────────────────────┤
│  RESULTS COUNT:  "Showing 24 of 87 designs"                   │
│                                                                │
│  MASONRY / GRID  (3 col desktop, 2 col tablet, 1 col mobile)  │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
│  │  [Cover Img] │ │  [Cover Img] │ │  [Cover Img] │          │
│  │  [Hover: ♥]  │ │  [Hover: ♥]  │ │  [Hover: ♥]  │          │
│  │  Title       │ │  Title       │ │  Title       │          │
│  │  Style  · m² │ │  Style  · m² │ │  Style  · m² │          │
│  │  Room Type   │ │  Room Type   │ │  Room Type   │          │
│  └──────────────┘ └──────────────┘ └──────────────┘          │
│                                                                │
│                    [ Load More / Pagination ]                  │
└────────────────────────────────────────────────────────────────┘
```

---

### 3.4 Design Detail Page

```
┌────────────────────────────────────────────────────────────────┐
│  Breadcrumb: Home > Gallery > Modern Bedroom Suite             │
├────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────┐  ┌───────────────────────┐  │
│  │  MAIN IMAGE (large)          │  │  DETAILS PANEL        │  │
│  │  [Full image / slider]       │  │  Title                │  │
│  │                              │  │  Style | Room | Size  │  │
│  │  ○ ○ ● ○ ○  (5+ thumbnails) │  │  Area: 85 m²          │  │
│  └──────────────────────────────┘  │  Cost: ~$18,000       │  │
│                                    │                       │  │
│  VIDEO EMBED (if available)        │  Color Palette        │  │
│                                    │  ■ ■ ■ □ ■            │  │
│                                    │                       │  │
│                                    │  [ ♥ Save Design ]    │  │
│                                    │  [ ⊕ Add to Compare ] │  │
│                                    │  [ Book Consultation ]│  │
│                                    └───────────────────────┘  │
├────────────────────────────────────────────────────────────────┤
│  TABS:  Description | Materials | Components | Tags           │
│  ─────────────────────────────────────────────────────────    │
│  DESCRIPTION TAB:                                             │
│    Detailed written description of the design concept         │
│  ─────────────────────────────────────────────────────────    │
│  MATERIALS TAB:                                               │
│    ● Flooring: Italian Marble 60×60                           │
│    ● Walls: Venetian Plaster (Ivory)                          │
│    ● Ceiling: Gypsum with hidden lighting                     │
│  ─────────────────────────────────────────────────────────    │
│  COMPONENTS TAB:  (grid of component cards with images)       │
│    ┌──────────┐  ┌──────────┐  ┌──────────┐                 │
│    │  Bed     │  │ Wardrobe │  │ Lighting │                 │
│    │  [photo] │  │  [photo] │  │  [photo] │                 │
│    │ $2,400   │  │  $3,100  │  │   $800   │                 │
│    └──────────┘  └──────────┘  └──────────┘                 │
├────────────────────────────────────────────────────────────────┤
│  RELATED DESIGNS  (horizontal scroll)                         │
└────────────────────────────────────────────────────────────────┘
```

---

### 3.5 Consultation Form Page

```
┌────────────────────────────────────────────────────────────────┐
│  HEADER:  "Start Your Design Journey"                         │
│  Subtitle: "Fill in the form below and we'll get back to you" │
├────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────┐   │
│  │  STEP 1 of 3: Personal Information                     │   │
│  │                                                        │   │
│  │  Full Name*      [________________________]            │   │
│  │  Phone*          [________________________]            │   │
│  │  Email*          [________________________]            │   │
│  │  City*           [________________________]            │   │
│  │                                                        │   │
│  │                              [ Next → ]               │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  STEP 2 of 3: Project Details                          │   │
│  │                                                        │   │
│  │  Apartment Area (m²)*   [_______]                      │   │
│  │  Number of Rooms*        [ 1 ▼ ]                       │   │
│  │  Design Style*          [ Modern ▼ ]                   │   │
│  │  Budget (USD)*          [________________________]     │   │
│  │                                                        │   │
│  │  Description:                                          │   │
│  │  [                                                 ]   │   │
│  │  [                                                 ]   │   │
│  │                                                        │   │
│  │            [ ← Back ]            [ Next → ]           │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  STEP 3 of 3: Upload Files (Optional)                  │   │
│  │                                                        │   │
│  │  ┌──────────────────────────────────────────────────┐ │   │
│  │  │  Drop files here or click to upload              │ │   │
│  │  │  Supported: PDF, JPG, PNG, DWG (max 20MB each)   │ │   │
│  │  └──────────────────────────────────────────────────┘ │   │
│  │  Uploaded: floor-plan.pdf ✓  living-room.jpg ✓         │   │
│  │                                                        │   │
│  │          [ ← Back ]        [ Submit Request ]          │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
│  SUCCESS STATE:                                                │
│  ✓ "Your request has been received. Our team will contact     │
│     you within 24 hours."                                     │
│  [ Track Your Request ]  (for logged-in users)                │
└────────────────────────────────────────────────────────────────┘
```

---

### 3.6 Admin Dashboard Layout

```
┌──────────────┬─────────────────────────────────────────────────┐
│  SIDEBAR     │  MAIN CONTENT AREA                              │
│              │                                                 │
│  ● Dashboard │  STATISTICS ROW                                 │
│  ● Designs   │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐  │
│  ● Categories│  │ Total  │ │ New    │ │ Views  │ │Popular │  │
│  ● Components│  │Designs │ │Requests│ │  30d   │ │Design  │  │
│  ● Requests  │  │  142   │ │   8    │ │ 4,320  │ │"Suite" │  │
│  ● Clients   │  └────────┘ └────────┘ └────────┘ └────────┘  │
│  ● Blog      │                                                 │
│  ● Pages     │  REQUESTS TABLE (recent 10)                     │
│  ● SEO Tools │  Name | City | Style | Status | Actions        │
│  ● Settings  │  ─────────────────────────────────────────      │
│              │  Sara M. | Dubai | Modern | New | [View][Assign]│
│  [Logout]    │  Ahmed K.| Cairo | Luxury | Review | [View]    │
└──────────────┴─────────────────────────────────────────────────┘
```

---

## 4. Sitemap

```
/ (Home)
├── /gallery
│   ├── /gallery?style=modern
│   ├── /gallery?style=luxury
│   ├── /gallery?room=bedroom
│   └── /gallery/[slug]  (Design Detail)
│
├── /categories
│   ├── /categories/[slug]  (e.g. /categories/bedrooms)
│   └── /categories/[parent]/[child]  (e.g. /categories/apartments/bedroom)
│
├── /consultation  (Request Form)
│
├── /blog
│   └── /blog/[slug]  (Post Detail)
│
├── /compare  (Side-by-side comparison tool, client-side state)
│
├── /wishlist  (Authenticated clients only)
│
├── /dashboard  (Client: request status tracking)
│   └── /dashboard/requests/[id]
│
├── /about
│
├── /contact
│
├── /auth
│   ├── /auth/login
│   ├── /auth/register
│   └── /auth/forgot-password
│
└── /admin  (Auth-gated, role: admin | designer)
    ├── /admin/dashboard
    ├── /admin/designs
    │   ├── /admin/designs/create
    │   └── /admin/designs/[id]/edit
    ├── /admin/categories
    ├── /admin/components
    ├── /admin/requests
    │   └── /admin/requests/[id]
    ├── /admin/clients
    ├── /admin/blog
    │   ├── /admin/blog/create
    │   └── /admin/blog/[id]/edit
    ├── /admin/testimonials
    ├── /admin/pages
    ├── /admin/seo
    └── /admin/settings
```

---

## 5. Admin Panel Structure

### 5.1 Menu Tree & Permissions

| Menu Item | Admin | Designer | Notes |
|---|---|---|---|
| Dashboard | ✅ | ✅ | Analytics + quick actions |
| Designs | ✅ | ✅ | Full CRUD |
| Categories | ✅ | ✅ | Create/edit hierarchy |
| Components | ✅ | ✅ | Full CRUD |
| Consultation Requests | ✅ | ✅ | View + status update |
| Clients | ✅ | ❌ | View and manage users |
| Blog Posts | ✅ | ✅ | Full CRUD |
| Static Pages | ✅ | ❌ | About, Contact, etc. |
| Testimonials | ✅ | ❌ | Approve, reorder |
| SEO Tools | ✅ | ❌ | Meta, sitemap |
| System Settings | ✅ | ❌ | Config, integrations |

---

### 5.2 CRUD Operations Per Module

#### Designs Module
- **List:** Paginated table with search, filter by status/style/category, bulk actions (publish, delete)
- **Create/Edit:** Multi-step form — Basic Info → Images (drag-drop, reorder) → Components (multi-select) → SEO
- **Delete:** Soft delete (restorable from trash)
- **Featured toggle:** Quick inline toggle

#### Categories Module
- **List:** Nested tree view with drag-drop reorder
- **Create/Edit:** Parent selector, name (EN/AR), icon, slug auto-generation
- **Delete:** Warning if linked designs or components exist

#### Consultation Requests Module
- **List:** Filterable by status, date range, assigned designer
- **Detail view:** All submitted fields, uploaded files, status timeline, internal notes, email trigger
- **Status update:** Dropdown + optional client notification email

---

## 6. API Architecture

### 6.1 Authentication

- **Method:** JWT (JSON Web Tokens) via Laravel Sanctum
- **Token lifetime:** 24 hours access token, 30-day refresh token
- **Header:** `Authorization: Bearer <token>`
- **Roles enforced via middleware:** `role:admin`, `role:designer`, `role:client`

---

### 6.2 Endpoint Reference

#### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register new client |
| POST | `/api/auth/login` | Public | Login, receive JWT |
| POST | `/api/auth/logout` | Bearer | Revoke token |
| POST | `/api/auth/refresh` | Bearer | Refresh token |
| GET | `/api/auth/me` | Bearer | Get current user |

---

#### Designs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/designs` | Public | List designs (filterable) |
| GET | `/api/designs/{slug}` | Public | Get single design detail |
| GET | `/api/designs/featured` | Public | Featured designs (home) |
| POST | `/api/designs` | Designer+ | Create design |
| PUT | `/api/designs/{id}` | Designer+ | Update design |
| DELETE | `/api/designs/{id}` | Designer+ | Soft delete |
| POST | `/api/designs/{id}/images` | Designer+ | Upload images |
| DELETE | `/api/designs/{id}/images/{imageId}` | Designer+ | Remove image |
| POST | `/api/designs/{id}/view` | Public | Increment view count |

**GET `/api/designs` Query Parameters:**

```
?style=modern
&room_type=bedroom
&size=medium
&tag=marble
&search=penthouse
&featured=true
&sort=newest|popular|price_asc|price_desc
&page=1
&per_page=24
```

**Sample Response — GET `/api/designs`:**
```json
{
  "data": [
    {
      "id": 42,
      "slug": "modern-master-bedroom-suite",
      "title": "Modern Master Bedroom Suite",
      "design_style": "modern",
      "apartment_size": "large",
      "area_m2": 85.0,
      "approximate_cost": 18000,
      "currency": "USD",
      "cover_image": "https://cdn.example.com/designs/42/cover.webp",
      "is_featured": true,
      "view_count": 1420,
      "category": {
        "id": 5,
        "name": "Bedroom",
        "slug": "bedroom"
      },
      "tags": ["marble", "gold-accents", "minimalist"]
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 4,
    "per_page": 24,
    "total": 87
  }
}
```

---

#### Categories

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/categories` | Public | Full tree |
| GET | `/api/categories/{slug}` | Public | Single category + children |
| POST | `/api/categories` | Designer+ | Create |
| PUT | `/api/categories/{id}` | Designer+ | Update |
| DELETE | `/api/categories/{id}` | Admin | Delete |

---

#### Components

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/components` | Public | List (filterable by category) |
| GET | `/api/components/{id}` | Public | Single component |
| POST | `/api/components` | Designer+ | Create |
| PUT | `/api/components/{id}` | Designer+ | Update |
| DELETE | `/api/components/{id}` | Admin | Delete |

---

#### Consultation Requests

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/requests` | Public | Submit request |
| GET | `/api/requests` | Designer+ | List all (paginated) |
| GET | `/api/requests/{id}` | Designer+ | Request detail |
| PUT | `/api/requests/{id}/status` | Designer+ | Update status |
| GET | `/api/requests/my` | Client | Client's own requests |

**Sample Request — POST `/api/requests`:**
```json
{
  "name": "Sara Al-Mansouri",
  "phone": "+971501234567",
  "email": "sara@example.com",
  "city": "Dubai",
  "apartment_area": 120,
  "design_type": "luxury",
  "budget": 50000,
  "number_of_rooms": 4,
  "description": "Looking for a neo-classical design for my new apartment..."
}
```

**Sample Response:**
```json
{
  "data": {
    "id": 101,
    "status": "new",
    "created_at": "2026-05-30T10:30:00Z",
    "message": "Request received. We will contact you within 24 hours."
  }
}
```

---

#### Wishlist

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/wishlist` | Client | Get user's wishlist |
| POST | `/api/wishlist/items` | Client | Add design to wishlist |
| DELETE | `/api/wishlist/items/{designId}` | Client | Remove from wishlist |

---

#### Blog

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/blog` | Public | List published posts |
| GET | `/api/blog/{slug}` | Public | Single post |
| POST | `/api/blog` | Designer+ | Create |
| PUT | `/api/blog/{id}` | Designer+ | Update |
| DELETE | `/api/blog/{id}` | Designer+ | Delete |

---

#### Admin — Analytics

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/admin/stats/overview` | Admin | KPI summary |
| GET | `/api/admin/stats/popular-designs` | Admin | Top viewed designs |
| GET | `/api/admin/stats/requests-by-status` | Admin | Request funnel |
| POST | `/api/admin/seo` | Admin | Update SEO metadata |
| POST | `/api/admin/seo/sitemap` | Admin | Trigger sitemap regeneration |

---

## 7. Performance & SEO Best Practices

### 7.1 Image Optimization

| Practice | Implementation |
|---|---|
| Format | Convert all uploads to WebP on ingest (via AWS Lambda or Intervention Image) |
| Responsive sizes | Generate 4 sizes per image: 320w, 640w, 1024w, 1920w |
| Lazy loading | `loading="lazy"` on all below-fold images; Next.js `<Image>` component |
| CDN delivery | Serve all assets via CloudFront with aggressive cache headers (`Cache-Control: public, max-age=31536000, immutable`) |
| Blur placeholder | Low-quality image placeholder (LQIP) while full image loads |

---

### 7.2 Caching Strategy

| Layer | Strategy |
|---|---|
| **Browser** | Static assets: 1 year immutable. HTML: no-cache (revalidate). |
| **CDN (CloudFront)** | Cache gallery and design detail pages for 5 minutes. Purge on content update. |
| **Laravel Cache (Redis)** | Cache gallery query results for 2 minutes, homepage data for 5 minutes |
| **API responses** | `ETag` headers on all GET endpoints; conditional `304 Not Modified` responses |
| **Database** | Eager-load relationships to avoid N+1 queries; index: `designs(is_published, design_style, apartment_size)`, `designs(slug)` |

---

### 7.3 SEO Implementation

#### On-page
- Server-side rendering (Next.js SSR / SSG) for all public pages
- Unique `<title>` and `<meta name="description">` per page (managed via `seo_metadata` table)
- Open Graph tags (`og:title`, `og:description`, `og:image`) for social sharing
- Canonical URLs to prevent duplicate content
- `hreflang` tags for Arabic/English language variants
- Breadcrumb navigation with `<nav aria-label="breadcrumb">`

#### Structured Data (Schema.org JSON-LD)
```json
{
  "@context": "https://schema.org",
  "@type": "InteriorDesigner",
  "name": "Studio Name",
  "url": "https://example.com",
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Interior Design Portfolio"
  }
}
```
- Design pages: `ItemPage` with `image`, `description`, `offers`
- Blog posts: `BlogPosting` with `author`, `datePublished`, `headline`

#### Technical SEO
- Auto-generated XML sitemap at `/sitemap.xml` (updated on content change)
- `robots.txt` blocking `/admin`, `/api`, and auth pages
- Core Web Vitals targets: LCP < 2.5s, FID < 100ms, CLS < 0.1
- Preconnect hints for Google Fonts, CDN, and analytics domains

---

### 7.4 Performance Targets

| Metric | Target |
|---|---|
| First Contentful Paint | < 1.2s |
| Largest Contentful Paint | < 2.5s |
| Time to Interactive | < 3.5s |
| Lighthouse Score | ≥ 90 (all categories) |
| TTFB | < 200ms (CDN-cached) |

---

## 8. Advanced Feature Suggestions

### Feature 1 — AI-Based Design Recommendation Engine
**Description:** After a client completes the consultation form (or after they browse 3+ designs), the system uses their stated preferences (style, room type, budget, area) and browsing history to recommend the top 5 most relevant designs.  
**Technical approach:** Collaborative filtering + content-based similarity using design tags, style, and area embeddings. Can start with a simple weighted scoring model before introducing an ML model.  
**Business value:** Increases gallery page depth, reduces time-to-inquiry, and personalizes the experience for returning clients.

---

### Feature 2 — Virtual Room Tour (360° / AR Preview)
**Description:** For select featured designs, embed an interactive 360° virtual tour using Three.js or an integrated platform (Matterport, Kuula). On mobile, offer an optional AR mode where clients can visualize furniture placement in their actual room using their camera.  
**Technical approach:** 360° equirectangular images rendered in a Three.js `SphereGeometry`. AR via WebXR API (Chrome on Android) or a React Native companion.  
**Business value:** Dramatically increases design engagement and client confidence, reduces pre-consultation uncertainty, and differentiates the platform from competitors.

---

### Feature 3 — Design Cost Estimator / Budget Calculator
**Description:** An interactive tool where clients input room dimensions and select preferred style and materials. The system calculates an estimated cost range based on the component prices and historical project data, with a breakdown by category (furniture, flooring, lighting, decor).  
**Technical approach:** Dynamic form with real-time calculation driven by component price data from the API. Export result as a PDF.  
**Business value:** Qualifies leads before consultation — clients who complete the estimator are higher-intent. Also reduces time spent on discovery calls by setting expectations upfront.

---

### Feature 4 — WhatsApp Business API Integration with Automated Follow-Up
**Description:** When a consultation request is submitted, automatically send the client a WhatsApp confirmation message with their request reference number. When the designer updates the request status, trigger a contextual message (e.g., "Your request is under review — we'll call you within 2 business days").  
**Technical approach:** WhatsApp Cloud API (Meta Business). Messages composed in a `NotificationService` class triggered by status change events (Laravel Events/Listeners).  
**Business value:** WhatsApp has 95%+ open rates vs ~20% for email in target markets (GCC, North Africa). Dramatically improves client communication and reduces drop-off during the inquiry phase.

---

### Feature 5 — Client Mood Board Builder
**Description:** Allow registered clients to create personal mood boards by dragging images from design entries (or uploading their own reference images) into a canvas-like interface. The mood board can be shared with the design team as part of the consultation request.  
**Technical approach:** Drag-and-drop canvas built with `react-dnd` or `@dnd-kit`. Mood boards stored as JSON (image references + layout coordinates) in a `mood_boards` table. Share via unique public URL.  
**Business value:** Gives clients a structured way to communicate preferences without needing design vocabulary. Reduces misalignment in early consultations and positions the platform as a design tool, not just a portfolio.

---

### Feature 6 — Multilingual CMS with RTL-First Layout Engine
**Description:** Full Arabic support with proper RTL layout switching, not just text translation. All CSS layout properties automatically flip (`margin-left` → `margin-right`, flex direction inverted) using a `dir="rtl"` strategy combined with CSS logical properties (`margin-inline-start`, `padding-inline-end`).  
**Technical approach:** Next.js `i18n` routing (`/en/gallery`, `/ar/gallery`). All copy stored as bilingual fields in the database. TailwindCSS `rtl:` variant for directional overrides. Arabic font served via Google Fonts with `font-display: swap`.  
**Business value:** Targets the GCC and MENA market where Arabic is the primary language. A properly RTL-designed site signals cultural respect and professionalism, materially increasing conversion from Arabic-speaking markets.

---

### Feature 7 — Design Subscription / Moodboard-as-a-Service
**Description:** A tiered subscription allowing clients to receive monthly curated design inspiration packs — a PDF or interactive microsite with 10–15 curated designs matching their saved preferences, color palettes, and recent wishlist activity.  
**Technical approach:** Scheduled Laravel job runs monthly, selects relevant designs using preference matching, generates a PDF via Headless Chrome (Puppeteer) or a dedicated PDF service, and emails it to the subscriber.  
**Business value:** Creates recurring engagement and a drip-marketing channel for clients not yet ready to commit. Builds brand loyalty and keeps the studio top-of-mind during a typically long decision cycle.

---

*End of Document*

---

**Document prepared by:** AI Architecture Assistant  
**Stack note:** While this document references Laravel + MySQL as specified, the architecture patterns (RESTful endpoints, JWT auth, role-based access, CDN strategy) are framework-agnostic and can be adapted to any equivalent backend stack.
