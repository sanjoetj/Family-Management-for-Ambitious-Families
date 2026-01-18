import type { Express } from "express";
import { createServer, type Server } from "node:http";

interface FamilyMember {
  id: string;
  name: string;
  role: string;
  age?: number;
  color: string;
  avatarUrl: string;
  avatarUri?: string;
}

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  completedDate?: string;
}

interface Goal {
  id: string;
  title: string;
  description: string;
  category: "financial" | "health";
  progress: number;
  target: number;
  unit: string;
  memberId: string;
  milestones: Milestone[];
  createdAt: string;
  targetDate?: string;
}

interface ScheduleEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  category: string;
  memberId: string;
  day: number;
  date?: string;
}

interface Settings {
  memberId: string;
  notificationsEnabled: boolean;
}

const familyMembers: FamilyMember[] = [
  { id: "mom", name: "Mom", role: "Parent", color: "#D97757", avatarUrl: "avatar-mom" },
  { id: "dad", name: "Dad", role: "Parent", color: "#5B8A72", avatarUrl: "avatar-dad" },
  { id: "son", name: "Alex", role: "Son", age: 13, color: "#6B9BD1", avatarUrl: "avatar-son" },
  { id: "daughter", name: "Emma", role: "Daughter", age: 11, color: "#C77EB5", avatarUrl: "avatar-daughter" },
];

let memberIdCounter = 5;

