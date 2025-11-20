# SmartHome Control - Distributed System Project

## Project Overview

A comprehensive distributed smart home control system demonstrating microservices architecture, real-time WebSocket communication (simulating RPC/RMI), and modern web interface. Built for academic distributed systems course requirements.

**Purpose**: Demonstrate distributed computing concepts including:
- Microservices architecture with multiple service nodes
- Real-time WebSocket communication simulating RPC-style remote method calls
- RESTful API layer for inter-service communication
- Event-driven architecture with distributed logging
- Web-based user interface for system interaction

**Current State**: Phase 1 (Schema & Frontend) complete. Building comprehensive frontend with all device controls, room management, automation rules, and activity logging.

## Recent Changes

**November 2025** - Initial Project Setup
- Defined comprehensive data schema for devices, rooms, automation rules, and event logs
- Built complete frontend component library with Material Design 3 inspired interface
- Implemented dashboard with real-time status cards
- Created device control cards for lights, thermostats, locks, cameras, and sensors
- Added room management and device organization views
- Built automation rules interface with trigger/action configuration
- Implemented activity log timeline with event tracking
- Configured design system with Inter font and professional color palette
- Added dark mode support with ThemeProvider
- Set up sidebar navigation with SidebarProvider

## Project Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state
- **UI Components**: Shadcn UI with Tailwind CSS
- **Real-time Updates**: WebSocket client (to be integrated in Phase 3)
- **Design System**: Material Design 3 inspired, documented in design_guidelines.md

### Backend Architecture (To be implemented in Phase 2)
- **Runtime**: Node.js with Express
- **Services**: 
  - Device Manager Service (device CRUD operations)
  - Automation Engine Service (rule execution)
  - Monitoring Service (event logging)
- **Communication**: 
  - RESTful APIs for service-to-service calls
  - WebSocket server for real-time client updates
- **Storage**: In-memory storage (MemStorage) for rapid development

### Data Model

**Devices**: Smart home devices with type-specific properties
- Types: light, thermostat, lock, camera, sensor
- Properties: status, power state, brightness, temperature, lock state, sensor readings
- Real-time status updates via WebSocket

**Rooms**: Location-based device grouping
- Multi-room support with device count tracking
- Visual organization by room icon

**Automation Rules**: Event-driven automation logic
- Trigger conditions (device state changes)
- Actions (control other devices)
- Active/inactive state management
- Last triggered timestamp tracking

**Event Logs**: Distributed communication and activity tracking
- All device state changes
- Automation rule executions
- System errors and warnings
- Timestamped event timeline

## User Preferences

### Design Guidelines
- Follow design_guidelines.md for all UI implementations
- Material Design 3 inspired dashboard interface
- Clear visual feedback for device status
- Real-time status updates with smooth animations
- Organized hierarchy with room/type grouping
- Beautiful empty states, loading states, and error states

### Color Scheme
- Primary: Blue (#2563EB / HSL 217 91% 45%)
- Semantic status colors: Online (green), Warning (amber), Error (red)
- Dark mode support with automatic theme switching
- High contrast ratios for accessibility

### Typography
- Font: Inter
- Clear hierarchy with different font weights and sizes
- Readable body text at 14px
- Large readable metrics for device status

## Features

### MVP Features (In Progress)
- ✅ Dashboard with system overview and status cards
- ✅ Device management with type-specific controls
- ✅ Room-based organization
- ✅ Automation rules interface
- ✅ Activity log with timeline view
- ⏳ Real-time WebSocket communication (Phase 3)
- ⏳ Backend API implementation (Phase 2)
- ⏳ Automation engine execution (Phase 2)
- ⏳ Event logging system (Phase 2)

### Device Types
1. **Lights**: On/off toggle, brightness slider, color control
2. **Thermostats**: Current/target temperature, mode selection
3. **Locks**: Lock/unlock with battery level indicator
4. **Cameras**: Live feed preview, motion detection
5. **Sensors**: Real-time readings with units

### Pages
- `/` - Dashboard with status overview
- `/devices` - All devices with filtering
- `/rooms` - Room management and device grouping
- `/automations` - Automation rules builder
- `/activity` - Event log timeline

## Technical Details

### WebSocket Communication (Phase 3)
Will implement real-time bidirectional communication:
- Client connects to `ws://localhost:5000/ws`
- Real-time device status updates
- Automation rule triggers
- Event notifications

### API Endpoints (Phase 2)
```
GET    /api/devices          - List all devices
POST   /api/devices          - Create device
PUT    /api/devices/:id      - Update device
DELETE /api/devices/:id      - Remove device

GET    /api/rooms            - List all rooms
POST   /api/rooms            - Create room

GET    /api/automations      - List automation rules
POST   /api/automations      - Create rule
PUT    /api/automations/:id  - Update rule
DELETE /api/automations/:id  - Remove rule

GET    /api/events           - List event logs
POST   /api/events           - Create event log
```

### Distributed System Concepts Demonstrated
1. **Microservices**: Separate services for devices, automation, monitoring
2. **Remote Communication**: WebSocket simulating RPC/RMI calls
3. **Service Discovery**: RESTful APIs for inter-service communication
4. **Event-Driven**: Automation triggers based on device events
5. **Logging**: Distributed event tracking across all services
6. **Fault Tolerance**: Error handling for network issues and service failures

## Development Workflow

### Running the Application
```bash
npm run dev
```
Starts Express server (backend) and Vite dev server (frontend) on port 5000.

### Phase Implementation
- **Phase 1** (Complete): Schema definition and all frontend components
- **Phase 2** (Next): Backend services, APIs, WebSocket server, storage
- **Phase 3** (Final): Integration, real-time updates, testing, polish

## Academic Project Requirements

This project fulfills distributed systems course requirements:

### Architecture Requirements ✓
- Multiple distributed service nodes (Device Manager, Automation Engine, Monitoring)
- Client-server architecture with web interface
- Distributed communication between services

### Communication Requirements ✓
- WebSocket-based real-time communication (simulates RMI/RPC)
- RESTful APIs for service-to-service calls
- Event-driven message passing

### Documentation Requirements (For Report)
- UML diagrams: Use case, class, sequence, deployment
- Architecture description: service topology, communication patterns
- Technology choices: Node.js, WebSocket, REST, React
- Implementation details: code structure, distributed components
- Error handling: network failures, service errors, validation

### Deliverables
- Source code on GitHub
- Report (Word + PDF) with UML diagrams
- PowerPoint presentation
- Live demonstration of distributed system functionality

## Next Steps

1. **Phase 2 - Backend Implementation**
   - Set up storage interface for devices, rooms, automations, events
   - Implement all API endpoints with validation
   - Create WebSocket server for real-time updates
   - Build automation engine logic
   - Add event logging system

2. **Phase 3 - Integration & Testing**
   - Connect frontend to backend APIs
   - Implement WebSocket real-time updates
   - Add loading states and error handling
   - Test all user journeys
   - Final polish and UX improvements

3. **Documentation for Academic Submission**
   - Create UML diagrams (use case, class, sequence, deployment)
   - Write architecture documentation
   - Document distributed communication patterns
   - Prepare presentation materials
