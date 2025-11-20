import { 
  type Device, 
  type InsertDevice,
  type Room,
  type InsertRoom,
  type AutomationRule,
  type InsertAutomationRule,
  type EventLog,
  type InsertEventLog,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Devices
  getDevices(): Promise<Device[]>;
  getDevice(id: string): Promise<Device | undefined>;
  getDevicesByRoom(roomId: string): Promise<Device[]>;
  getDevicesByType(type: string): Promise<Device[]>;
  createDevice(device: InsertDevice): Promise<Device>;
  updateDevice(id: string, device: Partial<Device>): Promise<Device | undefined>;
  deleteDevice(id: string): Promise<boolean>;

  // Rooms
  getRooms(): Promise<Room[]>;
  getRoom(id: string): Promise<Room | undefined>;
  createRoom(room: InsertRoom): Promise<Room>;
  updateRoom(id: string, room: Partial<Room>): Promise<Room | undefined>;
  deleteRoom(id: string): Promise<boolean>;

  // Automation Rules
  getAutomationRules(): Promise<AutomationRule[]>;
  getAutomationRule(id: string): Promise<AutomationRule | undefined>;
  getActiveAutomationRules(): Promise<AutomationRule[]>;
  getAutomationRulesByTrigger(deviceId: string): Promise<AutomationRule[]>;
  createAutomationRule(rule: InsertAutomationRule): Promise<AutomationRule>;
  updateAutomationRule(id: string, rule: Partial<AutomationRule>): Promise<AutomationRule | undefined>;
  deleteAutomationRule(id: string): Promise<boolean>;

  // Event Logs
  getEventLogs(limit?: number): Promise<EventLog[]>;
  getEventLog(id: string): Promise<EventLog | undefined>;
  getEventLogsByDevice(deviceId: string): Promise<EventLog[]>;
  createEventLog(event: InsertEventLog): Promise<EventLog>;
}

export class MemStorage implements IStorage {
  private devices: Map<string, Device>;
  private rooms: Map<string, Room>;
  private automationRules: Map<string, AutomationRule>;
  private eventLogs: Map<string, EventLog>;

  constructor() {
    this.devices = new Map();
    this.rooms = new Map();
    this.automationRules = new Map();
    this.eventLogs = new Map();
    this.seedInitialData();
  }

