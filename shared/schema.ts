import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const deviceTypes = ["light", "thermostat", "lock", "camera", "sensor"] as const;
export const deviceStatuses = ["online", "offline", "warning", "error"] as const;

export const devices = pgTable("devices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(),
  roomId: varchar("room_id").notNull(),
  status: text("status").notNull().default("online"),
  isOn: boolean("is_on").notNull().default(false),
  brightness: integer("brightness"),
  color: text("color"),
  temperature: integer("temperature"),
  targetTemperature: integer("target_temperature"),
  mode: text("mode"),
  isLocked: boolean("is_locked"),
  batteryLevel: integer("battery_level"),
  sensorValue: integer("sensor_value"),
  sensorUnit: text("sensor_unit"),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const rooms = pgTable("rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  icon: text("icon").notNull().default("Home"),
  deviceCount: integer("device_count").notNull().default(0),
});

export const automationRules = pgTable("automation_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  triggerDeviceId: varchar("trigger_device_id").notNull(),
  triggerCondition: text("trigger_condition").notNull(),
  triggerValue: text("trigger_value"),
  actionDeviceId: varchar("action_device_id").notNull(),
  actionType: text("action_type").notNull(),
  actionValue: jsonb("action_value"),
  lastTriggered: timestamp("last_triggered"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const eventLogs = pgTable("event_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventType: text("event_type").notNull(),
  deviceId: varchar("device_id"),
  roomId: varchar("room_id"),
  description: text("description").notNull(),
  metadata: jsonb("metadata"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertDeviceSchema = createInsertSchema(devices).omit({
  id: true,
  lastUpdated: true,
});

export const insertRoomSchema = createInsertSchema(rooms).omit({
  id: true,
  deviceCount: true,
});

export const insertAutomationRuleSchema = createInsertSchema(automationRules).omit({
  id: true,
  lastTriggered: true,
  createdAt: true,
});

export const insertEventLogSchema = createInsertSchema(eventLogs).omit({
  id: true,
  timestamp: true,
});

export type Device = typeof devices.$inferSelect;
export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type Room = typeof rooms.$inferSelect;
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type AutomationRule = typeof automationRules.$inferSelect;
export type InsertAutomationRule = z.infer<typeof insertAutomationRuleSchema>;
export type EventLog = typeof eventLogs.$inferSelect;
export type InsertEventLog = z.infer<typeof insertEventLogSchema>;
export type DeviceType = typeof deviceTypes[number];
export type DeviceStatus = typeof deviceStatuses[number];

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