const goals: Goal[] = [
  {
    id: "g1",
    title: "Emergency Fund",
    description: "Build 6 months of expenses for financial security",
    category: "financial",
    progress: 4500,
    target: 10000,
    unit: "$",
    memberId: "mom",
    createdAt: "2025-07-18",
    targetDate: "2026-07-18",
    milestones: [
      { id: "m1", title: "Save first $1,000", completed: true, completedDate: "2025-08-15" },
      { id: "m2", title: "Reach $2,500", completed: true, completedDate: "2025-10-20" },
      { id: "m3", title: "Reach $5,000", completed: false },
      { id: "m4", title: "Complete goal", completed: false },
    ],
  },
  {
    id: "g2",
    title: "Weekly Exercise",
    description: "5 workout days per week for better health",
    category: "health",
    progress: 3,
    target: 5,
    unit: "days",
    memberId: "mom",
    createdAt: "2025-12-01",
    milestones: [
      { id: "m5", title: "Complete 1 week streak", completed: true, completedDate: "2025-12-08" },
      { id: "m6", title: "Complete 4 week streak", completed: false },
    ],
  },
  {
    id: "g3",
    title: "College Fund",
    description: "Save for kids education and future opportunities",
    category: "financial",
    progress: 15000,
    target: 50000,
    unit: "$",
    memberId: "mom",
    createdAt: "2024-01-15",
    targetDate: "2030-09-01",
    milestones: [
      { id: "m7", title: "Open 529 account", completed: true, completedDate: "2024-01-20" },
      { id: "m8", title: "Reach $10,000", completed: true, completedDate: "2025-06-15" },
      { id: "m9", title: "Reach $25,000", completed: false },
    ],
  },
  {
    id: "g4",
    title: "Retirement Contribution",
    description: "Max out 401k this year for long-term security",
    category: "financial",
    progress: 8000,
    target: 22500,
    unit: "$",
    memberId: "dad",
    createdAt: "2026-01-01",
    targetDate: "2026-12-31",
    milestones: [
      { id: "m10", title: "Increase contribution to 15%", completed: true, completedDate: "2026-01-05" },
      { id: "m11", title: "Reach 50% of goal", completed: false },
      { id: "m12", title: "Max out contribution", completed: false },
    ],
  },
  {
    id: "g5",
    title: "Run 100 Miles Monthly",
    description: "Train for upcoming half marathon",
    category: "health",
    progress: 45,
    target: 100,
    unit: "miles",
    memberId: "dad",
    createdAt: "2026-01-01",
    milestones: [
      { id: "m13", title: "Complete first 25 miles", completed: true, completedDate: "2026-01-12" },
      { id: "m14", title: "Reach 50 miles", completed: false },
      { id: "m15", title: "Complete 100 miles", completed: false },
    ],
  },
  {
    id: "g6",
    title: "Lower Cholesterol",
    description: "Improve heart health through diet and exercise",
    category: "health",
    progress: 180,
    target: 160,
    unit: "mg/dL",
    memberId: "dad",
    createdAt: "2025-11-01",
    targetDate: "2026-05-01",
    milestones: [
      { id: "m16", title: "Schedule doctor visit", completed: true, completedDate: "2025-11-10" },
      { id: "m17", title: "Start Mediterranean diet", completed: true, completedDate: "2025-11-15" },
    ],
  },
  {
    id: "g7",
    title: "Save for New Bike",
    description: "Mountain bike for outdoor adventures",
    category: "financial",
    progress: 120,
    target: 300,
    unit: "$",
    memberId: "son",
    createdAt: "2025-10-01",
    targetDate: "2026-04-01",
    milestones: [
      { id: "m18", title: "Save first $50", completed: true, completedDate: "2025-11-01" },
      { id: "m19", title: "Reach halfway", completed: false },
      { id: "m20", title: "Buy the bike!", completed: false },
    ],
  },
  {
    id: "g8",
    title: "Make Varsity Basketball",
    description: "Improve skills for next season tryouts",
    category: "health",
    progress: 60,
    target: 100,
    unit: "%",
    memberId: "son",
    createdAt: "2025-09-01",
    targetDate: "2026-03-01",
    milestones: [
      { id: "m21", title: "Practice free throws daily", completed: true, completedDate: "2025-10-01" },
      { id: "m22", title: "Improve dribbling", completed: true, completedDate: "2025-12-15" },
      { id: "m23", title: "Increase endurance", completed: false },
    ],
  },
  {
    id: "g9",
    title: "Save for Art Supplies",
    description: "Professional art kit for creative projects",
    category: "financial",
    progress: 45,
    target: 80,
    unit: "$",
    memberId: "daughter",
    createdAt: "2025-11-01",
    targetDate: "2026-02-01",
    milestones: [
      { id: "m24", title: "Start saving allowance", completed: true, completedDate: "2025-11-15" },
      { id: "m25", title: "Reach halfway", completed: true, completedDate: "2025-12-20" },
    ],
  },
  {
    id: "g10",
    title: "Complete All Swim Levels",
    description: "Earn advanced swimmer badge",
    category: "health",
    progress: 3,
    target: 5,
    unit: "levels",
    memberId: "daughter",
    createdAt: "2025-06-01",
    targetDate: "2026-08-01",
    milestones: [
      { id: "m26", title: "Complete level 1", completed: true, completedDate: "2025-06-30" },
      { id: "m27", title: "Complete level 2", completed: true, completedDate: "2025-08-15" },
      { id: "m28", title: "Complete level 3", completed: true, completedDate: "2025-11-10" },
      { id: "m29", title: "Complete level 4", completed: false },
      { id: "m30", title: "Complete level 5", completed: false },
    ],
  },
  {
    id: "g11",
    title: "Read 20 Books",
    description: "Summer reading challenge for fun and learning",
    category: "health",
    progress: 8,
    target: 20,
    unit: "books",
    memberId: "daughter",
    createdAt: "2025-06-01",
    targetDate: "2026-08-31",
    milestones: [
      { id: "m31", title: "Read first 5 books", completed: true, completedDate: "2025-07-15" },
      { id: "m32", title: "Reach halfway", completed: false },
    ],
  },
];

