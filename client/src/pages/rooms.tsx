import { useQuery, useMutation } from "@tanstack/react-query";
import { type Room, type Device } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DeviceCard } from "@/components/device-card";
import { Plus, Home as HomeIcon, DoorOpen } from "lucide-react";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Rooms() {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const { toast } = useToast();
  
  const { data: rooms, isLoading: roomsLoading } = useQuery<Room[]>({
    queryKey: ["/api/rooms"],
  });

  const { data: devices, isLoading: devicesLoading } = useQuery<Device[]>({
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

  const selectedRoom = rooms?.find(r => r.id === selectedRoomId);
  const roomDevices = devices?.filter(d => d.roomId === selectedRoomId) || [];

  if (roomsLoading || devicesLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-rooms">
            Rooms
          </h1>
          <p className="text-muted-foreground">
            Organize devices by location
          </p>
        </div>
        <Button data-testid="button-add-room">
          <Plus className="w-4 h-4 mr-2" />
          Add Room
        </Button>
      </div>

      {!rooms || rooms.length === 0 ? (
        <Card className="p-12 text-center">
          <DoorOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No rooms found</h3>
          <p className="text-muted-foreground mb-4">
            Create rooms to organize your devices by location
          </p>
          <Button data-testid="button-add-room-empty">
            <Plus className="w-4 h-4 mr-2" />
            Add Room
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <Card
              key={room.id}
              className="p-6 hover-elevate cursor-pointer"
              onClick={() => setSelectedRoomId(room.id === selectedRoomId ? null : room.id)}
              data-testid={`card-room-${room.id}`}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <HomeIcon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold" data-testid={`text-room-name-${room.id}`}>
                    {room.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {devices?.filter(d => d.roomId === room.id).length || 0} devices
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {selectedRoom && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">
              {selectedRoom.name} Devices
            </h2>
            <Button
              variant="outline"
              onClick={() => setSelectedRoomId(null)}
              data-testid="button-close-room-view"
            >
              Close
            </Button>
          </div>
          {roomDevices.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No devices in this room yet</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {roomDevices.map((device) => (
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
      )}
    </div>
  );
}
