import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";

const app = new Hono();

// Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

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
// Apartments API
// ============================================

// Get or create apartment
app.post("/make-server-96846ed7/apartments", async (c) => {
  try {
    const { name } = await c.req.json();
    
    // Check if apartment exists
    const { data: existing } = await supabase
      .from('apartments')
      .select('*')
      .eq('name', name)
      .single();
    
    if (existing) {
      return c.json({ apartment: existing });
    }
    
    // Create new apartment
    const { data, error } = await supabase
      .from('apartments')
      .insert({ name })
      .select()
      .single();
    
    if (error) throw error;
    return c.json({ apartment: data });
  } catch (error) {
    console.error("Error managing apartment:", error);
    return c.json({ error: "Failed to manage apartment" }, 500);
  }
});

// ============================================
// Profiles API
// ============================================

// Get profile by user_id
app.get("/make-server-96846ed7/profiles/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return c.json({ profile: data });
  } catch (error) {
    console.error("Error getting profile:", error);
    return c.json({ error: "Failed to get profile" }, 500);
  }
});

// Create or update profile
app.post("/make-server-96846ed7/profiles", async (c) => {
  try {
    const profile = await c.req.json();
    
    const { data, error } = await supabase
      .from('profiles')
      .upsert(profile, { onConflict: 'user_id' })
      .select()
      .single();
    
    if (error) throw error;
    return c.json({ success: true, profile: data });
  } catch (error) {
    console.error("Error creating profile:", error);
    return c.json({ error: "Failed to create profile" }, 500);
  }
});

// Update profile status (approve/block)
app.put("/make-server-96846ed7/profiles/:userId/status", async (c) => {
  try {
    const userId = c.req.param("userId");
    const { status } = await c.req.json();
    
    const { data, error } = await supabase
      .from('profiles')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('user_id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return c.json({ success: true, profile: data });
  } catch (error) {
    console.error("Error updating profile status:", error);
    return c.json({ error: "Failed to update profile status" }, 500);
  }
});

// Get all profiles by apartment
app.get("/make-server-96846ed7/apartments/:apartmentId/profiles", async (c) => {
  try {
    const apartmentId = c.req.param("apartmentId");
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('apartment_id', apartmentId);
    
    if (error) throw error;
    return c.json({ profiles: data || [] });
  } catch (error) {
    console.error("Error getting profiles:", error);
    return c.json({ error: "Failed to get profiles" }, 500);
  }
});

// ============================================
// Posts API
// ============================================

// Get all posts by apartment
app.get("/make-server-96846ed7/apartments/:apartmentId/posts", async (c) => {
  try {
    const apartmentId = c.req.param("apartmentId");
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        post_images(*)
      `)
      .eq('apartment_id', apartmentId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return c.json({ posts: data || [] });
  } catch (error) {
    console.error("Error getting posts:", error);
    return c.json({ error: "Failed to get posts" }, 500);
  }
});

// Get post by ID
app.get("/make-server-96846ed7/posts/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        post_images(*)
      `)
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return c.json({ post: data });
  } catch (error) {
    console.error("Error getting post:", error);
    return c.json({ error: "Failed to get post" }, 500);
  }
});

// Create post
app.post("/make-server-96846ed7/posts", async (c) => {
  try {
    const { post, images } = await c.req.json();
    
    // Insert post
    const { data: postData, error: postError } = await supabase
      .from('posts')
      .insert(post)
      .select()
      .single();
    
    if (postError) throw postError;
    
    // Insert images if provided
    if (images && images.length > 0) {
      const imageRecords = images.map((path: string, index: number) => ({
        post_id: postData.id,
        path,
        sort_index: index,
      }));
      
      const { error: imagesError } = await supabase
        .from('post_images')
        .insert(imageRecords);
      
      if (imagesError) throw imagesError;
    }
    
    // Log activity
    await supabase.from('activity_logs').insert({
      post_id: postData.id,
      apartment_id: post.apartment_id,
      actor_id: post.author_id,
      event_type: 'POST_CREATED',
      message: `게시글 "${post.title}" 생성`,
    });
    
    return c.json({ success: true, post: postData });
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
    
    const { data, error } = await supabase
      .from('posts')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return c.json({ success: true, post: data });
  } catch (error) {
    console.error("Error updating post:", error);
    return c.json({ error: "Failed to update post" }, 500);
  }
});

