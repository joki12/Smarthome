import { type Device } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Lightbulb,
  Thermometer,
  Lock,
  Unlock,
  Camera,
  Activity,
  AlertTriangle,
  WifiOff,
  Wifi,
  Battery,
  BatteryLow,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface DeviceCardProps {
  device: Device;
  onToggle?: (deviceId: string, isOn: boolean) => void;
  onBrightnessChange?: (deviceId: string, brightness: number) => void;
  onTemperatureChange?: (deviceId: string, temperature: number) => void;
  onLockToggle?: (deviceId: string, isLocked: boolean) => void;
}

const getDeviceIcon = (type: string, isOn: boolean) => {
  const iconClass = `w-10 h-10 ${isOn ? "text-primary" : "text-muted-foreground"}`;
  
  switch (type) {
    case "light":
      return <Lightbulb className={iconClass} />;
    case "thermostat":
      return <Thermometer className={iconClass} />;
    case "lock":
      return isOn ? <Lock className={iconClass} /> : <Unlock className={iconClass} />;
    case "camera":
      return <Camera className={iconClass} />;
    case "sensor":
      return <Activity className={iconClass} />;
    default:
      return <Activity className={iconClass} />;
  }
};

const getStatusBadge = (status: string, batteryLevel?: number | null) => {
  const statusConfig: Record<string, { variant: any; label: string; icon?: React.ReactNode }> = {
    online: { variant: "default", label: "Online", icon: <Wifi className="w-3 h-3" /> },
    offline: { variant: "secondary", label: "Offline", icon: <WifiOff className="w-3 h-3" /> },
    warning: { variant: "secondary", label: "Warning", icon: <AlertTriangle className="w-3 h-3" /> },
    error: { variant: "destructive", label: "Error", icon: <AlertTriangle className="w-3 h-3" /> },
  };

  const config = statusConfig[status] || statusConfig.online;
  
  if (batteryLevel !== null && batteryLevel !== undefined && batteryLevel < 20) {
    return (
      <Badge variant="destructive" className="gap-1" data-testid={`badge-status-low-battery`}>
        <BatteryLow className="w-3 h-3" />
        Low Battery
      </Badge>
    );
  }

  return (
    <Badge variant={config.variant} className="gap-1" data-testid={`badge-status-${status}`}>
      {config.icon}
      {config.label}
    </Badge>
  );
};

export function DeviceCard({ device, onToggle, onBrightnessChange, onTemperatureChange, onLockToggle }: DeviceCardProps) {
  return (
    <Card className="p-5 hover-elevate" data-testid={`card-device-${device.id}`}>
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {getDeviceIcon(device.type, device.isOn)}
            <div>
              <h3 className="font-semibold text-lg" data-testid={`text-device-name-${device.id}`}>
                {device.name}
              </h3>
              <p className="text-xs text-muted-foreground capitalize">{device.type}</p>
            </div>
          </div>
          {getStatusBadge(device.status, device.batteryLevel)}
        </div>

        {device.type === "light" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Power</span>
              <Switch
                checked={device.isOn}
                onCheckedChange={(checked) => onToggle?.(device.id, checked)}
                data-testid={`switch-power-${device.id}`}
              />
            </div>
            {device.brightness !== null && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Brightness</span>
                  <span className="text-sm text-muted-foreground">{device.brightness}%</span>
                </div>
                <Slider
                  value={[device.brightness || 0]}
                  onValueChange={(value) => onBrightnessChange?.(device.id, value[0])}
                  max={100}
                  step={1}
                  disabled={!device.isOn}
                  data-testid={`slider-brightness-${device.id}`}
                />
              </div>
            )}
          </div>
        )}

        {device.type === "thermostat" && (
          <div className="space-y-3">
            <div className="text-center py-2">
              <div className="text-3xl font-bold" data-testid={`text-temperature-${device.id}`}>
                {device.temperature}°F
              </div>
              <div className="text-sm text-muted-foreground">Current Temperature</div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Target</span>
                <span className="text-sm text-muted-foreground">{device.targetTemperature}°F</span>
              </div>
              <Slider
                value={[device.targetTemperature || 70]}
                onValueChange={(value) => onTemperatureChange?.(device.id, value[0])}
                min={60}
                max={85}
                step={1}
                data-testid={`slider-temperature-${device.id}`}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Mode</span>
              <Badge variant="secondary" data-testid={`badge-mode-${device.id}`}>
                {device.mode || "Auto"}
              </Badge>
            </div>
          </div>
        )}

        {device.type === "lock" && (
          <div className="space-y-3">
            <Button
              className="w-full"
              variant={device.isLocked ? "default" : "destructive"}
              onClick={() => onLockToggle?.(device.id, !device.isLocked)}
              data-testid={`button-lock-toggle-${device.id}`}
            >
              {device.isLocked ? (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Locked
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4 mr-2" />
                  Unlocked
                </>
              )}
            </Button>
            {device.batteryLevel !== null && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Battery className="w-4 h-4" />
                  Battery
                </span>
                <span className="font-medium">{device.batteryLevel}%</span>
              </div>
            )}
          </div>
        )}

        {device.type === "camera" && (
          <div className="space-y-3">
            <div className="aspect-video bg-muted rounded-md flex items-center justify-center">
              <Camera className="w-12 h-12 text-muted-foreground" />
            </div>
            <Button className="w-full" variant="outline" data-testid={`button-view-feed-${device.id}`}>
              View Live Feed
            </Button>
          </div>
        )}

        {device.type === "sensor" && (
          <div className="space-y-3">
            <div className="text-center py-2">
              <div className="text-3xl font-bold" data-testid={`text-sensor-value-${device.id}`}>
                {device.sensorValue}
                <span className="text-lg ml-1">{device.sensorUnit || ""}</span>
              </div>
              <div className="text-sm text-muted-foreground">Current Reading</div>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-card-border">
          <p className="text-xs text-muted-foreground" data-testid={`text-last-updated-${device.id}`}>
            Updated {formatDistanceToNow(new Date(device.lastUpdated), { addSuffix: true })}
          </p>
        </div>
      </div>
    </Card>
  );
}
