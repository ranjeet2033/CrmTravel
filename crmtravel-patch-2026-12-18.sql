-- =========================================================================
-- JUST Tours CRM - Incremental Database Patch SQL
-- Run this in Hostinger phpMyAdmin -> SQL tab on your existing database
-- Covers:
--   1) 2026_12_18_000002_add_hotel_room_rates_and_costing_breakdown
--   2) 2026_12_18_000003_add_transport_activity_rates_and_costing
-- Tables modified: vendor_rates, package_services, quotation_items, migrations
-- =========================================================================

-- 1. vendor_rates: Hotel room/plan matrix + Transport + Activity fields
ALTER TABLE `vendor_rates`
  ADD COLUMN `rate_type` VARCHAR(20) NOT NULL DEFAULT 'general' AFTER `vendor_id`,
  ADD COLUMN `hotel_id` CHAR(36) NULL AFTER `rate_type`,
  ADD COLUMN `room_category` VARCHAR(100) NULL AFTER `hotel_id`,
  ADD COLUMN `meal_plan` VARCHAR(20) NULL AFTER `room_category`,
  ADD COLUMN `vehicle_category` VARCHAR(100) NULL AFTER `meal_plan`,
  ADD COLUMN `activity_name` VARCHAR(120) NULL AFTER `vehicle_category`,
  ADD COLUMN `season_name` VARCHAR(60) NULL AFTER `activity_name`,
  ADD COLUMN `pricing_unit` VARCHAR(30) NULL AFTER `season_name`,
  ADD COLUMN `child_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `rate`,
  ADD COLUMN `extra_person_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `child_rate`,
  ADD COLUMN `child_with_bed_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `extra_person_rate`,
  ADD COLUMN `child_without_bed_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `child_with_bed_rate`,
  ADD INDEX `vendor_rates_hotel_id_foreign` (`hotel_id`),
  ADD INDEX `vr_hotel_room_plan_idx` (`company_id`, `hotel_id`, `room_category`, `meal_plan`),
  ADD INDEX `vr_type_dates_idx` (`company_id`, `rate_type`, `effective_from`, `effective_to`),
  ADD CONSTRAINT `vendor_rates_hotel_id_foreign` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`) ON DELETE SET NULL;

UPDATE `vendor_rates`
SET `rate_type` = 'hotel', `pricing_unit` = 'per_night'
WHERE `room_category` IS NOT NULL;

-- 2. package_services: Hotel room + Transport + Activity breakdown fields
ALTER TABLE `package_services`
  ADD COLUMN `hotel_id` CHAR(36) NULL AFTER `vendor_id`,
  ADD COLUMN `vendor_rate_id` CHAR(36) NULL AFTER `hotel_id`,
  ADD COLUMN `room_category` VARCHAR(100) NULL AFTER `description`,
  ADD COLUMN `meal_plan` VARCHAR(20) NULL AFTER `room_category`,
  ADD COLUMN `vehicle_category` VARCHAR(100) NULL AFTER `meal_plan`,
  ADD COLUMN `season_name` VARCHAR(60) NULL AFTER `vehicle_category`,
  ADD COLUMN `extra_persons` SMALLINT UNSIGNED NOT NULL DEFAULT 0 AFTER `nights_days`,
  ADD COLUMN `extra_person_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `unit_cost`,
  ADD COLUMN `children_no_bed` SMALLINT UNSIGNED NOT NULL DEFAULT 0 AFTER `extra_person_rate`,
  ADD COLUMN `child_count` SMALLINT UNSIGNED NOT NULL DEFAULT 0 AFTER `children_no_bed`,
  ADD COLUMN `child_without_bed_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `child_count`,
  ADD COLUMN `child_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `child_without_bed_rate`,
  ADD INDEX `package_services_hotel_id_foreign` (`hotel_id`),
  ADD INDEX `package_services_vendor_rate_id_foreign` (`vendor_rate_id`),
  ADD CONSTRAINT `package_services_hotel_id_foreign` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `package_services_vendor_rate_id_foreign` FOREIGN KEY (`vendor_rate_id`) REFERENCES `vendor_rates` (`id`) ON DELETE SET NULL;

-- 3. quotation_items: Hotel room + Transport + Activity breakdown fields
ALTER TABLE `quotation_items`
  ADD COLUMN `vendor_id` CHAR(36) NULL AFTER `hotel_option`,
  ADD COLUMN `hotel_id` CHAR(36) NULL AFTER `vendor_id`,
  ADD COLUMN `vendor_rate_id` CHAR(36) NULL AFTER `hotel_id`,
  ADD COLUMN `rooms` SMALLINT UNSIGNED NOT NULL DEFAULT 1 AFTER `qty`,
  ADD COLUMN `nights` SMALLINT UNSIGNED NOT NULL DEFAULT 1 AFTER `rooms`,
  ADD COLUMN `room_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `net_cost`,
  ADD COLUMN `extra_persons` SMALLINT UNSIGNED NOT NULL DEFAULT 0 AFTER `room_rate`,
  ADD COLUMN `adult_count` SMALLINT UNSIGNED NOT NULL DEFAULT 0 AFTER `extra_persons`,
  ADD COLUMN `extra_person_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `adult_count`,
  ADD COLUMN `children_no_bed` SMALLINT UNSIGNED NOT NULL DEFAULT 0 AFTER `extra_person_rate`,
  ADD COLUMN `child_count` SMALLINT UNSIGNED NOT NULL DEFAULT 0 AFTER `children_no_bed`,
  ADD COLUMN `child_without_bed_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `child_count`,
  ADD COLUMN `child_rate` DECIMAL(14,2) NOT NULL DEFAULT 0.00 AFTER `child_without_bed_rate`,
  ADD COLUMN `vehicle_category` VARCHAR(100) NULL AFTER `room_type`,
  ADD COLUMN `season_name` VARCHAR(60) NULL AFTER `vehicle_category`,
  ADD INDEX `quotation_items_vendor_id_foreign` (`vendor_id`),
  ADD INDEX `quotation_items_hotel_id_foreign` (`hotel_id`),
  ADD INDEX `quotation_items_vendor_rate_id_foreign` (`vendor_rate_id`),
  ADD CONSTRAINT `quotation_items_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `quotation_items_hotel_id_foreign` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `quotation_items_vendor_rate_id_foreign` FOREIGN KEY (`vendor_rate_id`) REFERENCES `vendor_rates` (`id`) ON DELETE SET NULL;

-- 4. Record migrations in Laravel migrations table
INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_18_000002_add_hotel_room_rates_and_costing_breakdown', `t`.`next_batch`
FROM (SELECT COALESCE(MAX(`batch`), 0) + 1 AS `next_batch` FROM `migrations`) AS `t`
WHERE NOT EXISTS (
  SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_18_000002_add_hotel_room_rates_and_costing_breakdown'
);

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_18_000003_add_transport_activity_rates_and_costing', `t`.`same_batch`
FROM (SELECT COALESCE(MAX(`batch`), 1) AS `same_batch` FROM `migrations`) AS `t`
WHERE NOT EXISTS (
  SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_18_000003_add_transport_activity_rates_and_costing'
);
