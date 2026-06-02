import type { Plugin } from "vite";

/**
 * Vite plugin that mocks the backend API endpoints with static data,
 * allowing the frontend to run standalone without the Express API server + PostgreSQL.
 */
export function mockApi(): Plugin {
  return {
    name: "mock-api",
    configureServer(server) {
      server.middlewares.use("/api/designs/featured", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(featuredDesigns));
      });

      server.middlewares.use("/api/designs/stats", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(designStats));
      });

      server.middlewares.use("/api/designs", (req, res, next) => {
        // Only handle GET /api/designs (list), not sub-paths already handled above
        if (req.url && req.url !== "/" && !req.url.startsWith("?")) {
          next();
          return;
        }
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ data: featuredDesigns, total: featuredDesigns.length, page: 1, perPage: 12 }));
      });

      server.middlewares.use("/api/testimonials", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(testimonials));
      });

      server.middlewares.use("/api/wishlist", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ designIds: [] }));
      });

      server.middlewares.use("/api/categories", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(categories));
      });

      server.middlewares.use("/api/blog", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(blogPosts));
      });

      server.middlewares.use("/api/healthz", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ status: "ok" }));
      });
    },
  };
}

const featuredDesigns = [
  {
    id: 1,
    title: "Modern Living Room",
    slug: "modern-living-room",
    description: "A sleek modern living room with clean lines and neutral tones",
    style: "modern",
    roomType: "living_room",
    size: "large",
    areaSqm: 45,
    approximateCost: 25000,
    currency: "USD",
    colorPalette: ["#F5F5F0", "#2C2C2C", "#D4AF37"],
    materials: ["marble", "velvet", "brass"],
    coverImage: "/images/gallery-1.png",
    images: ["/images/gallery-1.png"],
    tags: ["modern", "luxury", "spacious"],
    isFeatured: true,
    isPublished: true,
    viewCount: 234,
    categoryId: null,
    createdAt: "2025-01-15T10:00:00Z",
  },
  {
    id: 2,
    title: "Neo-Classical Bedroom",
    slug: "neo-classical-bedroom",
    description: "An elegant neo-classical bedroom with rich textures and gold accents",
    style: "neo_classical",
    roomType: "bedroom",
    size: "medium",
    areaSqm: 30,
    approximateCost: 18000,
    currency: "USD",
    colorPalette: ["#FDFBF7", "#1A1A2E", "#C9A96E"],
    materials: ["silk", "wood", "gold leaf"],
    coverImage: "/images/gallery-2.png",
    images: ["/images/gallery-2.png"],
    tags: ["neo-classical", "elegant", "bedroom"],
    isFeatured: true,
    isPublished: true,
    viewCount: 187,
    categoryId: null,
    createdAt: "2025-02-20T14:30:00Z",
  },
  {
    id: 3,
    title: "Luxury Kitchen Design",
    slug: "luxury-kitchen-design",
    description: "A stunning luxury kitchen with premium finishes and modern appliances",
    style: "luxury",
    roomType: "kitchen",
    size: "large",
    areaSqm: 35,
    approximateCost: 32000,
    currency: "USD",
    colorPalette: ["#FFFFFF", "#333333", "#B8860B"],
    materials: ["granite", "stainless steel", "oak"],
    coverImage: "/images/gallery-3.png",
    images: ["/images/gallery-3.png"],
    tags: ["luxury", "kitchen", "premium"],
    isFeatured: true,
    isPublished: true,
    viewCount: 312,
    categoryId: null,
    createdAt: "2025-03-10T09:15:00Z",
  },
];

const testimonials = [
  {
    id: 1,
    clientName: "Sarah Al-Rashid",
    city: "Dubai",
    quote: "The team transformed our villa into a masterpiece. Every detail was carefully considered and the result exceeded our expectations.",
    rating: 5,
    avatarUrl: null,
  },
  {
    id: 2,
    clientName: "Mohammed Hassan",
    city: "Riyadh",
    quote: "Exceptional attention to detail and a perfect blend of modern luxury with traditional elements. Truly world-class design.",
    rating: 5,
    avatarUrl: null,
  },
  {
    id: 3,
    clientName: "Layla Mansour",
    city: "Cairo",
    quote: "From concept to completion, the experience was seamless. Our home now reflects our personality with sophisticated elegance.",
    rating: 5,
    avatarUrl: null,
  },
];

const categories = [
  { id: 1, name: "Living Room", slug: "living-room", parentId: null, icon: null, sortOrder: 1 },
  { id: 2, name: "Bedroom", slug: "bedroom", parentId: null, icon: null, sortOrder: 2 },
  { id: 3, name: "Kitchen", slug: "kitchen", parentId: null, icon: null, sortOrder: 3 },
  { id: 4, name: "Bathroom", slug: "bathroom", parentId: null, icon: null, sortOrder: 4 },
];

const designStats = {
  totalDesigns: 3,
  byStyle: [
    { label: "modern", count: 1 },
    { label: "neo_classical", count: 1 },
    { label: "luxury", count: 1 },
  ],
  byRoomType: [
    { label: "living_room", count: 1 },
    { label: "bedroom", count: 1 },
    { label: "kitchen", count: 1 },
  ],
  bySize: [
    { label: "large", count: 2 },
    { label: "medium", count: 1 },
  ],
  totalRequests: 0,
};

const blogPosts = [
  {
    id: 1,
    title: "Top Interior Design Trends for 2025",
    slug: "top-interior-design-trends-2025",
    body: "Discover the latest trends shaping luxury interior design this year...",
    coverImageUrl: "/images/blog-1.png",
    isPublished: true,
    publishedAt: "2025-01-10T08:00:00Z",
    viewCount: 450,
    createdAt: "2025-01-10T08:00:00Z",
  },
  {
    id: 2,
    title: "How to Choose the Perfect Color Palette",
    slug: "choose-perfect-color-palette",
    body: "A guide to selecting harmonious colors that elevate your space...",
    coverImageUrl: "/images/blog-2.png",
    isPublished: true,
    publishedAt: "2025-02-05T12:00:00Z",
    viewCount: 320,
    createdAt: "2025-02-05T12:00:00Z",
  },
];
