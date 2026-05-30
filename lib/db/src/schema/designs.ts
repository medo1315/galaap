import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
  decimal,
  timestamp,
  json,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const categoriesTable = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  parentId: integer("parent_id"),
  icon: text("icon"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const designsTable = pgTable("designs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  style: text("style").notNull(),
  roomType: text("room_type").notNull(),
  size: text("size").notNull(),
  areaSqm: decimal("area_sqm", { precision: 8, scale: 2 }),
  approximateCost: decimal("approximate_cost", { precision: 12, scale: 2 }),
  currency: text("currency").notNull().default("USD"),
  colorPalette: json("color_palette").$type<string[]>().notNull().default([]),
  materials: json("materials").$type<string[]>().notNull().default([]),
  coverImage: text("cover_image").notNull(),
  images: json("images").$type<string[]>().notNull().default([]),
  videoUrl: text("video_url"),
  tags: json("tags").$type<string[]>().notNull().default([]),
  isFeatured: boolean("is_featured").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(true),
  viewCount: integer("view_count").notNull().default(0),
  categoryId: integer("category_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const componentsTable = pgTable("components", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 12, scale: 2 }),
  materialType: text("material_type"),
  dimensions: text("dimensions"),
  manufacturer: text("manufacturer"),
  images: json("images").$type<string[]>().notNull().default([]),
  categoryId: integer("category_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const consultationRequestsTable = pgTable("consultation_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  city: text("city").notNull(),
  apartmentArea: decimal("apartment_area", { precision: 8, scale: 2 }),
  designType: text("design_type"),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  numberOfRooms: integer("number_of_rooms"),
  description: text("description"),
  status: text("status").notNull().default("new"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const testimonialsTable = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  clientName: text("client_name").notNull(),
  city: text("city"),
  quote: text("quote").notNull(),
  rating: integer("rating").notNull().default(5),
  avatarUrl: text("avatar_url"),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const blogPostsTable = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  body: text("body").notNull(),
  coverImageUrl: text("cover_image_url"),
  isPublished: boolean("is_published").notNull().default(true),
  publishedAt: timestamp("published_at"),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const wishlistsTable = pgTable("wishlists", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull().unique(),
  designIds: json("design_ids").$type<number[]>().notNull().default([]),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCategorySchema = createInsertSchema(categoriesTable).omit({ id: true, createdAt: true });
export const insertDesignSchema = createInsertSchema(designsTable).omit({ id: true, createdAt: true, viewCount: true });
export const insertComponentSchema = createInsertSchema(componentsTable).omit({ id: true, createdAt: true });
export const insertConsultationRequestSchema = createInsertSchema(consultationRequestsTable).omit({ id: true, createdAt: true, status: true, adminNotes: true });
export const insertTestimonialSchema = createInsertSchema(testimonialsTable).omit({ id: true, createdAt: true });
export const insertBlogPostSchema = createInsertSchema(blogPostsTable).omit({ id: true, createdAt: true });

export type InsertDesign = z.infer<typeof insertDesignSchema>;
export type Design = typeof designsTable.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categoriesTable.$inferSelect;
export type InsertComponent = z.infer<typeof insertComponentSchema>;
export type Component = typeof componentsTable.$inferSelect;
export type InsertConsultationRequest = z.infer<typeof insertConsultationRequestSchema>;
export type ConsultationRequest = typeof consultationRequestsTable.$inferSelect;
export type InsertTestimonial = z.infer<typeof insertTestimonialSchema>;
export type Testimonial = typeof testimonialsTable.$inferSelect;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type BlogPost = typeof blogPostsTable.$inferSelect;