const scheduleEvents: ScheduleEvent[] = [
  { id: "e1", title: "Morning Yoga", startTime: "6:30", endTime: "7:30", category: "health", memberId: "mom", day: 0 },
  { id: "e2", title: "Work", startTime: "9:00", endTime: "17:00", category: "work", memberId: "mom", day: 0 },
  { id: "e3", title: "Family Budget Review", startTime: "19:00", endTime: "20:00", category: "financial", memberId: "mom", day: 1 },
  { id: "e4", title: "Pilates Class", startTime: "7:00", endTime: "8:00", category: "health", memberId: "mom", day: 2 },
  { id: "e5", title: "Work", startTime: "9:00", endTime: "17:00", category: "work", memberId: "mom", day: 2 },
  { id: "e6", title: "Doctor Appointment", startTime: "14:00", endTime: "15:00", category: "health", memberId: "mom", day: 4 },
  { id: "e7", title: "Family Game Night", startTime: "19:00", endTime: "21:00", category: "family", memberId: "mom", day: 5 },
  { id: "e8", title: "Morning Run", startTime: "6:00", endTime: "7:00", category: "health", memberId: "dad", day: 0 },
  { id: "e9", title: "Work", startTime: "8:30", endTime: "17:30", category: "work", memberId: "dad", day: 0 },
  { id: "e10", title: "Investment Review", startTime: "19:30", endTime: "20:30", category: "financial", memberId: "dad", day: 1 },
  { id: "e11", title: "Work", startTime: "8:30", endTime: "17:30", category: "work", memberId: "dad", day: 2 },
  { id: "e12", title: "Gym Session", startTime: "18:00", endTime: "19:00", category: "health", memberId: "dad", day: 3 },
  { id: "e13", title: "Soccer with Alex", startTime: "10:00", endTime: "12:00", category: "family", memberId: "dad", day: 5 },
  { id: "e14", title: "Financial Planning", startTime: "15:00", endTime: "16:00", category: "financial", memberId: "dad", day: 6 },
  { id: "e15", title: "School", startTime: "8:00", endTime: "15:00", category: "school", memberId: "son", day: 0 },
  { id: "e16", title: "Basketball Practice", startTime: "16:00", endTime: "17:30", category: "health", memberId: "son", day: 0 },
  { id: "e17", title: "School", startTime: "8:00", endTime: "15:00", category: "school", memberId: "son", day: 1 },
  { id: "e18", title: "Math Tutoring", startTime: "16:00", endTime: "17:00", category: "school", memberId: "son", day: 1 },
  { id: "e19", title: "School", startTime: "8:00", endTime: "15:00", category: "school", memberId: "son", day: 2 },
  { id: "e20", title: "Basketball Practice", startTime: "16:00", endTime: "17:30", category: "health", memberId: "son", day: 2 },
  { id: "e21", title: "Soccer with Dad", startTime: "10:00", endTime: "12:00", category: "family", memberId: "son", day: 5 },
  { id: "e22", title: "Gaming with Friends", startTime: "14:00", endTime: "16:00", category: "personal", memberId: "son", day: 6 },
  { id: "e23", title: "School", startTime: "8:30", endTime: "15:30", category: "school", memberId: "daughter", day: 0 },
  { id: "e24", title: "Piano Lesson", startTime: "16:30", endTime: "17:30", category: "personal", memberId: "daughter", day: 0 },
  { id: "e25", title: "School", startTime: "8:30", endTime: "15:30", category: "school", memberId: "daughter", day: 1 },
  { id: "e26", title: "Swimming Class", startTime: "17:00", endTime: "18:00", category: "health", memberId: "daughter", day: 1 },
  { id: "e27", title: "School", startTime: "8:30", endTime: "15:30", category: "school", memberId: "daughter", day: 2 },
  { id: "e28", title: "Art Club", startTime: "16:00", endTime: "17:30", category: "personal", memberId: "daughter", day: 3 },
  { id: "e29", title: "Swimming Class", startTime: "10:00", endTime: "11:00", category: "health", memberId: "daughter", day: 5 },
  { id: "e30", title: "Reading Time", startTime: "15:00", endTime: "16:00", category: "personal", memberId: "daughter", day: 6 },
];

const memberSettings: Map<string, Settings> = new Map([
  ["mom", { memberId: "mom", notificationsEnabled: true }],
  ["dad", { memberId: "dad", notificationsEnabled: true }],
  ["son", { memberId: "son", notificationsEnabled: false }],
  ["daughter", { memberId: "daughter", notificationsEnabled: false }],
]);

