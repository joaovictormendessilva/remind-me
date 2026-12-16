CREATE TABLE `activity_changes` (
	`id` text PRIMARY KEY,
	`activity_id` text NOT NULL,
	`from_day` text NOT NULL,
	`changed_at` text NOT NULL,
	`field` text NOT NULL,
	`old_value` text,
	`new_value` text,
	CONSTRAINT `fk_activity_changes_activity_id_activities_id_fk` FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX `activity_changes_activity_index` ON `activity_changes` (`activity_id`);