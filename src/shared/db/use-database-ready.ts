import { useEffect, useState } from "react";

import { migrateDatabase } from "./migrate-database";

type DatabaseState = { ready: boolean; error?: Error };

export const useDatabaseReady = () => {
  const [state, setState] = useState<DatabaseState>({ ready: false });

  useEffect(() => {
    migrateDatabase()
      .then(() => setState({ ready: true }))
      .catch((error: Error) => setState({ ready: false, error }));
  }, []);

  return state;
};