// Delete post
app.delete("/make-server-96846ed7/posts/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting post:", error);
    return c.json({ error: "Failed to delete post" }, 500);
  }
});

// ============================================
// Applications API (HELP type)
// ============================================

// Get applications by post
app.get("/make-server-96846ed7/posts/:postId/applications", async (c) => {
  try {
    const postId = c.req.param("postId");
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return c.json({ applications: data || [] });
  } catch (error) {
    console.error("Error getting applications:", error);
    return c.json({ error: "Failed to get applications" }, 500);
  }
});

// Create application
app.post("/make-server-96846ed7/applications", async (c) => {
  try {
    const application = await c.req.json();
    
    const { data, error } = await supabase
      .from('applications')
      .insert(application)
      .select()
      .single();
    
    if (error) throw error;
    
    // Update post status to IN_PROGRESS
    await supabase
      .from('posts')
      .update({ status: 'IN_PROGRESS' })
      .eq('id', application.post_id);
    
    // Log activity
    await supabase.from('activity_logs').insert({
      post_id: application.post_id,
      actor_id: application.applicant_id,
      event_type: 'APPLIED',
      message: '신청',
    });
    
    return c.json({ success: true, application: data });
  } catch (error) {
    console.error("Error creating application:", error);
    return c.json({ error: "Failed to create application" }, 500);
  }
});

// Update application status
app.put("/make-server-96846ed7/applications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const { status } = await c.req.json();
    
    const { data, error } = await supabase
      .from('applications')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    // Log activity
    await supabase.from('activity_logs').insert({
      post_id: data.post_id,
      actor_id: data.applicant_id,
      event_type: status,
      message: status === 'CANCELED' ? '신청 취소' : '상태 변경',
    });
    
    return c.json({ success: true, application: data });
  } catch (error) {
    console.error("Error updating application:", error);
    return c.json({ error: "Failed to update application" }, 500);
  }
});

// Confirm applicant (select winner)
app.post("/make-server-96846ed7/applications/:id/confirm", async (c) => {
  try {
    const id = c.req.param("id");
    
    // Get the application
    const { data: app } = await supabase
      .from('applications')
      .select('*')
      .eq('id', id)
      .single();
    
    if (!app) {
      return c.json({ error: "Application not found" }, 404);
    }
    
    // Update this application to CONFIRMED
    await supabase
      .from('applications')
      .update({ status: 'CONFIRMED' })
      .eq('id', id);
    
    // Update other applications to NOT_SELECTED
    await supabase
      .from('applications')
      .update({ status: 'NOT_SELECTED' })
      .eq('post_id', app.post_id)
      .neq('id', id)
      .eq('status', 'APPLIED');
    
    // Update post status to CONFIRMED
    await supabase
      .from('posts')
      .update({ status: 'CONFIRMED' })
      .eq('id', app.post_id);
    
    // Log activity
    await supabase.from('activity_logs').insert({
      post_id: app.post_id,
      actor_id: app.applicant_id,
      event_type: 'CONFIRMED',
      message: '선택됨',
    });
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error confirming application:", error);
    return c.json({ error: "Failed to confirm application" }, 500);
  }
});

// ============================================
// Participations API (SHARE type)
// ============================================

// Get participations by post
app.get("/make-server-96846ed7/posts/:postId/participations", async (c) => {
  try {
    const postId = c.req.param("postId");
    const { data, error } = await supabase
      .from('participations')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return c.json({ participations: data || [] });
  } catch (error) {
    console.error("Error getting participations:", error);
    return c.json({ error: "Failed to get participations" }, 500);
  }
});

