import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { db } from "./db";
import { families, familyMembers, goals, milestones, scheduleEvents, memberSettings, apiKeys } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Family routes - for joining/creating families by code
  app.post("/api/families/join", async (req, res) => {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ error: "Family code is required" });
    }
    
    try {
      // Check if family exists
      const [existing] = await db.select().from(families).where(eq(families.code, code));
      
      if (existing) {
        // Return existing family
        return res.json(existing);
      }
      
      // Create new family with this code
      const [newFamily] = await db.insert(families).values({
        code,
        name: `Family ${code}`,
      }).returning();
      
      // Seed default family members for new family
      const defaultMembers = [
        { familyCode: code, id: `${code}-mom`, name: "Mom", role: "Parent", color: "#D97757", avatar: "avatar-mom" },
        { familyCode: code, id: `${code}-dad`, name: "Dad", role: "Parent", color: "#5B8A72", avatar: "avatar-dad" },
        { familyCode: code, id: `${code}-son`, name: "Alex", role: "Son (13)", color: "#6B9BD1", avatar: "avatar-son" },
        { familyCode: code, id: `${code}-daughter`, name: "Emma", role: "Daughter (11)", color: "#C77EB5", avatar: "avatar-daughter" },
      ];
      
      await db.insert(familyMembers).values(defaultMembers);
      
      res.status(201).json(newFamily);
    } catch (error) {
      console.error("Error joining family:", error);
      res.status(500).json({ error: "Failed to join family" });
    }
  });

  app.get("/api/families/:code", async (req, res) => {
    const { code } = req.params;
    try {
      const [family] = await db.select().from(families).where(eq(families.code, code));
      if (!family) {
        return res.status(404).json({ error: "Family not found" });
      }
      res.json(family);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch family" });
    }
  });

  // Family Member routes - scoped by family code
  app.get("/api/family-members", async (req, res) => {
    const familyCode = req.headers["x-family-code"] as string;
    if (!familyCode) {
      return res.status(400).json({ error: "Family code header required" });
    }
    
    try {
      const members = await db.select().from(familyMembers).where(eq(familyMembers.familyCode, familyCode));
      // Transform to match expected format
      const formatted = members.map(m => ({
        id: m.id,
        name: m.name,
        role: m.role,
        color: m.color,
        avatarUrl: m.avatar || "avatar-default",
        avatarUri: m.photo,
      }));
      res.json(formatted);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch family members" });
    }
  });

  app.get("/api/family-members/:memberId", async (req, res) => {
    const { memberId } = req.params;
    try {
      const [member] = await db.select().from(familyMembers).where(eq(familyMembers.id, memberId));
      if (!member) {
        return res.status(404).json({ error: "Member not found" });
      }
      res.json({
        id: member.id,
        name: member.name,
        role: member.role,
        color: member.color,
        avatarUrl: member.avatar || "avatar-default",
        avatarUri: member.photo,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch member" });
    }
  });

  app.post("/api/family-members", async (req, res) => {
    const familyCode = req.headers["x-family-code"] as string;
    if (!familyCode) {
      return res.status(400).json({ error: "Family code header required" });
    }
    
    const { name, role, color, avatarUrl, avatarUri } = req.body;
    try {
      const [newMember] = await db.insert(familyMembers).values({
        familyCode,
        name,
        role,
        color: color || "#7A6F9B",
        avatar: avatarUrl || "avatar-default",
        photo: avatarUri,
      }).returning();
      
      res.status(201).json({
        id: newMember.id,
        name: newMember.name,
        role: newMember.role,
        color: newMember.color,
        avatarUrl: newMember.avatar || "avatar-default",
        avatarUri: newMember.photo,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create family member" });
    }
  });

  app.put("/api/family-members/:memberId", async (req, res) => {
    const { memberId } = req.params;
    const { name, role, color, avatarUrl, avatarUri } = req.body;
    
    try {
      const updates: any = {};
      if (name !== undefined) updates.name = name;
      if (role !== undefined) updates.role = role;
      if (color !== undefined) updates.color = color;
      if (avatarUrl !== undefined) updates.avatar = avatarUrl;
      if (avatarUri !== undefined) updates.photo = avatarUri;
      
      const [updated] = await db.update(familyMembers)
        .set(updates)
        .where(eq(familyMembers.id, memberId))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Member not found" });
      }
      
      res.json({
        id: updated.id,
        name: updated.name,
        role: updated.role,
        color: updated.color,
        avatarUrl: updated.avatar || "avatar-default",
        avatarUri: updated.photo,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to update family member" });
    }
  });

  app.delete("/api/family-members/:memberId", async (req, res) => {
    const { memberId } = req.params;
    try {
      await db.delete(familyMembers).where(eq(familyMembers.id, memberId));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete family member" });
    }
  });

  // Goals routes
  app.get("/api/goals/:memberId", async (req, res) => {
    const { memberId } = req.params;
    const familyCode = req.headers["x-family-code"] as string;
    if (!familyCode) {
      return res.status(400).json({ error: "Family code header required" });
    }
    
    try {
      const memberGoals = await db.select().from(goals)
        .where(and(eq(goals.familyCode, familyCode), eq(goals.memberId, memberId)));
      
      // Get milestones for each goal
      const goalsWithMilestones = await Promise.all(memberGoals.map(async (goal) => {
        const goalMilestones = await db.select().from(milestones).where(eq(milestones.goalId, goal.id));
        return {
          id: goal.id,
          title: goal.title,
          description: goal.description || "",
          category: goal.category,
          progress: goal.progress,
          target: goal.target,
          unit: goal.unit,
          memberId: goal.memberId,
          createdAt: goal.createdAt.toISOString().split("T")[0],
          targetDate: goal.targetDate?.toISOString().split("T")[0],
          milestones: goalMilestones.map(m => ({
            id: m.id,
            title: m.title,
            completed: m.completed,
            completedDate: m.completedDate?.toISOString(),
          })),
        };
      }));
      
      res.json(goalsWithMilestones);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.get("/api/goals/detail/:goalId", async (req, res) => {
    const { goalId } = req.params;
    try {
      const [goal] = await db.select().from(goals).where(eq(goals.id, goalId));
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      
      const goalMilestones = await db.select().from(milestones).where(eq(milestones.goalId, goalId));
      
      res.json({
        id: goal.id,
        title: goal.title,
        description: goal.description || "",
        category: goal.category,
        progress: goal.progress,
        target: goal.target,
        unit: goal.unit,
        memberId: goal.memberId,
        createdAt: goal.createdAt.toISOString().split("T")[0],
        targetDate: goal.targetDate?.toISOString().split("T")[0],
        milestones: goalMilestones.map(m => ({
          id: m.id,
          title: m.title,
          completed: m.completed,
          completedDate: m.completedDate?.toISOString(),
        })),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch goal" });
    }
  });

  app.post("/api/goals", async (req, res) => {
    const familyCode = req.headers["x-family-code"] as string;
    if (!familyCode) {
      return res.status(400).json({ error: "Family code header required" });
    }
    
    const { title, description, category, target, unit, memberId, targetDate, milestones: inputMilestones } = req.body;
    
    try {
      const [newGoal] = await db.insert(goals).values({
        familyCode,
        memberId,
        title,
        description,
        category,
        target,
        unit,
        progress: 0,
        targetDate: targetDate ? new Date(targetDate) : null,
      }).returning();
      
      // Create milestones if provided
      const createdMilestones = [];
      if (inputMilestones && inputMilestones.length > 0) {
        for (const m of inputMilestones) {
          const [newMilestone] = await db.insert(milestones).values({
            goalId: newGoal.id,
            title: m.title,
            completed: m.completed || false,
          }).returning();
          createdMilestones.push({
            id: newMilestone.id,
            title: newMilestone.title,
            completed: newMilestone.completed,
          });
        }
      }
      
      res.status(201).json({
        id: newGoal.id,
        title: newGoal.title,
        description: newGoal.description || "",
        category: newGoal.category,
        progress: newGoal.progress,
        target: newGoal.target,
        unit: newGoal.unit,
        memberId: newGoal.memberId,
        createdAt: newGoal.createdAt.toISOString().split("T")[0],
        targetDate: newGoal.targetDate?.toISOString().split("T")[0],
        milestones: createdMilestones,
      });
    } catch (error) {
      console.error("Error creating goal:", error);
      res.status(500).json({ error: "Failed to create goal" });
    }
  });

  app.put("/api/goals/:goalId", async (req, res) => {
    const { goalId } = req.params;
    const { title, description, category, progress, target, unit } = req.body;
    
    try {
      const updates: any = {};
      if (title !== undefined) updates.title = title;
      if (description !== undefined) updates.description = description;
      if (category !== undefined) updates.category = category;
      if (progress !== undefined) updates.progress = progress;
      if (target !== undefined) updates.target = target;
      if (unit !== undefined) updates.unit = unit;
      
      const [updated] = await db.update(goals)
        .set(updates)
        .where(eq(goals.id, goalId))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Goal not found" });
      }
      
      const goalMilestones = await db.select().from(milestones).where(eq(milestones.goalId, goalId));
      
      res.json({
        id: updated.id,
        title: updated.title,
        description: updated.description || "",
        category: updated.category,
        progress: updated.progress,
        target: updated.target,
        unit: updated.unit,
        memberId: updated.memberId,
        createdAt: updated.createdAt.toISOString().split("T")[0],
        targetDate: updated.targetDate?.toISOString().split("T")[0],
        milestones: goalMilestones.map(m => ({
          id: m.id,
          title: m.title,
          completed: m.completed,
          completedDate: m.completedDate?.toISOString(),
        })),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to update goal" });
    }
  });

  app.delete("/api/goals/:goalId", async (req, res) => {
    const { goalId } = req.params;
    try {
      // Milestones are deleted via cascade
      await db.delete(goals).where(eq(goals.id, goalId));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete goal" });
    }
  });

  app.patch("/api/goals/:goalId/milestones/:milestoneId", async (req, res) => {
    const { goalId, milestoneId } = req.params;
    const { completed, title } = req.body;
    
    try {
      const updates: any = {};
      if (title !== undefined) updates.title = title;
      if (completed !== undefined) {
        updates.completed = completed;
        updates.completedDate = completed ? new Date() : null;
      }
      
      const [updatedMilestone] = await db.update(milestones)
        .set(updates)
        .where(eq(milestones.id, milestoneId))
        .returning();
      
      if (!updatedMilestone) {
        return res.status(404).json({ error: "Milestone not found" });
      }
      
      // Get all milestones for this goal to calculate progress
      const allMilestones = await db.select().from(milestones).where(eq(milestones.goalId, goalId));
      const completedCount = allMilestones.filter(m => m.completed).length;
      const totalMilestones = allMilestones.length;
      
      // Get goal to calculate progress
      const [goal] = await db.select().from(goals).where(eq(goals.id, goalId));
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      
      // Update goal progress if completion status changed
      if (completed !== undefined) {
        const newProgress = totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * goal.target) : 0;
        await db.update(goals)
          .set({ progress: newProgress })
          .where(eq(goals.id, goalId));
      }
      
      // Get updated goal
      const [updatedGoal] = await db.select().from(goals).where(eq(goals.id, goalId));
      
      res.json({
        milestone: {
          id: updatedMilestone.id,
          title: updatedMilestone.title,
          completed: updatedMilestone.completed,
          completedDate: updatedMilestone.completedDate?.toISOString(),
        },
        goal: {
          id: updatedGoal!.id,
          title: updatedGoal!.title,
          description: updatedGoal!.description || "",
          category: updatedGoal!.category,
          progress: updatedGoal!.progress,
          target: updatedGoal!.target,
          unit: updatedGoal!.unit,
          memberId: updatedGoal!.memberId,
          createdAt: updatedGoal!.createdAt.toISOString().split("T")[0],
          targetDate: updatedGoal!.targetDate?.toISOString().split("T")[0],
          milestones: allMilestones.map(m => ({
            id: m.id,
            title: m.id === milestoneId ? updatedMilestone.title : m.title,
            completed: m.id === milestoneId ? updatedMilestone.completed : m.completed,
            completedDate: m.id === milestoneId ? updatedMilestone.completedDate?.toISOString() : m.completedDate?.toISOString(),
          })),
        },
      });
    } catch (error) {
      console.error("Error updating milestone:", error);
      res.status(500).json({ error: "Failed to update milestone" });
    }
  });

  app.delete("/api/goals/:goalId/milestones/:milestoneId", async (req, res) => {
    const { goalId, milestoneId } = req.params;
    
    try {
      await db.delete(milestones).where(eq(milestones.id, milestoneId));
      
      // Recalculate goal progress after deletion
      const remainingMilestones = await db.select().from(milestones).where(eq(milestones.goalId, goalId));
      const completedCount = remainingMilestones.filter(m => m.completed).length;
      const totalMilestones = remainingMilestones.length;
      
      const [goal] = await db.select().from(goals).where(eq(goals.id, goalId));
      if (goal) {
        const newProgress = totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * goal.target) : 0;
        await db.update(goals)
          .set({ progress: newProgress })
          .where(eq(goals.id, goalId));
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting milestone:", error);
      res.status(500).json({ error: "Failed to delete milestone" });
    }
  });

  app.post("/api/goals/:goalId/milestones", async (req, res) => {
    const { goalId } = req.params;
    const { title } = req.body;
    
    try {
      const [newMilestone] = await db.insert(milestones).values({
        goalId,
        title,
        completed: false,
      }).returning();
      
      res.status(201).json({
        id: newMilestone.id,
        title: newMilestone.title,
        completed: newMilestone.completed,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create milestone" });
    }
  });

  // Schedule routes
  app.get("/api/schedule/family/all", async (req, res) => {
    const familyCode = req.headers["x-family-code"] as string;
    if (!familyCode) {
      return res.status(400).json({ error: "Family code header required" });
    }
    
    try {
      const events = await db.select().from(scheduleEvents)
        .where(eq(scheduleEvents.familyCode, familyCode));
      
      res.json(events.map(e => ({
        id: e.id,
        title: e.title,
        startTime: e.time.split("-")[0] || e.time,
        endTime: e.time.split("-")[1] || e.time,
        category: e.category || "default",
        memberId: e.memberId,
        day: parseInt(e.day) || 0,
        recurrence: e.recurrence || "none",
      })));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch family schedule" });
    }
  });

  app.get("/api/schedule/:memberId", async (req, res) => {
    const { memberId } = req.params;
    const familyCode = req.headers["x-family-code"] as string;
    if (!familyCode) {
      return res.status(400).json({ error: "Family code header required" });
    }
    
    try {
      const events = await db.select().from(scheduleEvents)
        .where(and(eq(scheduleEvents.familyCode, familyCode), eq(scheduleEvents.memberId, memberId)));
      
      res.json(events.map(e => ({
        id: e.id,
        title: e.title,
        startTime: e.time.split("-")[0] || e.time,
        endTime: e.time.split("-")[1] || e.time,
        category: e.category || "default",
        memberId: e.memberId,
        day: parseInt(e.day) || 0,
        recurrence: e.recurrence || "none",
        description: e.description || undefined,
      })));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch schedule" });
    }
  });

  app.post("/api/schedule", async (req, res) => {
    const familyCode = req.headers["x-family-code"] as string;
    if (!familyCode) {
      return res.status(400).json({ error: "Family code header required" });
    }
    
    const { title, startTime, endTime, category, memberId, day, recurrence, description } = req.body;
    
    try {
      const [newEvent] = await db.insert(scheduleEvents).values({
        familyCode,
        memberId,
        title,
        day: String(day),
        time: `${startTime}-${endTime}`,
        category,
        recurrence: recurrence || "none",
        description: description || null,
      }).returning();
      
      res.status(201).json({
        id: newEvent.id,
        title: newEvent.title,
        startTime,
        endTime,
        category: newEvent.category,
        memberId: newEvent.memberId,
        day,
        recurrence: newEvent.recurrence,
        description: newEvent.description,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  app.put("/api/schedule/:eventId", async (req, res) => {
    const { eventId } = req.params;
    const { title, startTime, endTime, category, day, recurrence, description } = req.body;
    
    try {
      const updates: any = {};
      if (title !== undefined) updates.title = title;
      if (startTime !== undefined && endTime !== undefined) updates.time = `${startTime}-${endTime}`;
      if (category !== undefined) updates.category = category;
      if (day !== undefined) updates.day = String(day);
      if (recurrence !== undefined) updates.recurrence = recurrence;
      if (description !== undefined) updates.description = description;
      
      const [updated] = await db.update(scheduleEvents)
        .set(updates)
        .where(eq(scheduleEvents.id, eventId))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Event not found" });
      }
      
      const [start, end] = (updated.time || "").split("-");
      res.json({
        id: updated.id,
        title: updated.title,
        startTime: start,
        endTime: end,
        category: updated.category,
        memberId: updated.memberId,
        day: parseInt(updated.day) || 0,
        recurrence: updated.recurrence,
        description: updated.description,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to update event" });
    }
  });

  app.delete("/api/schedule/:eventId", async (req, res) => {
    const { eventId } = req.params;
    try {
      await db.delete(scheduleEvents).where(eq(scheduleEvents.id, eventId));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  // Settings routes
  app.get("/api/settings/:memberId", async (req, res) => {
    const { memberId } = req.params;
    const familyCode = req.headers["x-family-code"] as string;
    if (!familyCode) {
      return res.status(400).json({ error: "Family code header required" });
    }
    
    try {
      const [settings] = await db.select().from(memberSettings)
        .where(and(eq(memberSettings.familyCode, familyCode), eq(memberSettings.memberId, memberId)));
      
      if (!settings) {
        return res.json({ memberId, notificationsEnabled: true, theme: "light" });
      }
      
      res.json({
        memberId: settings.memberId,
        notificationsEnabled: settings.notifications,
        theme: settings.theme,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.patch("/api/settings/:memberId", async (req, res) => {
    const { memberId } = req.params;
    const familyCode = req.headers["x-family-code"] as string;
    if (!familyCode) {
      return res.status(400).json({ error: "Family code header required" });
    }
    
    const { notificationsEnabled, theme } = req.body;
    
    try {
      // Check if settings exist
      const [existing] = await db.select().from(memberSettings)
        .where(and(eq(memberSettings.familyCode, familyCode), eq(memberSettings.memberId, memberId)));
      
      if (existing) {
        const updates: any = {};
        if (notificationsEnabled !== undefined) updates.notifications = notificationsEnabled;
        if (theme !== undefined) updates.theme = theme;
        
        const [updated] = await db.update(memberSettings)
          .set(updates)
          .where(eq(memberSettings.id, existing.id))
          .returning();
        
        res.json({
          memberId: updated!.memberId,
          notificationsEnabled: updated!.notifications,
          theme: updated!.theme,
        });
      } else {
        const [created] = await db.insert(memberSettings).values({
          familyCode,
          memberId,
          notifications: notificationsEnabled ?? true,
          theme: theme ?? "light",
        }).returning();
        
        res.json({
          memberId: created.memberId,
          notificationsEnabled: created.notifications,
          theme: created.theme,
        });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  // ============================================
  // External REST API (v1) - Bearer token auth
  // ============================================

  async function authenticateApiKey(req: any, res: any, next: any) {
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing or invalid Authorization header. Use: Bearer YOUR_API_KEY" });
    }

    const token = authHeader.slice(7);

    try {
      const [keyRecord] = await db.select().from(apiKeys).where(eq(apiKeys.key, token));
      if (!keyRecord) {
        return res.status(403).json({ error: "Invalid API key" });
      }
      req.apiFamilyCode = keyRecord.familyCode;
      next();
    } catch (error) {
      console.error("Error authenticating API key:", error);
      return res.status(500).json({ error: "Authentication failed" });
    }
  }

  // API key management endpoints
  app.post("/api/v1/keys", async (req, res) => {
    const { familyCode, label } = req.body;
    const adminKey = process.env.API_KEY;
    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ") || authHeader.slice(7) !== adminKey) {
      return res.status(403).json({ error: "Admin API key required to create family keys" });
    }

    if (!familyCode) {
      return res.status(400).json({ error: "Field 'familyCode' is required" });
    }

    try {
      const [family] = await db.select().from(families).where(eq(families.code, familyCode));
      if (!family) {
        return res.status(404).json({ error: `Family with code '${familyCode}' not found` });
      }

      const key = crypto.randomBytes(32).toString("hex");
      const [created] = await db.insert(apiKeys).values({
        familyCode,
        key,
        label: label || null,
      }).returning();

      res.status(201).json({
        id: created.id,
        familyCode: created.familyCode,
        key: created.key,
        label: created.label,
        createdAt: created.createdAt.toISOString(),
      });
    } catch (error) {
      console.error("Error creating API key:", error);
      res.status(500).json({ error: "Failed to create API key" });
    }
  });

  app.get("/api/v1/keys", async (req, res) => {
    const adminKey = process.env.API_KEY;
    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ") || authHeader.slice(7) !== adminKey) {
      return res.status(403).json({ error: "Admin API key required" });
    }

    const familyCode = req.query.familyCode as string;

    try {
      let keys;
      if (familyCode) {
        keys = await db.select().from(apiKeys).where(eq(apiKeys.familyCode, familyCode));
      } else {
        keys = await db.select().from(apiKeys);
      }

      res.json(keys.map(k => ({
        id: k.id,
        familyCode: k.familyCode,
        key: k.key.slice(0, 8) + "..." + k.key.slice(-4),
        label: k.label,
        createdAt: k.createdAt.toISOString(),
      })));
    } catch (error) {
      res.status(500).json({ error: "Failed to list API keys" });
    }
  });

  app.delete("/api/v1/keys/:keyId", async (req, res) => {
    const adminKey = process.env.API_KEY;
    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ") || authHeader.slice(7) !== adminKey) {
      return res.status(403).json({ error: "Admin API key required" });
    }

    const { keyId } = req.params;

    try {
      const [existing] = await db.select().from(apiKeys).where(eq(apiKeys.id, keyId));
      if (!existing) {
        return res.status(404).json({ error: "API key not found" });
      }
      await db.delete(apiKeys).where(eq(apiKeys.id, keyId));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete API key" });
    }
  });

  app.get("/api/v1/events", authenticateApiKey, async (req, res) => {
    const familyCode = (req as any).apiFamilyCode;

    try {
      const events = await db.select().from(scheduleEvents)
        .where(eq(scheduleEvents.familyCode, familyCode));

      const today = new Date();
      const todayDayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;
      const weekdayIndices = [0, 1, 2, 3, 4];

      const upcomingEvents: any[] = [];

      for (let offset = 0; offset < 7; offset++) {
        const targetDayIndex = (todayDayIndex + offset) % 7;
        const targetDate = new Date(today);
        targetDate.setDate(today.getDate() + offset);
        const dateStr = targetDate.toISOString().split("T")[0];

        for (const event of events) {
          const eventDay = parseInt(event.day) || 0;
          const recurrence = event.recurrence || "none";
          let showOnDay = false;

          switch (recurrence) {
            case "daily":
              showOnDay = true;
              break;
            case "weekly":
              showOnDay = eventDay === targetDayIndex;
              break;
            case "weekdays":
              showOnDay = weekdayIndices.includes(targetDayIndex);
              break;
            case "none":
            default:
              showOnDay = eventDay === targetDayIndex;
              break;
          }

          if (showOnDay) {
            const [startTime, endTime] = (event.time || "").split("-");
            upcomingEvents.push({
              id: event.id,
              title: event.title,
              date: dateStr,
              dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][targetDayIndex],
              startTime: startTime || event.time,
              endTime: endTime || event.time,
              category: event.category || "default",
              memberId: event.memberId,
              recurrence: event.recurrence || "none",
              description: event.description || null,
            });
          }
        }
      }

      res.json({
        familyCode,
        from: today.toISOString().split("T")[0],
        to: new Date(today.getTime() + 6 * 86400000).toISOString().split("T")[0],
        count: upcomingEvents.length,
        events: upcomingEvents,
      });
    } catch (error) {
      console.error("Error fetching v1 events:", error);
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  app.post("/api/v1/events", authenticateApiKey, async (req, res) => {
    const familyCode = (req as any).apiFamilyCode;
    const { memberId, title, day, startTime, endTime, category, recurrence, description } = req.body;

    if (!memberId) {
      return res.status(400).json({ error: "Field 'memberId' is required" });
    }
    if (!title) {
      return res.status(400).json({ error: "Field 'title' is required" });
    }
    if (day === undefined || day === null) {
      return res.status(400).json({ error: "Field 'day' is required (0=Monday, 6=Sunday)" });
    }
    if (!startTime) {
      return res.status(400).json({ error: "Field 'startTime' is required (e.g. '9:00 AM')" });
    }
    if (!endTime) {
      return res.status(400).json({ error: "Field 'endTime' is required (e.g. '10:00 AM')" });
    }

    const dayNum = parseInt(day);
    if (isNaN(dayNum) || dayNum < 0 || dayNum > 6) {
      return res.status(400).json({ error: "Field 'day' must be 0-6 (0=Monday, 6=Sunday)" });
    }

    const validRecurrences = ["none", "daily", "weekly", "weekdays"];
    const rec = recurrence || "none";
    if (!validRecurrences.includes(rec)) {
      return res.status(400).json({ error: `Field 'recurrence' must be one of: ${validRecurrences.join(", ")}` });
    }

    try {
      const [newEvent] = await db.insert(scheduleEvents).values({
        familyCode,
        memberId,
        title,
        day: String(dayNum),
        time: `${startTime}-${endTime}`,
        category: category || "default",
        recurrence: rec,
        description: description || null,
      }).returning();

      const [start, end] = (newEvent.time || "").split("-");
      res.status(201).json({
        id: newEvent.id,
        title: newEvent.title,
        startTime: start,
        endTime: end,
        category: newEvent.category,
        memberId: newEvent.memberId,
        day: parseInt(newEvent.day) || 0,
        recurrence: newEvent.recurrence || "none",
        description: newEvent.description || null,
      });
    } catch (error) {
      console.error("Error creating v1 event:", error);
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  app.put("/api/v1/events/:eventId", authenticateApiKey, async (req, res) => {
    const { eventId } = req.params;
    const familyCode = (req as any).apiFamilyCode;
    const { title, day, startTime, endTime, category, recurrence, description, memberId } = req.body;

    try {
      const [existing] = await db.select().from(scheduleEvents).where(eq(scheduleEvents.id, eventId));
      if (!existing) {
        return res.status(404).json({ error: `Event with id '${eventId}' not found` });
      }
      if (existing.familyCode !== familyCode) {
        return res.status(403).json({ error: "You can only modify events belonging to your family" });
      }

      const updates: any = {};
      if (title !== undefined) updates.title = title;
      if (memberId !== undefined) updates.memberId = memberId;
      if (category !== undefined) updates.category = category;
      if (recurrence !== undefined) {
        const validRecurrences = ["none", "daily", "weekly", "weekdays"];
        if (!validRecurrences.includes(recurrence)) {
          return res.status(400).json({ error: `Field 'recurrence' must be one of: ${validRecurrences.join(", ")}` });
        }
        updates.recurrence = recurrence;
      }
      if (description !== undefined) updates.description = description;
      if (day !== undefined) {
        const dayNum = parseInt(day);
        if (isNaN(dayNum) || dayNum < 0 || dayNum > 6) {
          return res.status(400).json({ error: "Field 'day' must be 0-6 (0=Monday, 6=Sunday)" });
        }
        updates.day = String(dayNum);
      }
      if (startTime !== undefined || endTime !== undefined) {
        const [existingStart, existingEnd] = (existing.time || "").split("-");
        const newStart = startTime || existingStart;
        const newEnd = endTime || existingEnd;
        updates.time = `${newStart}-${newEnd}`;
      }

      const [updated] = await db.update(scheduleEvents)
        .set(updates)
        .where(eq(scheduleEvents.id, eventId))
        .returning();

      const [start, end] = (updated.time || "").split("-");
      res.json({
        id: updated.id,
        title: updated.title,
        startTime: start,
        endTime: end,
        category: updated.category,
        memberId: updated.memberId,
        day: parseInt(updated.day) || 0,
        recurrence: updated.recurrence || "none",
        description: updated.description || null,
      });
    } catch (error) {
      console.error("Error updating v1 event:", error);
      res.status(500).json({ error: "Failed to update event" });
    }
  });

  app.delete("/api/v1/events/:eventId", authenticateApiKey, async (req, res) => {
    const { eventId } = req.params;
    const familyCode = (req as any).apiFamilyCode;

    try {
      const [existing] = await db.select().from(scheduleEvents).where(eq(scheduleEvents.id, eventId));
      if (!existing) {
        return res.status(404).json({ error: `Event with id '${eventId}' not found` });
      }
      if (existing.familyCode !== familyCode) {
        return res.status(403).json({ error: "You can only delete events belonging to your family" });
      }

      await db.delete(scheduleEvents).where(eq(scheduleEvents.id, eventId));
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting v1 event:", error);
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
