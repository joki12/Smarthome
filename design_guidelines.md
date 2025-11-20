# Smart Home Control System - Design Guidelines

## Design Approach

**Selected Approach**: Design System - Material Design 3 inspired dashboard interface
**Rationale**: Smart home control systems require clear visual feedback, intuitive controls, and real-time status updates. Material Design principles excel at interactive states, elevation hierarchy, and data-dense interfaces while maintaining usability.

**Key Design Principles**:
1. **Clarity First**: Device status must be immediately recognizable
2. **Quick Action**: Critical controls accessible within 1-2 taps
3. **Real-time Feedback**: Visual confirmation for all state changes
4. **Organized Hierarchy**: Group devices by room/type for easy navigation

---

## Typography

**Font Stack**: Inter (Google Fonts)
- **Headers (H1)**: 2.5rem (40px), font-weight: 700, letter-spacing: -0.02em
- **Section Headers (H2)**: 1.75rem (28px), font-weight: 600
- **Device Card Titles (H3)**: 1.125rem (18px), font-weight: 600
- **Body Text**: 0.875rem (14px), font-weight: 400, line-height: 1.5
- **Labels/Metadata**: 0.75rem (12px), font-weight: 500, text-transform: uppercase, letter-spacing: 0.05em
- **Status Indicators**: 0.875rem (14px), font-weight: 500

---

## Layout System

**Spacing Primitives**: Use Tailwind units: 2, 4, 6, 8, 12, 16, 24
- Component padding: p-4 to p-6
- Card spacing: gap-4 to gap-6
- Section margins: mb-8 to mb-12
- Container padding: px-4 md:px-8 lg:px-12

**Grid Structure**:
- Dashboard: 12-column responsive grid
- Device cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
- Control panels: 2-column split for detailed views (8-column main, 4-column sidebar)
- Max container width: max-w-7xl mx-auto

---

## Component Library

### Navigation
**Top Bar** (fixed, h-16):
- Logo/Home link (left)
- Quick status indicators (center): Total devices active, Automations running, Alerts count
- User profile + Settings icon (right)

**Sidebar Navigation** (w-64 on desktop, collapsible drawer on mobile):
- Dashboard overview link
- Room-based navigation (Living Room, Bedroom, Kitchen, etc.)
- Device type filters (Lights, Climate, Security, Sensors)
- Automations section
- Activity log link

### Dashboard Overview
**Status Summary Cards** (top row, 4 columns):
- Card structure: Icon + Metric + Label
- Height: h-24, rounded-lg, p-4
- Elevation: shadow-sm with hover:shadow-md
- Examples: "8 Devices Active", "72°F Current Temp", "2 Alerts", "5 Automations"

### Device Cards
**Card Anatomy** (rounded-lg, p-5, shadow-md):
- **Header**: Device icon (left, w-10 h-10) + Device name (font-weight: 600) + Status badge (right, pill-shaped)
- **Body**: Current state/reading (large text, 1.5rem) + Unit label (small, muted)
- **Controls**: 
  - Toggle switches for on/off devices (h-6 w-11 rounded-full)
  - Sliders for dimmable/adjustable (w-full, h-2 rounded-full track)
  - Quick action buttons (icon-only, rounded-md, p-2)
- **Footer**: Last updated timestamp (text-xs, muted)

**Device Type Variations**:
- **Lights**: Toggle + Brightness slider + Color picker (if applicable)
- **Thermostat**: Temperature display (large) + Target temp slider + Mode selector (Heat/Cool/Auto)
- **Door Locks**: Lock status + Lock/Unlock button (prominent, rounded-lg, p-3)
- **Cameras**: Thumbnail preview + View live feed button + Motion detection indicator
- **Sensors**: Reading value + Graph icon for history + Threshold indicator

### Room Views
**Room Header**:
- Room name (text-2xl, font-bold) + Device count + "Control All" toggle
- Quick stats: Active devices, Current temperature, Any alerts

**Device Grid**: Same card structure, filtered to room devices

### Automation Rules
**Rule Card Structure** (border-l-4 accent, rounded-lg, p-4):
- **Header**: Rule name + Active/Inactive toggle + Edit icon
- **Trigger Section**: "When" label + Trigger condition (e.g., "Motion detected in Living Room")
- **Action Section**: "Then" label + Actions list (e.g., "Turn on Living Room Lights at 70%")
- **Schedule**: Time/day restrictions if applicable
- **Last triggered**: Timestamp with small clock icon

### Real-time Status Indicators
**Visual States**:
- **Active/On**: Filled icons, elevated cards (shadow-lg)
- **Inactive/Off**: Outlined icons, flat cards (shadow-sm)
- **Warning**: Pulsing subtle animation on status badge
- **Error**: Icon + Badge in error state
- **Loading**: Spinner overlay on card

**Status Badges** (rounded-full, px-3, py-1, text-xs, font-medium):
- Position: top-right of cards
- States: Online, Offline, Warning, Error, Low Battery

### Activity Log
**Timeline Structure**:
- Vertical line connector (left border)
- Event cards: Timestamp + Icon + Event description + Device/Room name
- Filterable by: Device, Room, Event type, Time range

### Modals/Overlays
**Device Detail View** (slide-in panel from right, w-96 on desktop):
- Full device information
- Extended controls
- History graph (last 24h/7d/30d)
- Settings and configuration

**Automation Builder** (centered modal, max-w-2xl):
- Step-by-step wizard layout
- Trigger selection dropdown/cards
- Condition builder (if/then logic)
- Action selector with device list
- Preview section showing rule summary

### Forms & Inputs
**Text Inputs**: h-10, rounded-md, px-3, border with focus ring
**Toggles**: Modern switch design (w-11 h-6, rounded-full)
**Sliders**: Custom styled with visible track, thumb, and value label
**Dropdowns**: Rounded-md, shadow-sm, with chevron icon
**Buttons**:
- Primary actions: px-6 py-2.5, rounded-lg, font-medium
- Secondary: outlined variant
- Icon buttons: p-2, rounded-md

---

## Responsive Behavior

**Desktop (lg+)**: Sidebar visible, 3-4 column device grid, side panels for details
**Tablet (md)**: Collapsible sidebar, 2 column device grid, modals for details
**Mobile (base)**: Bottom navigation, single column, full-screen detail views, swipe gestures for quick actions

---

## Animation Guidelines

**Use Sparingly**:
- Card hover elevation: transition-shadow duration-200
- Toggle switches: transition-all duration-300
- Status badge pulse (warnings only): animate-pulse
- Slider value changes: smooth transition
- **No page transition animations or scroll effects**

---

## Images

**Hero Section**: Not applicable - this is a functional dashboard, not a marketing page

**Device Icons**: Use Heroicons or Material Icons for device types (lightbulb, thermostat, lock, camera, sensor, etc.) - consistent icon set throughout

**Camera Thumbnails**: Placeholder images in camera device cards (aspect-ratio-16/9, rounded-md, w-full)