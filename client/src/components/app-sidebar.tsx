import { Link, useLocation } from "wouter";
import {
  Home,
  Lightbulb,
  DoorOpen,
  Camera,
  Thermometer,
  Gauge,
  Zap,
  Activity,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";

const navigationItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "All Devices",
    url: "/devices",
    icon: Gauge,
  },
  {
    title: "Rooms",
    url: "/rooms",
    icon: DoorOpen,
  },
  {
    title: "Automations",
    url: "/automations",
    icon: Zap,
  },
  {
    title: "Activity Log",
    url: "/activity",
    icon: Activity,
  },
];

const deviceCategories = [
  {
    title: "Lights",
    icon: Lightbulb,
  },
  {
    title: "Climate",
    icon: Thermometer,
  },
  {
    title: "Security",
    icon: Camera,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar data-testid="sidebar-main">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Home className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">SmartHome</h2>
            <p className="text-xs text-muted-foreground">Control Center</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Device Categories</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {deviceCategories.map((category) => (
                <SidebarMenuItem key={category.title}>
                  <SidebarMenuButton data-testid={`category-${category.title.toLowerCase()}`}>
                    <category.icon className="w-4 h-4" />
                    <span>{category.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
