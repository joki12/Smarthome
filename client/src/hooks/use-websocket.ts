import { useEffect, useRef, useState } from "react";
import { queryClient } from "@/lib/queryClient";

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    function connect() {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      console.log('[WebSocket] Connecting to:', wsUrl);
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('[WebSocket] Connected');
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log('[WebSocket] Message received:', message);

          switch (message.type) {
            case 'device_updated':
            case 'device_added':
            case 'device_deleted':
              queryClient.invalidateQueries({ 
                queryKey: ['/api/devices'],
                refetchType: 'active',
              });
              break;
            case 'room_updated':
            case 'room_added':
            case 'room_deleted':
              queryClient.invalidateQueries({ 
                queryKey: ['/api/rooms'],
                refetchType: 'active',
              });
              break;
            case 'automation_updated':
            case 'automation_added':
            case 'automation_deleted':
              queryClient.invalidateQueries({ 
                queryKey: ['/api/automations'],
                refetchType: 'active',
              });
              break;
            case 'event_logged':
              queryClient.invalidateQueries({ 
                queryKey: ['/api/events'],
                refetchType: 'active',
              });
              break;
          }
        } catch (error) {
          console.error('[WebSocket] Error parsing message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('[WebSocket] Error:', error);
      };

      ws.onclose = () => {
        console.log('[WebSocket] Disconnected');
        setIsConnected(false);
        wsRef.current = null;

        // Reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          console.log('[WebSocket] Attempting to reconnect...');
          connect();
        }, 3000);
      };

      wsRef.current = ws;
    }

    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return { isConnected };
}
