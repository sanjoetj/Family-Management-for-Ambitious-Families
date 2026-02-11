import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const families = pgTable("families", {
  code: varchar("code", { length: 50 }).primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const familyMembers = pgTable("family_members", {
  id: varchar("id", { length: 50 }).primaryKey().default(sql`gen_random_uuid()`),
  familyCode: varchar("family_code", { length: 50 }).notNull().references(() => families.code),
  name: text("name").notNull(),
  role: text("role").notNull(),
  avatar: text("avatar"),
  color: text("color").notNull(),
  photo: text("photo"),
});

export const goals = pgTable("goals", {
  id: varchar("id", { length: 50 }).primaryKey().default(sql`gen_random_uuid()`),
  familyCode: varchar("family_code", { length: 50 }).notNull().references(() => families.code),
  memberId: varchar("member_id", { length: 50 }).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  progress: integer("progress").default(0).notNull(),
  target: integer("target").notNull(),
  unit: text("unit").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  targetDate: timestamp("target_date"),
});

export const milestones = pgTable("milestones", {
  id: varchar("id", { length: 50 }).primaryKey().default(sql`gen_random_uuid()`),
  goalId: varchar("goal_id", { length: 50 }).notNull().references(() => goals.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  completed: boolean("completed").default(false).notNull(),
  completedDate: timestamp("completed_date"),
});

export const scheduleEvents = pgTable("schedule_events", {
  id: varchar("id", { length: 50 }).primaryKey().default(sql`gen_random_uuid()`),
  familyCode: varchar("family_code", { length: 50 }).notNull().references(() => families.code),
  memberId: varchar("member_id", { length: 50 }).notNull(),
  title: text("title").notNull(),
  day: text("day").notNull(),
  time: text("time").notNull(),
  category: text("category"),
  recurrence: text("recurrence").default("none"),
  description: text("description"),
});

export const memberSettings = pgTable("member_settings", {
  id: varchar("id", { length: 50 }).primaryKey().default(sql`gen_random_uuid()`),
  familyCode: varchar("family_code", { length: 50 }).notNull().references(() => families.code),
  memberId: varchar("member_id", { length: 50 }).notNull(),
  theme: text("theme").default("light").notNull(),
  notifications: boolean("notifications").default(true).notNull(),
});

export const apiKeys = pgTable("api_keys", {
  id: varchar("id", { length: 50 }).primaryKey().default(sql`gen_random_uuid()`),
  familyCode: varchar("family_code", { length: 50 }).notNull().references(() => families.code),
  key: varchar("key", { length: 64 }).notNull().unique(),
  label: text("label"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const familiesRelations = relations(families, ({ many }) => ({
  members: many(familyMembers),
  goals: many(goals),
  scheduleEvents: many(scheduleEvents),
  settings: many(memberSettings),
}));

export const familyMembersRelations = relations(familyMembers, ({ one }) => ({
  family: one(families, {
    fields: [familyMembers.familyCode],
    references: [families.code],
  }),
}));

export const goalsRelations = relations(goals, ({ one, many }) => ({
  family: one(families, {
    fields: [goals.familyCode],
    references: [families.code],
  }),
  milestones: many(milestones),
}));

export const milestonesRelations = relations(milestones, ({ one }) => ({
  goal: one(goals, {
    fields: [milestones.goalId],
    references: [goals.id],
  }),
}));

export const scheduleEventsRelations = relations(scheduleEvents, ({ one }) => ({
  family: one(families, {
    fields: [scheduleEvents.familyCode],
    references: [families.code],
  }),
}));

export const memberSettingsRelations = relations(memberSettings, ({ one }) => ({
  family: one(families, {
    fields: [memberSettings.familyCode],
    references: [families.code],
  }),
}));

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  family: one(families, {
    fields: [apiKeys.familyCode],
    references: [families.code],
  }),
}));

export const insertFamilySchema = createInsertSchema(families);
export const insertFamilyMemberSchema = createInsertSchema(familyMembers);
export const insertGoalSchema = createInsertSchema(goals);
export const insertMilestoneSchema = createInsertSchema(milestones);
export const insertScheduleEventSchema = createInsertSchema(scheduleEvents);
export const insertMemberSettingsSchema = createInsertSchema(memberSettings);
export const insertApiKeySchema = createInsertSchema(apiKeys);

export type Family = typeof families.$inferSelect;
export type InsertFamily = z.infer<typeof insertFamilySchema>;
export type FamilyMember = typeof familyMembers.$inferSelect;
export type InsertFamilyMember = z.infer<typeof insertFamilyMemberSchema>;
export type Goal = typeof goals.$inferSelect;
export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type Milestone = typeof milestones.$inferSelect;
export type InsertMilestone = z.infer<typeof insertMilestoneSchema>;
export type ScheduleEvent = typeof scheduleEvents.$inferSelect;
export type InsertScheduleEvent = z.infer<typeof insertScheduleEventSchema>;
export type MemberSettings = typeof memberSettings.$inferSelect;
export type InsertMemberSettings = z.infer<typeof insertMemberSettingsSchema>;
export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
