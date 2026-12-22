// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import m0000 from './20261205103231_create_settings/migration.sql';
import m0001 from './20261205110235_create_routine_tables/migration.sql';
import m0002 from './20261205184545_add_occurrence_period/migration.sql';
import m0003 from './20261216104959_add_activity_changes/migration.sql';
import m0004 from './20261221012503_add_occurrence_planned_tolerance/migration.sql';
import m0005 from './20261222131608_add_activity_reminder/migration.sql';

  export default {
    migrations: {
      "20261205103231_create_settings": m0000,
"20261205110235_create_routine_tables": m0001,
"20261205184545_add_occurrence_period": m0002,
"20261216104959_add_activity_changes": m0003,
"20261221012503_add_occurrence_planned_tolerance": m0004,
"20261222131608_add_activity_reminder": m0005
}
  }
  