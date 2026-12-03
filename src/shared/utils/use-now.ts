import { useEffect, useState } from "react";
import { AppState } from "react-native";

const minuteMs = 60_000;

export const useNow = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(() => {
      tick();
      interval = setInterval(tick, minuteMs);
    }, minuteMs - (Date.now() % minuteMs));
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") tick();
    });

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
      appState.remove();
    };
  }, []);

  return now;
};
