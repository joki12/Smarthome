import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertDeviceSchema, insertRoomSchema, insertAutomationRuleSchema, insertEventLogSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store active WebSocket connections
  const clients = new Set<WebSocket>();

  wss.on('connection', (ws) => {
    console.log('[WebSocket] Client connected');
    clients.add(ws);

    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        console.log('[WebSocket] Received:', data);

        if (data.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
        }
      } catch (error) {
        console.error('[WebSocket] Error processing message:', error);
      }
    });

    ws.on('close', () => {
      console.log('[WebSocket] Client disconnected');
      clients.delete(ws);
    });

    ws.send(JSON.stringify({ type: 'connected', message: 'Connected to SmartHome server' }));
  });

  // Broadcast function for real-time updates
  function broadcast(message: any) {
    const data = JSON.stringify(message);
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  }

  // Automation engine - check and execute rules
  async function checkAutomations(deviceId: string, device: any) {
    const rules = await storage.getAutomationRulesByTrigger(deviceId);
    
    for (const rule of rules) {
      let shouldTrigger = false;

      // Check trigger conditions
      switch (rule.triggerCondition) {
        case 'motion_detected':
          shouldTrigger = device.sensorValue === 1 || device.sensorValue > 0;
          break;
        case 'turned_on':
          shouldTrigger = device.isOn === true;
          break;
        case 'turned_off':
          shouldTrigger = device.isOn === false;
          break;
        case 'temperature_above':
          shouldTrigger = device.temperature > parseInt(rule.triggerValue || '0');
          break;
        case 'temperature_below':
          shouldTrigger = device.temperature < parseInt(rule.triggerValue || '0');
          break;
        default:
          break;
      }

      if (shouldTrigger) {
        console.log(`[Automation] Rule "${rule.name}" triggered`);
        
        // Update rule last triggered time
        await storage.updateAutomationRule(rule.id, {
          lastTriggered: new Date(),
        });

        // Execute action
        const actionDevice = await storage.getDevice(rule.actionDeviceId);
        if (actionDevice) {
          const actionUpdates: any = {};
          
          switch (rule.actionType) {
            case 'turn_on':
              actionUpdates.isOn = true;
              if (rule.actionValue && typeof rule.actionValue === 'object' && 'brightness' in rule.actionValue) {
                actionUpdates.brightness = rule.actionValue.brightness;
              }
              break;
            case 'turn_off':
              actionUpdates.isOn = false;
              break;
            case 'set_temperature':
              if (rule.actionValue && typeof rule.actionValue === 'object' && 'temperature' in rule.actionValue) {
                actionUpdates.targetTemperature = rule.actionValue.temperature;
              }
              break;
            case 'lock':
              actionUpdates.isLocked = true;
              break;
            case 'unlock':
              actionUpdates.isLocked = false;
              break;
          }

          await storage.updateDevice(rule.actionDeviceId, actionUpdates);
          
          // Log automation event
          await storage.createEventLog({
            eventType: 'automation_triggered',
            deviceId: deviceId,
            roomId: device.roomId,
            description: `Automation "${rule.name}" executed: ${rule.actionType} on ${actionDevice.name}`,
            metadata: { ruleId: rule.id, action: rule.actionType },
          });

          // Broadcast device update
          const updatedDevice = await storage.getDevice(rule.actionDeviceId);
          broadcast({
            type: 'device_updated',
            device: updatedDevice,
          });
        }
      }
    }
  }

  // ==================== DEVICE ROUTES ====================
  
  app.get("/api/devices", async (req, res) => {
    try {
      const devices = await storage.getDevices();
      res.json(devices);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/devices/:id", async (req, res) => {
    try {
      const device = await storage.getDevice(req.params.id);
      if (!device) {
        return res.status(404).json({ error: "Device not found" });
      }
      res.json(device);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/devices", async (req, res) => {
    try {
      const result = insertDeviceSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: fromZodError(result.error).message });
      }

      const device = await storage.createDevice(result.data);
      
      broadcast({
        type: 'device_added',
        device,
      });

      res.status(201).json(device);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/devices/:id", async (req, res) => {
    try {
      const device = await storage.updateDevice(req.params.id, req.body);
      if (!device) {
        return res.status(404).json({ error: "Device not found" });
      }

      // Check automation rules
      await checkAutomations(req.params.id, device);

      broadcast({
        type: 'device_updated',
        device,
      });

      res.json(device);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/devices/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDevice(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Device not found" });
      }

      broadcast({
        type: 'device_deleted',
        deviceId: req.params.id,
      });

      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== ROOM ROUTES ====================

  app.get("/api/rooms", async (req, res) => {
    try {
      const rooms = await storage.getRooms();
      res.json(rooms);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/rooms/:id", async (req, res) => {
    try {
      const room = await storage.getRoom(req.params.id);
      if (!room) {
        return res.status(404).json({ error: "Room not found" });
      }
      res.json(room);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/rooms", async (req, res) => {
    try {
      const result = insertRoomSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: fromZodError(result.error).message });
      }

      const room = await storage.createRoom(result.data);
      
      broadcast({
        type: 'room_added',
        room,
      });

      res.status(201).json(room);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/rooms/:id", async (req, res) => {
    try {
      const room = await storage.updateRoom(req.params.id, req.body);
      if (!room) {
        return res.status(404).json({ error: "Room not found" });
      }

      broadcast({
        type: 'room_updated',
        room,
      });

      res.json(room);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/rooms/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteRoom(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Room not found" });
      }

      broadcast({
        type: 'room_deleted',
        roomId: req.params.id,
      });

      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== AUTOMATION ROUTES ====================

  app.get("/api/automations", async (req, res) => {
    try {
      const automations = await storage.getAutomationRules();
      res.json(automations);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/automations/:id", async (req, res) => {
    try {
      const automation = await storage.getAutomationRule(req.params.id);
      if (!automation) {
        return res.status(404).json({ error: "Automation rule not found" });
      }
      res.json(automation);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/automations", async (req, res) => {
    try {
      const result = insertAutomationRuleSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: fromZodError(result.error).message });
      }

      const automation = await storage.createAutomationRule(result.data);
      
      broadcast({
        type: 'automation_added',
        automation,
      });

      res.status(201).json(automation);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/automations/:id", async (req, res) => {
    try {
      const automation = await storage.updateAutomationRule(req.params.id, req.body);
      if (!automation) {
        return res.status(404).json({ error: "Automation rule not found" });
      }

      broadcast({
        type: 'automation_updated',
        automation,
      });

      res.json(automation);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/automations/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteAutomationRule(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Automation rule not found" });
      }

      broadcast({
        type: 'automation_deleted',
        automationId: req.params.id,
      });

      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== EVENT LOG ROUTES ====================

  app.get("/api/events", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const events = await storage.getEventLogs(limit);
      res.json(events);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEventLog(req.params.id);
      if (!event) {
        return res.status(404).json({ error: "Event log not found" });
      }
      res.json(event);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const result = insertEventLogSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: fromZodError(result.error).message });
      }

      const event = await storage.createEventLog(result.data);
      
      broadcast({
        type: 'event_logged',
        event,
      });

      res.status(201).json(event);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
