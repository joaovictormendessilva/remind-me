import { useEffect } from "react";
import { AppState } from "react-native";

type RefetchOnReturnParams = {
  refetch: () => void;
};

export const useRefetchOnReturn = ({ refetch }: RefetchOnReturnParams) =>
  useEffect(() => {
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") refetch();
    });

    return () => appState.remove();
  }, [refetch]);
