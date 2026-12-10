import { useEffect, useRef } from "react";
import { MathUtils } from "three";

const TILT_RANGE = 30;

// Safari's alone, so missing from the DOM typings.
type IOSDeviceOrientationEvent = { requestPermission?: () => Promise<PermissionState> };

interface DeviceOrientationState {
  x: number;
  y: number;
  available: boolean;
}

/**
 * The device's tilt, −1..1, for parallax; nothing is listened to (or asked on iOS) while `enabled` is false. iOS asks
 * on the first tap: Safari grants it only from a user's act.
 */
export function useDeviceOrientation(enabled: boolean): React.MutableRefObject<DeviceOrientationState> {
  const orientation = useRef<DeviceOrientationState>({
    x: 0,
    y: 0,
    available: false,
  });

  useEffect(() => {
    if (!enabled || !window.DeviceOrientationEvent) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;

      const angle = (window.screen?.orientation?.angle as number) ?? (window.orientation as number) ?? 0;

      let tiltX: number;
      let tiltY: number;

      switch (angle) {
        case 90:
          tiltX = e.beta - 90;
          tiltY = -e.gamma;
          break;
        case 270:
        case -90:
          tiltX = -(e.beta - 90);
          tiltY = e.gamma;
          break;
        case 180:
          tiltX = -e.gamma;
          tiltY = -(e.beta - 90);
          break;
        default:
          tiltX = e.gamma;
          tiltY = e.beta - 90;
      }

      orientation.current.x = MathUtils.clamp(tiltX / TILT_RANGE, -1, 1);
      orientation.current.y = MathUtils.clamp(-tiltY / TILT_RANGE, -1, 1);
      orientation.current.available = true;
    };

    const { requestPermission } = DeviceOrientationEvent as unknown as IOSDeviceOrientationEvent;
    if (!requestPermission) {
      window.addEventListener("deviceorientation", handleOrientation);
      return () => window.removeEventListener("deviceorientation", handleOrientation);
    }

    let requested = false;
    let disposed = false;
    const onFirstInteraction = async () => {
      if (requested) return;
      requested = true;
      try {
        const result = await requestPermission.call(DeviceOrientationEvent);
        if (result === "granted" && !disposed) {
          window.addEventListener("deviceorientation", handleOrientation);
        }
      } catch {
        // Denied: the pointer drives the parallax.
      }
      document.removeEventListener("click", onFirstInteraction);
      document.removeEventListener("touchend", onFirstInteraction);
    };

    document.addEventListener("click", onFirstInteraction, { once: true });
    document.addEventListener("touchend", onFirstInteraction, { once: true });

    return () => {
      disposed = true;
      document.removeEventListener("click", onFirstInteraction);
      document.removeEventListener("touchend", onFirstInteraction);
      window.removeEventListener("deviceorientation", handleOrientation);
      // Off, the pointer drives the parallax again.
      Object.assign(orientation.current, { x: 0, y: 0, available: false });
    };
  }, [enabled]);

  return orientation;
}