  private seedInitialData() {
    const livingRoomId = randomUUID();
    const bedroomId = randomUUID();
    const kitchenId = randomUUID();

    const rooms: Room[] = [
      {
        id: livingRoomId,
        name: "Living Room",
        icon: "Home",
        deviceCount: 3,
      },
      {
        id: bedroomId,
        name: "Bedroom",
        icon: "Bed",
        deviceCount: 2,
      },
      {
        id: kitchenId,
        name: "Kitchen",
        icon: "UtensilsCrossed",
        deviceCount: 1,
      },
    ];

    rooms.forEach(room => this.rooms.set(room.id, room));

    const light1Id = randomUUID();
    const light2Id = randomUUID();
    const thermostatId = randomUUID();
    const lockId = randomUUID();
    const cameraId = randomUUID();
    const sensorId = randomUUID();

    const devices: Device[] = [
      {
        id: light1Id,
        name: "Main Ceiling Light",
        type: "light",
        roomId: livingRoomId,
        status: "online",
        isOn: true,
        brightness: 75,
        color: "#FFFFFF",
        temperature: null,
        targetTemperature: null,
        mode: null,
        isLocked: null,
        batteryLevel: null,
        sensorValue: null,
        sensorUnit: null,
        lastUpdated: new Date(),
      },
      {
        id: light2Id,
        name: "Bedside Lamp",
        type: "light",
        roomId: bedroomId,
        status: "online",
        isOn: false,
        brightness: 50,
        color: "#FFE4B5",
        temperature: null,
        targetTemperature: null,
        mode: null,
        isLocked: null,
        batteryLevel: null,
        sensorValue: null,
        sensorUnit: null,
        lastUpdated: new Date(),
      },
      {
        id: thermostatId,
        name: "Living Room Thermostat",
        type: "thermostat",
        roomId: livingRoomId,
        status: "online",
        isOn: true,
        brightness: null,
        color: null,
        temperature: 72,
        targetTemperature: 70,
        mode: "auto",
        isLocked: null,
        batteryLevel: null,
        sensorValue: null,
        sensorUnit: null,
        lastUpdated: new Date(),
      },
      {
        id: lockId,
        name: "Front Door Lock",
        type: "lock",
        roomId: livingRoomId,
        status: "online",
        isOn: false,
        brightness: null,
        color: null,
        temperature: null,
        targetTemperature: null,
        mode: null,
        isLocked: true,
        batteryLevel: 85,
        sensorValue: null,
        sensorUnit: null,
        lastUpdated: new Date(),
      },
      {
        id: cameraId,
        name: "Bedroom Camera",
        type: "camera",
        roomId: bedroomId,
        status: "online",
        isOn: true,
        brightness: null,
        color: null,
        temperature: null,
        targetTemperature: null,
        mode: "recording",
        isLocked: null,
        batteryLevel: null,
        sensorValue: null,
        sensorUnit: null,
        lastUpdated: new Date(),
      },
      {
        id: sensorId,
        name: "Kitchen Motion Sensor",
        type: "sensor",
        roomId: kitchenId,
        status: "online",
        isOn: true,
        brightness: null,
        color: null,
        temperature: null,
        targetTemperature: null,
        mode: null,
        isLocked: null,
        batteryLevel: 92,
        sensorValue: 0,
        sensorUnit: "motion",
        lastUpdated: new Date(),
      },
    ];

    devices.forEach(device => this.devices.set(device.id, device));

    const rule: AutomationRule = {
      id: randomUUID(),
      name: "Turn on lights when motion detected",
      isActive: true,
      triggerDeviceId: sensorId,
      triggerCondition: "motion_detected",
      triggerValue: "1",
      actionDeviceId: light1Id,
      actionType: "turn_on",
      actionValue: { brightness: 100 },
      lastTriggered: null,
      createdAt: new Date(),
    };

    this.automationRules.set(rule.id, rule);

    const events: EventLog[] = [
      {
        id: randomUUID(),
        eventType: "device_state_change",
        deviceId: light1Id,
        roomId: livingRoomId,
        description: "Main Ceiling Light turned on",
        metadata: { previousState: false, newState: true },
        timestamp: new Date(Date.now() - 1000 * 60 * 15),
      },
      {
        id: randomUUID(),
        eventType: "automation_triggered",
        deviceId: sensorId,
        roomId: kitchenId,
        description: "Motion detected automation triggered",
        metadata: { ruleId: rule.id },
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
      },
      {
        id: randomUUID(),
        eventType: "temperature_change",
        deviceId: thermostatId,
        roomId: livingRoomId,
        description: "Thermostat target temperature adjusted to 70°F",
        metadata: { previousTemp: 68, newTemp: 70 },
        timestamp: new Date(Date.now() - 1000 * 60 * 60),
      },
    ];

    events.forEach(event => this.eventLogs.set(event.id, event));
  }

