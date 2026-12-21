import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";

const MAX_HIERARCHY_LEVELS = 5;

// Hash password (in production, use proper hashing like bcrypt)
function hashPassword(password: string): string {
  // This is a simple hash for demo purposes
  // In production, use bcrypt or similar
  return Buffer.from(password).toString("base64");
}

function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

// Register a new user
export const register = mutation({
  args: {
    email: v.string(),
    password: v.string(),
    name: v.string(),
    role: v.union(
      v.literal("admin"),
      v.literal("approver"),
      v.literal("employee"),
      v.literal("pool_manager"),
      v.literal("driver")
    ),
    department: v.string(),
    region: v.string(),
    managerId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existingUser) {
      throw new ConvexError("User with this email already exists");
    }

    // Create new user
    const userId = await ctx.db.insert("users", {
      email: args.email,
      passwordHash: hashPassword(args.password),
      name: args.name,
      role: args.role,
      department: args.department,
      region: args.region,
      managerId: args.managerId,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Log activity
    await ctx.db.insert("activityLogs", {
      userId,
      action: "user_registered",
      entityType: "users",
      entityId: userId,
      details: {
        newValue: { email: args.email, name: args.name, role: args.role },
      },
      timestamp: Date.now(),
    });

    return { userId, message: "User registered successfully" };
  },
});

// Login user
export const login = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (!user) {
      throw new ConvexError("Invalid email or password");
    }

    if (!user.isActive) {
      throw new ConvexError("Account is deactivated");
    }

    if (!verifyPassword(args.password, user.passwordHash)) {
      throw new ConvexError("Invalid email or password");
    }

    // Update last login
    await ctx.db.patch(user._id, {
      lastLoginAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Log activity
    await ctx.db.insert("activityLogs", {
      userId: user._id,
      action: "user_login",
      entityType: "users",
      entityId: user._id,
      details: {
        metadata: { loginTime: Date.now() },
      },
      timestamp: Date.now(),
    });

    // Return user without password hash
    const { passwordHash: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, message: "Login successful" };
  },
});

// Get current user profile
export const getCurrentUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new ConvexError("User not found");
    }

    const { passwordHash: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },
});

// Get users by role (for admin/manager use)
export const getUsersByRole = query({
  args: {
    role: v.union(
      v.literal("admin"),
      v.literal("approver"),
      v.literal("employee"),
      v.literal("pool_manager"),
      v.literal("driver")
    ),
    region: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const usersQuery = ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", args.role));

    const users = await usersQuery.collect();

    // Filter by region if provided
    const filteredUsers = args.region
      ? users.filter((user) => user.region === args.region)
      : users;

    // Return users without password hashes
    return filteredUsers.map(({ passwordHash: _, ...user }) => user);
  },
});

// Get approval hierarchy for a user
export const getApprovalHierarchy = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new ConvexError("User not found");
    }

    const hierarchy: Array<{
      level: number;
      userId: string;
      name: string;
      role: string;
      email: string;
    }> = [];
    let currentUser = user;

    // Build approval chain by following manager relationships
    while (currentUser.managerId) {
      // biome-ignore lint/performance/noAwaitInLoops: each iteration looks up the previous manager, so the walk has to await one lookup at a time.
      const manager = await ctx.db.get(currentUser.managerId);
      if (!manager) {
        break;
      }

      hierarchy.push({
        level: hierarchy.length + 1,
        userId: manager._id,
        name: manager.name,
        role: manager.role,
        email: manager.email,
      });

      currentUser = manager;

      // Prevent infinite loops
      if (hierarchy.length > MAX_HIERARCHY_LEVELS) {
        break;
      }
    }

    return hierarchy;
  },
});
