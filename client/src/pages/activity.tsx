import { useQuery } from "@tanstack/react-query";
import { type EventLog, type Device } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Activity as ActivityIcon,
  Lightbulb,
  Lock,
  Thermometer,
  Camera,
  Zap,
  AlertTriangle,
  Info,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";

export default function Activity() {
  const { data: events, isLoading: eventsLoading } = useQuery<EventLog[]>({
    queryKey: ["/api/events"],
  });

  const { data: devices } = useQuery<Device[]>({
    queryKey: ["/api/devices"],
  });

  const getDeviceName = (deviceId: string | null) => {
    if (!deviceId) return null;
    return devices?.find(d => d.id === deviceId)?.name || "Unknown Device";
  };

  const getEventIcon = (eventType: string) => {
    const iconClass = "w-5 h-5";
    
    switch (eventType) {
      case "device_state_change":
        return <Lightbulb className={iconClass} />;
      case "automation_triggered":
        return <Zap className={iconClass} />;
      case "device_error":
        return <AlertTriangle className={iconClass} />;
      case "device_added":
      case "device_removed":
        return <Info className={iconClass} />;
      case "lock_status_change":
        return <Lock className={iconClass} />;
      case "temperature_change":
        return <Thermometer className={iconClass} />;
      case "camera_motion":
        return <Camera className={iconClass} />;
      default:
        return <ActivityIcon className={iconClass} />;
    }
  };

  const getEventBadgeVariant = (eventType: string) => {
    if (eventType.includes("error")) return "destructive";
    if (eventType.includes("warning")) return "secondary";
    if (eventType.includes("automation")) return "default";
    return "secondary";
  };

  if (eventsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-48" />
        <div className="space-y-4">
          {[...Array(10)].map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-activity">
          Activity Log
        </h1>
        <p className="text-muted-foreground">
          Track all events and changes in your smart home
        </p>
      </div>

      {!events || events.length === 0 ? (
        <Card className="p-12 text-center">
          <ActivityIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No activity yet</h3>
          <p className="text-muted-foreground">
            Events will appear here as you interact with your devices
          </p>
        </Card>
      ) : (
        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
          
          <div className="space-y-4">
            {events.map((event, index) => (
              <div
                key={event.id}
                className="relative pl-14"
                data-testid={`event-${event.id}`}
              >
                <div className="absolute left-3 top-3 w-6 h-6 rounded-full bg-card border-2 border-border flex items-center justify-center">
                  {getEventIcon(event.eventType)}
                </div>
                
                <Card className="p-4 hover-elevate">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          variant={getEventBadgeVariant(event.eventType)}
                          className="text-xs"
                          data-testid={`badge-event-type-${event.id}`}
                        >
                          {event.eventType.replace(/_/g, " ")}
                        </Badge>
                        {event.deviceId && (
                          <span className="text-sm text-muted-foreground">
                            {getDeviceName(event.deviceId)}
                          </span>
                        )}
                      </div>
                      
                      <p className="text-sm" data-testid={`text-description-${event.id}`}>
                        {event.description}
                      </p>
                    </div>
                    
                    <div className="text-right space-y-1">
                      <p className="text-xs text-muted-foreground" data-testid={`text-time-${event.id}`}>
                        {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(event.timestamp), "MMM d, h:mm a")}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
