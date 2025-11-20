import { useQuery, useMutation } from "@tanstack/react-query";
import { type Device, type Room, type AutomationRule } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { DeviceCard } from "@/components/device-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useWebSocket } from "@/hooks/use-websocket";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Zap,
  Home,
  AlertTriangle,
  Thermometer,
} from "lucide-react";

export default function Dashboard() {
  const { isConnected } = useWebSocket();
  const { toast } = useToast();

  const { data: devices, isLoading: devicesLoading } = useQuery<Device[]>({
    queryKey: ["/api/devices"],
  });

  const { data: rooms, isLoading: roomsLoading } = useQuery<Room[]>({
    queryKey: ["/api/rooms"],
  });

  const { data: automations, isLoading: automationsLoading } = useQuery<AutomationRule[]>({
    queryKey: ["/api/automations"],
  });

  const updateDeviceMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Device> }) => {
      return await apiRequest("PUT", `/api/devices/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/devices"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update device",
        variant: "destructive",
      });
    },
  });

  const handleToggle = (deviceId: string, isOn: boolean) => {
    updateDeviceMutation.mutate({ id: deviceId, updates: { isOn } });
  };

  const handleBrightnessChange = (deviceId: string, brightness: number) => {
    updateDeviceMutation.mutate({ id: deviceId, updates: { brightness } });
  };

  const handleTemperatureChange = (deviceId: string, targetTemperature: number) => {
    updateDeviceMutation.mutate({ id: deviceId, updates: { targetTemperature } });
  };

  const handleLockToggle = (deviceId: string, isLocked: boolean) => {
    updateDeviceMutation.mutate({ id: deviceId, updates: { isLocked } });
  };

  const activeDevices = devices?.filter(d => d.isOn).length || 0;
  const activeAutomations = automations?.filter(a => a.isActive).length || 0;
  const alerts = devices?.filter(d => d.status === "warning" || d.status === "error").length || 0;
  const avgTemp = devices?.filter(d => d.type === "thermostat").reduce((sum, d) => sum + (d.temperature || 0), 0) / 
    (devices?.filter(d => d.type === "thermostat").length || 1) || 0;

  const statusCards = [
    {
      title: "Active Devices",
      value: `${activeDevices}/${devices?.length || 0}`,
      icon: Home,
      color: "text-chart-1",
    },
    {
      title: "Average Temp",
      value: `${Math.round(avgTemp)}°F`,
      icon: Thermometer,
      color: "text-chart-2",
    },
    {
      title: "Alerts",
      value: alerts.toString(),
      icon: AlertTriangle,
      color: alerts > 0 ? "text-destructive" : "text-chart-3",
    },
    {
      title: "Automations",
      value: activeAutomations.toString(),
      icon: Zap,
      color: "text-chart-4",
    },
  ];

  if (devicesLoading || roomsLoading || automationsLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Monitor and control your smart home</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-dashboard">
            Dashboard
          </h1>
          <p className="text-muted-foreground">Monitor and control your smart home</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-muted-foreground">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statusCards.map((card) => (
          <Card key={card.title} className="p-4 hover-elevate" data-testid={`card-stat-${card.title.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{card.title}</p>
                <p className="text-2xl font-bold" data-testid={`text-stat-${card.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {card.value}
                </p>
              </div>
              <card.icon className={`w-10 h-10 ${card.color}`} />
            </div>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Devices</h2>
        {!devices || devices.length === 0 ? (
          <Card className="p-12 text-center">
            <Home className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No devices found</h3>
            <p className="text-muted-foreground">
              Add your first smart device to get started
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {devices.slice(0, 6).map((device) => (
              <DeviceCard 
                key={device.id} 
                device={device}
                onToggle={handleToggle}
                onBrightnessChange={handleBrightnessChange}
                onTemperatureChange={handleTemperatureChange}
                onLockToggle={handleLockToggle}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
