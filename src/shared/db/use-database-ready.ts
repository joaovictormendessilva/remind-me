import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { useEffect, useState } from "react";

import { db } from "./db-client";
import migrations from "./migrations/migrations";

type DatabaseState = { ready: boolean; error?: Error };

export const useDatabaseReady = () => {
  const [state, setState] = useState<DatabaseState>({ ready: false });

  useEffect(() => {
    migrate(db, migrations)
      .then(() => setState({ ready: true }))
      .catch((error: Error) => setState({ ready: false, error }));
  }, []);

  return state;
};
