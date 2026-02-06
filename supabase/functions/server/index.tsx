import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-96846ed7/health", (c) => {
  return c.json({ status: "ok" });
});

// ============================================
// Users API
// ============================================

// Get user by phone
app.get("/make-server-96846ed7/users/:phone", async (c) => {
  try {
    const phone = c.req.param("phone");
    const user = await kv.get(`user:${phone}`);
    return c.json({ user });
  } catch (error) {
    console.error("Error getting user:", error);
    return c.json({ error: "Failed to get user" }, 500);
  }
});

// Create or update user
app.post("/make-server-96846ed7/users", async (c) => {
  try {
    const user = await c.req.json();
    await kv.set(`user:${user.phone}`, user);
    await kv.set(`user:id:${user.id}`, user);
    return c.json({ success: true, user });
  } catch (error) {
    console.error("Error creating user:", error);
    return c.json({ error: "Failed to create user" }, 500);
  }
});

// Get all users
app.get("/make-server-96846ed7/users", async (c) => {
  try {
    const users = await kv.getByPrefix("user:id:");
    return c.json({ users });
  } catch (error) {
    console.error("Error getting users:", error);
    return c.json({ error: "Failed to get users" }, 500);
  }
});

// ============================================
// Posts API
// ============================================

// Get all posts
app.get("/make-server-96846ed7/posts", async (c) => {
  try {
    const posts = await kv.getByPrefix("post:");
    return c.json({ posts });
  } catch (error) {
    console.error("Error getting posts:", error);
    return c.json({ error: "Failed to get posts" }, 500);
  }
});

// Get post by ID
app.get("/make-server-96846ed7/posts/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const post = await kv.get(`post:${id}`);
    return c.json({ post });
  } catch (error) {
    console.error("Error getting post:", error);
    return c.json({ error: "Failed to get post" }, 500);
  }
});

// Create post
app.post("/make-server-96846ed7/posts", async (c) => {
  try {
    const post = await c.req.json();
    await kv.set(`post:${post.id}`, post);
    return c.json({ success: true, post });
  } catch (error) {
    console.error("Error creating post:", error);
    return c.json({ error: "Failed to create post" }, 500);
  }
});

// Update post
app.put("/make-server-96846ed7/posts/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const updates = await c.req.json();
    const existingPost = await kv.get(`post:${id}`);
    
    if (!existingPost) {
      return c.json({ error: "Post not found" }, 404);
    }
    
    const updatedPost = { ...existingPost, ...updates };
    await kv.set(`post:${id}`, updatedPost);
    return c.json({ success: true, post: updatedPost });
  } catch (error) {
    console.error("Error updating post:", error);
    return c.json({ error: "Failed to update post" }, 500);
  }
});

// Delete post
app.delete("/make-server-96846ed7/posts/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(`post:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting post:", error);
    return c.json({ error: "Failed to delete post" }, 500);
  }
});

// ============================================
// Applications API
// ============================================

// Get all applications
app.get("/make-server-96846ed7/applications", async (c) => {
  try {
    const applications = await kv.getByPrefix("application:");
    return c.json({ applications });
  } catch (error) {
    console.error("Error getting applications:", error);
    return c.json({ error: "Failed to get applications" }, 500);
  }
});

// Create application
app.post("/make-server-96846ed7/applications", async (c) => {
  try {
    const application = await c.req.json();
    await kv.set(`application:${application.id}`, application);
    return c.json({ success: true, application });
  } catch (error) {
    console.error("Error creating application:", error);
    return c.json({ error: "Failed to create application" }, 500);
  }
});

// Update application
app.put("/make-server-96846ed7/applications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const updates = await c.req.json();
    const existingApp = await kv.get(`application:${id}`);
    
    if (!existingApp) {
      return c.json({ error: "Application not found" }, 404);
    }
    
    const updatedApp = { ...existingApp, ...updates };
    await kv.set(`application:${id}`, updatedApp);
    return c.json({ success: true, application: updatedApp });
  } catch (error) {
    console.error("Error updating application:", error);
    return c.json({ error: "Failed to update application" }, 500);
  }
});

