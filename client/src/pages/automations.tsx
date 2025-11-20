import { useQuery } from "@tanstack/react-query";
import { type AutomationRule, type Device } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Zap, ArrowRight, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Automations() {
  const { data: automations, isLoading: automationsLoading } = useQuery<AutomationRule[]>({
    queryKey: ["/api/automations"],
  });

  const { data: devices } = useQuery<Device[]>({
    queryKey: ["/api/devices"],
  });

  const getDeviceName = (deviceId: string) => {
    return devices?.find(d => d.id === deviceId)?.name || "Unknown Device";
  };

  if (automationsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-48" />
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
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
          <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-automations">
            Automations
          </h1>
          <p className="text-muted-foreground">
            Create smart rules to automate your home
          </p>
        </div>
        <Button data-testid="button-add-automation">
          <Plus className="w-4 h-4 mr-2" />
          Create Rule
        </Button>
      </div>

      {!automations || automations.length === 0 ? (
        <Card className="p-12 text-center">
          <Zap className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No automation rules</h3>
          <p className="text-muted-foreground mb-4">
            Create your first automation to make your home smarter
          </p>
          <Button data-testid="button-add-automation-empty">
            <Plus className="w-4 h-4 mr-2" />
            Create Rule
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {automations.map((rule) => (
            <Card
              key={rule.id}
              className="p-6 border-l-4 border-l-primary hover-elevate"
              data-testid={`card-automation-${rule.id}`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold" data-testid={`text-automation-name-${rule.id}`}>
                        {rule.name}
                      </h3>
                      <Badge
                        variant={rule.isActive ? "default" : "secondary"}
                        data-testid={`badge-status-${rule.id}`}
                      >
                        {rule.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                  <Switch
                    checked={rule.isActive}
                    data-testid={`switch-active-${rule.id}`}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-16 text-xs font-medium text-muted-foreground uppercase mt-1">
                      When
                    </div>
                    <div className="flex-1">
                      <div className="bg-muted px-3 py-2 rounded-md">
                        <p className="text-sm font-medium">
                          {getDeviceName(rule.triggerDeviceId)}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {rule.triggerCondition} {rule.triggerValue && `(${rule.triggerValue})`}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center">
                    <ArrowRight className="w-5 h-5 text-muted-foreground" />
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-16 text-xs font-medium text-muted-foreground uppercase mt-1">
                      Then
                    </div>
                    <div className="flex-1">
                      <div className="bg-primary/10 px-3 py-2 rounded-md border border-primary/20">
                        <p className="text-sm font-medium">
                          {getDeviceName(rule.actionDeviceId)}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {rule.actionType}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {rule.lastTriggered && (
                  <div className="pt-3 border-t border-card-border flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    Last triggered {formatDistanceToNow(new Date(rule.lastTriggered), { addSuffix: true })}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
