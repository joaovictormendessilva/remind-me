ALTER TABLE `occurrences` ADD `planned_tolerance_minutes` integer;
--> statement-breakpoint
UPDATE `occurrences` SET `planned_time` = `time`, `planned_period` = `period` WHERE `rescheduled_from_id` IS NOT NULL AND `postpone_count` = 0 AND `time_edited_at` IS NULL;
--> statement-breakpoint
UPDATE `occurrences` SET `planned_tolerance_minutes` = coalesce((SELECT `tolerance_minutes` FROM `activities` WHERE `activities`.`id` = `occurrences`.`activity_id`), 15) WHERE `planned_time` IS NOT NULL;