// ============================================
// Notifications API
// ============================================

// Get all notifications
app.get("/make-server-96846ed7/notifications", async (c) => {
  try {
    const notifications = await kv.getByPrefix("notification:");
    return c.json({ notifications });
  } catch (error) {
    console.error("Error getting notifications:", error);
    return c.json({ error: "Failed to get notifications" }, 500);
  }
});

// Create notification
app.post("/make-server-96846ed7/notifications", async (c) => {
  try {
    const notification = await c.req.json();
    await kv.set(`notification:${notification.id}`, notification);
    return c.json({ success: true, notification });
  } catch (error) {
    console.error("Error creating notification:", error);
    return c.json({ error: "Failed to create notification" }, 500);
  }
});

// Update notification
app.put("/make-server-96846ed7/notifications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const updates = await c.req.json();
    const existingNotif = await kv.get(`notification:${id}`);
    
    if (!existingNotif) {
      return c.json({ error: "Notification not found" }, 404);
    }
    
    const updatedNotif = { ...existingNotif, ...updates };
    await kv.set(`notification:${id}`, updatedNotif);
    return c.json({ success: true, notification: updatedNotif });
  } catch (error) {
    console.error("Error updating notification:", error);
    return c.json({ error: "Failed to update notification" }, 500);
  }
});

// ============================================
// Blocks API
// ============================================

// Get all blocks
app.get("/make-server-96846ed7/blocks", async (c) => {
  try {
    const blocks = await kv.getByPrefix("block:");
    return c.json({ blocks });
  } catch (error) {
    console.error("Error getting blocks:", error);
    return c.json({ error: "Failed to get blocks" }, 500);
  }
});

// Create block
app.post("/make-server-96846ed7/blocks", async (c) => {
  try {
    const block = await c.req.json();
    await kv.set(`block:${block.id}`, block);
    return c.json({ success: true, block });
  } catch (error) {
    console.error("Error creating block:", error);
    return c.json({ error: "Failed to create block" }, 500);
  }
});

// Delete block
app.delete("/make-server-96846ed7/blocks/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(`block:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting block:", error);
    return c.json({ error: "Failed to delete block" }, 500);
  }
});

// ============================================
// Reports API
// ============================================

// Get all reports
app.get("/make-server-96846ed7/reports", async (c) => {
  try {
    const reports = await kv.getByPrefix("report:");
    return c.json({ reports });
  } catch (error) {
    console.error("Error getting reports:", error);
    return c.json({ error: "Failed to get reports" }, 500);
  }
});

// Create report
app.post("/make-server-96846ed7/reports", async (c) => {
  try {
    const report = await c.req.json();
    await kv.set(`report:${report.id}`, report);
    return c.json({ success: true, report });
  } catch (error) {
    console.error("Error creating report:", error);
    return c.json({ error: "Failed to create report" }, 500);
  }
});

// Update report
app.put("/make-server-96846ed7/reports/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const updates = await c.req.json();
    const existingReport = await kv.get(`report:${id}`);
    
    if (!existingReport) {
      return c.json({ error: "Report not found" }, 404);
    }
    
    const updatedReport = { ...existingReport, ...updates };
    await kv.set(`report:${id}`, updatedReport);
    return c.json({ success: true, report: updatedReport });
  } catch (error) {
    console.error("Error updating report:", error);
    return c.json({ error: "Failed to update report" }, 500);
  }
});

// ============================================
// Notification Settings API
// ============================================

// Get notification settings
app.get("/make-server-96846ed7/settings/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");
    const settings = await kv.get(`settings:${userId}`);
    return c.json({ settings });
  } catch (error) {
    console.error("Error getting settings:", error);
    return c.json({ error: "Failed to get settings" }, 500);
  }
});

// Update notification settings
app.put("/make-server-96846ed7/settings/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");
    const settings = await c.req.json();
    await kv.set(`settings:${userId}`, settings);
    return c.json({ success: true, settings });
  } catch (error) {
    console.error("Error updating settings:", error);
    return c.json({ error: "Failed to update settings" }, 500);
  }
});

Deno.serve(app.fetch);