  // Devices
  async getDevices(): Promise<Device[]> {
    return Array.from(this.devices.values()).sort(
      (a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime()
    );
  }

  async getDevice(id: string): Promise<Device | undefined> {
    return this.devices.get(id);
  }

  async getDevicesByRoom(roomId: string): Promise<Device[]> {
    return Array.from(this.devices.values()).filter(d => d.roomId === roomId);
  }

  async getDevicesByType(type: string): Promise<Device[]> {
    return Array.from(this.devices.values()).filter(d => d.type === type);
  }

  async createDevice(insertDevice: InsertDevice): Promise<Device> {
    const id = randomUUID();
    const device: Device = {
      ...insertDevice,
      id,
      lastUpdated: new Date(),
    };
    this.devices.set(id, device);

    await this.createEventLog({
      eventType: "device_added",
      deviceId: id,
      roomId: device.roomId,
      description: `${device.name} added to ${(await this.getRoom(device.roomId))?.name || 'room'}`,
      metadata: { deviceType: device.type },
    });

    return device;
  }

  async updateDevice(id: string, updates: Partial<Device>): Promise<Device | undefined> {
    const device = this.devices.get(id);
    if (!device) return undefined;

    const updated: Device = {
      ...device,
      ...updates,
      id,
      lastUpdated: new Date(),
    };
    this.devices.set(id, updated);

    if (updates.isOn !== undefined && updates.isOn !== device.isOn) {
      await this.createEventLog({
        eventType: "device_state_change",
        deviceId: id,
        roomId: device.roomId,
        description: `${device.name} turned ${updates.isOn ? 'on' : 'off'}`,
        metadata: { previousState: device.isOn, newState: updates.isOn },
      });
    }

    return updated;
  }

  async deleteDevice(id: string): Promise<boolean> {
    const device = this.devices.get(id);
    if (!device) return false;

    this.devices.delete(id);

    await this.createEventLog({
      eventType: "device_removed",
      deviceId: id,
      roomId: device.roomId,
      description: `${device.name} removed from system`,
      metadata: { deviceType: device.type },
    });

    return true;
  }

  // Rooms
  async getRooms(): Promise<Room[]> {
    return Array.from(this.rooms.values());
  }

  async getRoom(id: string): Promise<Room | undefined> {
    return this.rooms.get(id);
  }

  async createRoom(insertRoom: InsertRoom): Promise<Room> {
    const id = randomUUID();
    const room: Room = {
      ...insertRoom,
      id,
      deviceCount: 0,
    };
    this.rooms.set(id, room);
    return room;
  }

  async updateRoom(id: string, updates: Partial<Room>): Promise<Room | undefined> {
    const room = this.rooms.get(id);
    if (!room) return undefined;

    const updated: Room = { ...room, ...updates, id };
    this.rooms.set(id, updated);
    return updated;
  }

  async deleteRoom(id: string): Promise<boolean> {
    return this.rooms.delete(id);
  }

  // Automation Rules
  async getAutomationRules(): Promise<AutomationRule[]> {
    return Array.from(this.automationRules.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async getAutomationRule(id: string): Promise<AutomationRule | undefined> {
    return this.automationRules.get(id);
  }

  async getActiveAutomationRules(): Promise<AutomationRule[]> {
    return Array.from(this.automationRules.values()).filter(r => r.isActive);
  }

  async getAutomationRulesByTrigger(deviceId: string): Promise<AutomationRule[]> {
    return Array.from(this.automationRules.values()).filter(
      r => r.triggerDeviceId === deviceId && r.isActive
    );
  }

  async createAutomationRule(insertRule: InsertAutomationRule): Promise<AutomationRule> {
    const id = randomUUID();
    const rule: AutomationRule = {
      ...insertRule,
      id,
      lastTriggered: null,
      createdAt: new Date(),
    };
    this.automationRules.set(id, rule);
    return rule;
  }

  async updateAutomationRule(id: string, updates: Partial<AutomationRule>): Promise<AutomationRule | undefined> {
    const rule = this.automationRules.get(id);
    if (!rule) return undefined;

    const updated: AutomationRule = { ...rule, ...updates, id };
    this.automationRules.set(id, updated);
    return updated;
  }

  async deleteAutomationRule(id: string): Promise<boolean> {
    return this.automationRules.delete(id);
  }

  // Event Logs
  async getEventLogs(limit: number = 100): Promise<EventLog[]> {
    return Array.from(this.eventLogs.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async getEventLog(id: string): Promise<EventLog | undefined> {
    return this.eventLogs.get(id);
  }

  async getEventLogsByDevice(deviceId: string): Promise<EventLog[]> {
    return Array.from(this.eventLogs.values())
      .filter(e => e.deviceId === deviceId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async createEventLog(insertEvent: InsertEventLog): Promise<EventLog> {
    const id = randomUUID();
    const event: EventLog = {
      ...insertEvent,
      id,
      timestamp: new Date(),
    };
    this.eventLogs.set(id, event);
    return event;
  }
}

export const storage = new MemStorage();