let goalIdCounter = 12;
let eventIdCounter = 31;
let milestoneIdCounter = 33;

export async function registerRoutes(app: Express): Promise<Server> {
  // Family Member routes
  app.get("/api/family-members", (_req, res) => {
    res.json(familyMembers);
  });

  app.get("/api/family-members/:memberId", (req, res) => {
    const { memberId } = req.params;
    const member = familyMembers.find((m) => m.id === memberId);
    if (!member) {
      return res.status(404).json({ error: "Member not found" });
    }
    res.json(member);
  });

  app.post("/api/family-members", (req, res) => {
    const { name, role, age, color, avatarUrl, avatarUri } = req.body;
    const newMember: FamilyMember = {
      id: `member${memberIdCounter++}`,
      name,
      role,
      age,
      color: color || "#7A6F9B",
      avatarUrl: avatarUrl || "avatar-default",
      avatarUri,
    };
    familyMembers.push(newMember);
    memberSettings.set(newMember.id, { memberId: newMember.id, notificationsEnabled: true });
    res.status(201).json(newMember);
  });

  app.put("/api/family-members/:memberId", (req, res) => {
    const { memberId } = req.params;
    const memberIndex = familyMembers.findIndex((m) => m.id === memberId);
    if (memberIndex === -1) {
      return res.status(404).json({ error: "Member not found" });
    }
    const { name, role, age, color, avatarUrl, avatarUri } = req.body;
    familyMembers[memberIndex] = {
      ...familyMembers[memberIndex],
      ...(name !== undefined && { name }),
      ...(role !== undefined && { role }),
      ...(age !== undefined && { age }),
      ...(color !== undefined && { color }),
      ...(avatarUrl !== undefined && { avatarUrl }),
      ...(avatarUri !== undefined && { avatarUri }),
    };
    res.json(familyMembers[memberIndex]);
  });

  app.delete("/api/family-members/:memberId", (req, res) => {
    const { memberId } = req.params;
    const memberIndex = familyMembers.findIndex((m) => m.id === memberId);
    if (memberIndex === -1) {
      return res.status(404).json({ error: "Member not found" });
    }
    familyMembers.splice(memberIndex, 1);
    memberSettings.delete(memberId);
    res.status(204).send();
  });

  // Goals routes
  app.get("/api/goals/:memberId", (req, res) => {
    const { memberId } = req.params;
    const memberGoals = goals.filter((g) => g.memberId === memberId);
    res.json(memberGoals);
  });

  app.get("/api/goals/detail/:goalId", (req, res) => {
    const { goalId } = req.params;
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) {
      return res.status(404).json({ error: "Goal not found" });
    }
    res.json(goal);
  });

  app.post("/api/goals", (req, res) => {
    const { title, description, category, target, unit, memberId, targetDate, milestones } = req.body;
    const processedMilestones: Milestone[] = (milestones || []).map((m: { title: string; completed?: boolean }) => ({
      id: `m${milestoneIdCounter++}`,
      title: m.title,
      completed: m.completed || false,
    }));
    const newGoal: Goal = {
      id: `g${goalIdCounter++}`,
      title,
      description,
      category,
      progress: 0,
      target,
      unit,
      memberId,
      createdAt: new Date().toISOString().split("T")[0],
      targetDate,
      milestones: processedMilestones,
    };
    goals.push(newGoal);
    res.status(201).json(newGoal);
  });

  app.put("/api/goals/:goalId", (req, res) => {
    const { goalId } = req.params;
    const goalIndex = goals.findIndex((g) => g.id === goalId);
    if (goalIndex === -1) {
      return res.status(404).json({ error: "Goal not found" });
    }
    const { title, description, category, progress, target, unit } = req.body;
    goals[goalIndex] = {
      ...goals[goalIndex],
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(category !== undefined && { category }),
      ...(progress !== undefined && { progress }),
      ...(target !== undefined && { target }),
      ...(unit !== undefined && { unit }),
    };
    res.json(goals[goalIndex]);
  });

  app.delete("/api/goals/:goalId", (req, res) => {
    const { goalId } = req.params;
    const goalIndex = goals.findIndex((g) => g.id === goalId);
    if (goalIndex === -1) {
      return res.status(404).json({ error: "Goal not found" });
    }
    goals.splice(goalIndex, 1);
    res.status(204).send();
  });

  app.patch("/api/goals/:goalId/milestones/:milestoneId", (req, res) => {
    const { goalId, milestoneId } = req.params;
    const { completed } = req.body;
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) {
      return res.status(404).json({ error: "Goal not found" });
    }
    const milestone = goal.milestones.find((m) => m.id === milestoneId);
    if (!milestone) {
      return res.status(404).json({ error: "Milestone not found" });
    }
    milestone.completed = completed;
    milestone.completedDate = completed ? new Date().toISOString() : undefined;
    
    // Update goal progress based on milestone completion
    const completedCount = goal.milestones.filter((m) => m.completed).length;
    const totalMilestones = goal.milestones.length;
    if (totalMilestones > 0) {
      goal.progress = Math.round((completedCount / totalMilestones) * goal.target);
    }
    
    res.json({ milestone, goal });
  });

  app.post("/api/goals/:goalId/milestones", (req, res) => {
    const { goalId } = req.params;
    const { title } = req.body;
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) {
      return res.status(404).json({ error: "Goal not found" });
    }
    const newMilestone: Milestone = {
      id: `m${milestoneIdCounter++}`,
      title,
      completed: false,
    };
    goal.milestones.push(newMilestone);
    res.status(201).json(newMilestone);
  });

  app.get("/api/schedule/:memberId", (req, res) => {
    const { memberId } = req.params;
    const memberEvents = scheduleEvents.filter((e) => e.memberId === memberId);
    res.json(memberEvents);
  });

  app.post("/api/schedule", (req, res) => {
    const { title, startTime, endTime, category, memberId, day } = req.body;
    const newEvent: ScheduleEvent = {
      id: `e${eventIdCounter++}`,
      title,
      startTime,
      endTime,
      category,
      memberId,
      day,
    };
    scheduleEvents.push(newEvent);
    res.status(201).json(newEvent);
  });

  app.put("/api/schedule/:eventId", (req, res) => {
    const { eventId } = req.params;
    const eventIndex = scheduleEvents.findIndex((e) => e.id === eventId);
    if (eventIndex === -1) {
      return res.status(404).json({ error: "Event not found" });
    }
    const { title, startTime, endTime, category, day } = req.body;
    scheduleEvents[eventIndex] = {
      ...scheduleEvents[eventIndex],
      ...(title !== undefined && { title }),
      ...(startTime !== undefined && { startTime }),
      ...(endTime !== undefined && { endTime }),
      ...(category !== undefined && { category }),
      ...(day !== undefined && { day }),
    };
    res.json(scheduleEvents[eventIndex]);
  });

  app.delete("/api/schedule/:eventId", (req, res) => {
    const { eventId } = req.params;
    const eventIndex = scheduleEvents.findIndex((e) => e.id === eventId);
    if (eventIndex === -1) {
      return res.status(404).json({ error: "Event not found" });
    }
    scheduleEvents.splice(eventIndex, 1);
    res.status(204).send();
  });

  app.get("/api/settings/:memberId", (req, res) => {
    const { memberId } = req.params;
    const settings = memberSettings.get(memberId);
    if (!settings) {
      return res.json({ memberId, notificationsEnabled: false });
    }
    res.json(settings);
  });

  app.patch("/api/settings/:memberId", (req, res) => {
    const { memberId } = req.params;
    const { notificationsEnabled } = req.body;
    const existing = memberSettings.get(memberId) || { memberId, notificationsEnabled: false };
    const updated = { ...existing, notificationsEnabled };
    memberSettings.set(memberId, updated);
    res.json(updated);
  });

  const httpServer = createServer(app);

  return httpServer;
}
