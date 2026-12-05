CREATE TABLE `activities` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`category_id` text,
	`timing_kind` text NOT NULL,
	`time` text,
	`tolerance_minutes` integer,
	`period` text,
	`repeat_kind` text NOT NULL,
	`date` text,
	`weekdays` text,
	`start_on` text,
	`end_on` text,
	`ended_on` text,
	`created_at` text NOT NULL,
	CONSTRAINT `fk_activities_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`color` text NOT NULL,
	`icon` text NOT NULL,
	`sort_order` integer NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `occurrences` (
	`id` text PRIMARY KEY,
	`activity_id` text NOT NULL,
	`origin_day` text NOT NULL,
	`day` text NOT NULL,
	`planned_time` text,
	`planned_period` text,
	`time` text,
	`status` text NOT NULL,
	`confirmed_at` text,
	`confirmed_tz` text,
	`recorded_at` text,
	`postpone_count` integer DEFAULT 0 NOT NULL,
	`rescheduled_from_id` text,
	`time_edited_at` text,
	`done_early` integer DEFAULT false NOT NULL,
	CONSTRAINT `fk_occurrences_activity_id_activities_id_fk` FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_occurrences_rescheduled_from_id_occurrences_id_fk` FOREIGN KEY (`rescheduled_from_id`) REFERENCES `occurrences`(`id`)
);
--> statement-breakpoint
CREATE INDEX `occurrences_day_index` ON `occurrences` (`day`);--> statement-breakpoint
CREATE UNIQUE INDEX `occurrences_activity_origin_day_unique` ON `occurrences` (`activity_id`,`origin_day`) WHERE "occurrences"."rescheduled_from_id" is null;