import { useQuery, useMutation } from "@tanstack/react-query";
import { type Device } from "@shared/schema";
import { DeviceCard } from "@/components/device-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Home } from "lucide-react";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Devices() {
  const [filter, setFilter] = useState<string | null>(null);
  const { toast } = useToast();
  
  const { data: devices, isLoading } = useQuery<Device[]>({
    queryKey: ["/api/devices"],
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

  const filteredDevices = filter 
    ? devices?.filter(d => d.type === filter)
    : devices;

  const deviceTypes = [...new Set(devices?.map(d => d.type) || [])];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-48" />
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
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-devices">
            All Devices
          </h1>
          <p className="text-muted-foreground">
            Manage all your smart home devices
          </p>
        </div>
        <Button data-testid="button-add-device">
          <Plus className="w-4 h-4 mr-2" />
          Add Device
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Button
          variant={filter === null ? "default" : "outline"}
          onClick={() => setFilter(null)}
          data-testid="filter-all"
        >
          All
        </Button>
        {deviceTypes.map((type) => (
          <Button
            key={type}
            variant={filter === type ? "default" : "outline"}
            onClick={() => setFilter(type)}
            className="capitalize"
            data-testid={`filter-${type}`}
          >
            {type}s
          </Button>
        ))}
      </div>

      {!filteredDevices || filteredDevices.length === 0 ? (
        <Card className="p-12 text-center">
          <Home className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No devices found</h3>
          <p className="text-muted-foreground mb-4">
            {filter ? `No ${filter}s found in your home` : "Add your first smart device to get started"}
          </p>
          <Button data-testid="button-add-device-empty">
            <Plus className="w-4 h-4 mr-2" />
            Add Device
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDevices.map((device) => (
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
  );
}