// Create participation
app.post("/make-server-96846ed7/participations", async (c) => {
  try {
    const participation = await c.req.json();
    
    const { data, error } = await supabase
      .from('participations')
      .insert(participation)
      .select()
      .single();
    
    if (error) throw error;
    
    // Update post status to IN_PROGRESS
    await supabase
      .from('posts')
      .update({ status: 'IN_PROGRESS' })
      .eq('id', participation.post_id);
    
    // Log activity
    await supabase.from('activity_logs').insert({
      post_id: participation.post_id,
      actor_id: participation.participant_id,
      event_type: 'JOINED',
      message: '참여',
    });
    
    return c.json({ success: true, participation: data });
  } catch (error) {
    console.error("Error creating participation:", error);
    return c.json({ error: "Failed to create participation" }, 500);
  }
});

// Update participation status
app.put("/make-server-96846ed7/participations/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const { status } = await c.req.json();
    
    const { data, error } = await supabase
      .from('participations')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    // Log activity
    await supabase.from('activity_logs').insert({
      post_id: data.post_id,
      actor_id: data.participant_id,
      event_type: status,
      message: status === 'CANCELED' ? '참여 취소' : '상태 변경',
    });
    
    return c.json({ success: true, participation: data });
  } catch (error) {
    console.error("Error updating participation:", error);
    return c.json({ error: "Failed to update participation" }, 500);
  }
});

// ============================================
// Notifications API
// ============================================

// Get notifications by user
app.get("/make-server-96846ed7/users/:userId/notifications", async (c) => {
  try {
    const userId = c.req.param("userId");
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return c.json({ notifications: data || [] });
  } catch (error) {
    console.error("Error getting notifications:", error);
    return c.json({ error: "Failed to get notifications" }, 500);
  }
});

// Create notification
app.post("/make-server-96846ed7/notifications", async (c) => {
  try {
    const notification = await c.req.json();
    
    const { data, error } = await supabase
      .from('notifications')
      .insert(notification)
      .select()
      .single();
    
    if (error) throw error;
    return c.json({ success: true, notification: data });
  } catch (error) {
    console.error("Error creating notification:", error);
    return c.json({ error: "Failed to create notification" }, 500);
  }
});

// Mark notification as read
app.put("/make-server-96846ed7/notifications/:id/read", async (c) => {
  try {
    const id = c.req.param("id");
    
    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return c.json({ success: true, notification: data });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    return c.json({ error: "Failed to mark notification as read" }, 500);
  }
});

// ============================================
// Notification Settings API
// ============================================

// Get notification settings
app.get("/make-server-96846ed7/users/:userId/notification-settings", async (c) => {
  try {
    const userId = c.req.param("userId");
    const { data, error } = await supabase
      .from('notification_settings')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    
    // Return default settings if not found
    if (!data) {
      return c.json({
        settings: {
          user_id: userId,
          in_app_enabled: true,
          push_enabled: true,
          toggle_apply: true,
          toggle_cancel: true,
          toggle_result: true,
          toggle_admin: true,
          toggle_activity: true,
        }
      });
    }
    
    return c.json({ settings: data });
  } catch (error) {
    console.error("Error getting notification settings:", error);
    return c.json({ error: "Failed to get notification settings" }, 500);
  }
});

// Update notification settings
app.put("/make-server-96846ed7/users/:userId/notification-settings", async (c) => {
  try {
    const userId = c.req.param("userId");
    const settings = await c.req.json();
    
    const { data, error } = await supabase
      .from('notification_settings')
      .upsert(
        { ...settings, user_id: userId, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      )
      .select()
      .single();
    
    if (error) throw error;
    return c.json({ success: true, settings: data });
  } catch (error) {
    console.error("Error updating notification settings:", error);
    return c.json({ error: "Failed to update notification settings" }, 500);
  }
});

// ============================================
// Activity Logs API
// ============================================

// Get activity logs by post
app.get("/make-server-96846ed7/posts/:postId/activity-logs", async (c) => {
  try {
    const postId = c.req.param("postId");
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return c.json({ logs: data || [] });
  } catch (error) {
    console.error("Error getting activity logs:", error);
    return c.json({ error: "Failed to get activity logs" }, 500);
  }
});

Deno.serve(app.fetch);