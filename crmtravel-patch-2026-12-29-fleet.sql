-- ============================================================================
-- JUST Tours CRM - Taxi & Fleet Management DB Patch (2026-12-29)
-- Covers migrations:
--   1. 2026_12_29_000001_create_taxi_fleet_management_tables
--   2. 2026_12_29_000002_enhance_taxi_fleet_details
-- ============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Alter `vehicles` table
ALTER TABLE `vehicles`
  ADD COLUMN `vehicle_code` VARCHAR(30) NULL AFTER `vendor_id`,
  ADD COLUMN `make_model` VARCHAR(120) NULL AFTER `category`,
  ADD COLUMN `fuel_type` VARCHAR(20) NOT NULL DEFAULT 'diesel' AFTER `capacity`,
  ADD COLUMN `ownership_type` VARCHAR(30) NOT NULL DEFAULT 'company_owned' AFTER `fuel_type`,
  ADD COLUMN `purchase_date` DATE NULL AFTER `ownership_type`,
  ADD COLUMN `purchase_value` DECIMAL(14,2) NULL AFTER `purchase_date`,
  ADD COLUMN `assigned_driver_id` CHAR(36) NULL AFTER `purchase_value`,
  ADD COLUMN `insurance_expiry` DATE NULL AFTER `assigned_driver_id`,
  ADD COLUMN `fitness_expiry` DATE NULL AFTER `insurance_expiry`,
  ADD COLUMN `permit_expiry` DATE NULL AFTER `fitness_expiry`,
  ADD COLUMN `puc_expiry` DATE NULL AFTER `permit_expiry`,
  ADD COLUMN `current_odometer` INT UNSIGNED NOT NULL DEFAULT 0 AFTER `puc_expiry`,
  ADD COLUMN `loan_lender` VARCHAR(120) NULL AFTER `current_odometer`,
  ADD COLUMN `loan_emi_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `loan_lender`,
  ADD COLUMN `monthly_fixed_cost` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `loan_emi_amount`,
  ADD COLUMN `monthly_depreciation` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `monthly_fixed_cost`,
  ADD COLUMN `notes` TEXT NULL AFTER `monthly_depreciation`,
  ADD COLUMN `photo_file_id` CHAR(36) NULL AFTER `notes`,
  ADD COLUMN `documents_json` JSON NULL AFTER `photo_file_id`,
  ADD INDEX `vehicles_assigned_driver_id_index` (`assigned_driver_id`);

-- 2. Alter `drivers` table
ALTER TABLE `drivers`
  ADD COLUMN `driver_code` VARCHAR(30) NULL AFTER `vendor_id`,
  ADD COLUMN `user_id` CHAR(36) NULL AFTER `driver_code`,
  ADD COLUMN `address` TEXT NULL AFTER `mobile`,
  ADD COLUMN `emergency_contact` VARCHAR(60) NULL AFTER `address`,
  ADD COLUMN `identity_ref` TEXT NULL AFTER `emergency_contact`,
  ADD COLUMN `photo_file_id` CHAR(36) NULL AFTER `identity_ref`,
  ADD COLUMN `licence_class` VARCHAR(40) NULL AFTER `licence_expiry`,
  ADD COLUMN `joining_date` DATE NULL AFTER `licence_class`,
  ADD COLUMN `employment_status` VARCHAR(30) NOT NULL DEFAULT 'active' AFTER `status`,
  ADD COLUMN `salary_type` VARCHAR(20) NOT NULL DEFAULT 'monthly' AFTER `employment_status`,
  ADD COLUMN `salary_rate` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `salary_type`,
  ADD COLUMN `bank_name` VARCHAR(100) NULL AFTER `salary_rate`,
  ADD COLUMN `bank_ifsc` VARCHAR(20) NULL AFTER `bank_name`,
  ADD COLUMN `bank_account_no` TEXT NULL AFTER `bank_ifsc`,
  ADD INDEX `drivers_user_id_index` (`user_id`);

-- Table: fleet_trips
CREATE TABLE IF NOT EXISTS `fleet_trips` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `trip_no` varchar(40) NOT NULL,
  `booking_id` char(36) DEFAULT NULL,
  `customer_id` char(36) DEFAULT NULL,
  `customer_name` varchar(150) NOT NULL,
  `customer_mobile` varchar(30) DEFAULT NULL,
  `trip_type` varchar(30) NOT NULL DEFAULT 'local',
  `pickup_location` varchar(255) NOT NULL,
  `drop_location` varchar(255) NOT NULL,
  `scheduled_start` datetime NOT NULL,
  `scheduled_end` datetime DEFAULT NULL,
  `vehicle_id` char(36) DEFAULT NULL,
  `driver_id` char(36) DEFAULT NULL,
  `agreed_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `advance_received` decimal(12,2) NOT NULL DEFAULT 0.00,
  `balance_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `status` varchar(30) NOT NULL DEFAULT 'pending',
  `start_odometer` int(10) unsigned DEFAULT NULL,
  `end_odometer` int(10) unsigned DEFAULT NULL,
  `total_km` int(10) unsigned NOT NULL DEFAULT 0,
  `start_taxi_meter` decimal(10,2) DEFAULT NULL,
  `end_taxi_meter` decimal(10,2) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `issue_note` text DEFAULT NULL,
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `fleet_trips_company_id_trip_no_unique` (`company_id`,`trip_no`),
  KEY `fleet_trips_booking_id_foreign` (`booking_id`),
  KEY `fleet_trips_customer_id_foreign` (`customer_id`),
  KEY `fleet_trips_vehicle_id_foreign` (`vehicle_id`),
  KEY `fleet_trips_driver_id_foreign` (`driver_id`),
  KEY `fleet_trips_company_id_status_scheduled_start_index` (`company_id`,`status`,`scheduled_start`),
  CONSTRAINT `fleet_trips_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fleet_trips_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `fleet_trips_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fleet_trips_driver_id_foreign` FOREIGN KEY (`driver_id`) REFERENCES `drivers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fleet_trips_vehicle_id_foreign` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: fleet_meter_logs
CREATE TABLE IF NOT EXISTS `fleet_meter_logs` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vehicle_id` char(36) NOT NULL,
  `driver_id` char(36) DEFAULT NULL,
  `trip_id` char(36) DEFAULT NULL,
  `log_date` date NOT NULL,
  `start_odometer` int(10) unsigned NOT NULL,
  `end_odometer` int(10) unsigned NOT NULL,
  `distance_km` int(10) unsigned NOT NULL DEFAULT 0,
  `start_taxi_meter` decimal(10,2) DEFAULT NULL,
  `end_taxi_meter` decimal(10,2) DEFAULT NULL,
  `anomaly_flag` tinyint(1) NOT NULL DEFAULT 0,
  `anomaly_note` varchar(255) DEFAULT NULL,
  `photo_ref` varchar(255) DEFAULT NULL,
  `submitted_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fleet_meter_logs_vehicle_id_foreign` (`vehicle_id`),
  KEY `fleet_meter_logs_driver_id_foreign` (`driver_id`),
  KEY `fleet_meter_logs_trip_id_foreign` (`trip_id`),
  KEY `fleet_meter_logs_company_id_vehicle_id_log_date_index` (`company_id`,`vehicle_id`,`log_date`),
  CONSTRAINT `fleet_meter_logs_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `fleet_meter_logs_driver_id_foreign` FOREIGN KEY (`driver_id`) REFERENCES `drivers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fleet_meter_logs_trip_id_foreign` FOREIGN KEY (`trip_id`) REFERENCES `fleet_trips` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fleet_meter_logs_vehicle_id_foreign` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: fleet_fuel_logs
CREATE TABLE IF NOT EXISTS `fleet_fuel_logs` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vehicle_id` char(36) NOT NULL,
  `driver_id` char(36) DEFAULT NULL,
  `trip_id` char(36) DEFAULT NULL,
  `fuel_date` datetime NOT NULL,
  `fuel_station` varchar(150) DEFAULT NULL,
  `fuel_type` varchar(20) NOT NULL DEFAULT 'diesel',
  `quantity_litres` decimal(10,2) NOT NULL,
  `rate_per_unit` decimal(10,2) NOT NULL,
  `total_amount` decimal(12,2) NOT NULL,
  `odometer_reading` int(10) unsigned NOT NULL,
  `is_full_tank` tinyint(1) NOT NULL DEFAULT 1,
  `payment_mode` varchar(30) NOT NULL DEFAULT 'cash',
  `receipt_ref` varchar(255) DEFAULT NULL,
  `mileage_kmpl` decimal(8,2) DEFAULT NULL,
  `anomaly_flag` tinyint(1) NOT NULL DEFAULT 0,
  `duplicate_flag` tinyint(1) NOT NULL DEFAULT 0,
  `anomaly_note` varchar(255) DEFAULT NULL,
  `created_by` char(36) DEFAULT NULL,
  `journal_entry_id` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fleet_fuel_logs_vehicle_id_foreign` (`vehicle_id`),
  KEY `fleet_fuel_logs_driver_id_foreign` (`driver_id`),
  KEY `fleet_fuel_logs_trip_id_foreign` (`trip_id`),
  KEY `fleet_fuel_logs_company_id_vehicle_id_fuel_date_index` (`company_id`,`vehicle_id`,`fuel_date`),
  KEY `fleet_fuel_logs_journal_entry_id_index` (`journal_entry_id`),
  CONSTRAINT `fleet_fuel_logs_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `fleet_fuel_logs_driver_id_foreign` FOREIGN KEY (`driver_id`) REFERENCES `drivers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fleet_fuel_logs_trip_id_foreign` FOREIGN KEY (`trip_id`) REFERENCES `fleet_trips` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fleet_fuel_logs_vehicle_id_foreign` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: fleet_expenses
CREATE TABLE IF NOT EXISTS `fleet_expenses` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vehicle_id` char(36) NOT NULL,
  `driver_id` char(36) DEFAULT NULL,
  `trip_id` char(36) DEFAULT NULL,
  `expense_date` date NOT NULL,
  `category` varchar(40) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `description` varchar(255) NOT NULL,
  `payment_mode` varchar(30) NOT NULL DEFAULT 'cash',
  `payee_name` varchar(150) DEFAULT NULL,
  `receipt_ref` varchar(255) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `approved_by` char(36) DEFAULT NULL,
  `journal_entry_id` char(36) DEFAULT NULL,
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fleet_expenses_vehicle_id_foreign` (`vehicle_id`),
  KEY `fleet_expenses_driver_id_foreign` (`driver_id`),
  KEY `fleet_expenses_trip_id_foreign` (`trip_id`),
  KEY `fleet_expenses_company_id_vehicle_id_expense_date_index` (`company_id`,`vehicle_id`,`expense_date`),
  KEY `fleet_expenses_journal_entry_id_index` (`journal_entry_id`),
  CONSTRAINT `fleet_expenses_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `fleet_expenses_driver_id_foreign` FOREIGN KEY (`driver_id`) REFERENCES `drivers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fleet_expenses_trip_id_foreign` FOREIGN KEY (`trip_id`) REFERENCES `fleet_trips` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fleet_expenses_vehicle_id_foreign` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: fleet_maintenance_logs
CREATE TABLE IF NOT EXISTS `fleet_maintenance_logs` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vehicle_id` char(36) NOT NULL,
  `service_date` date NOT NULL,
  `odometer_reading` int(10) unsigned NOT NULL DEFAULT 0,
  `service_type` varchar(40) NOT NULL,
  `workshop_name` varchar(150) DEFAULT NULL,
  `job_details` text NOT NULL,
  `parts_cost` decimal(12,2) NOT NULL DEFAULT 0.00,
  `labour_cost` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total_cost` decimal(12,2) NOT NULL DEFAULT 0.00,
  `downtime_days` int(10) unsigned NOT NULL DEFAULT 0,
  `next_service_date` date DEFAULT NULL,
  `next_service_km` int(10) unsigned DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'completed',
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fleet_maintenance_logs_vehicle_id_foreign` (`vehicle_id`),
  KEY `fleet_maintenance_logs_company_id_vehicle_id_service_date_index` (`company_id`,`vehicle_id`,`service_date`),
  CONSTRAINT `fleet_maintenance_logs_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `fleet_maintenance_logs_vehicle_id_foreign` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: fleet_driver_settlements
CREATE TABLE IF NOT EXISTS `fleet_driver_settlements` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `driver_id` char(36) NOT NULL,
  `settlement_no` varchar(40) NOT NULL,
  `period` varchar(20) NOT NULL,
  `settlement_date` date NOT NULL,
  `base_salary` decimal(12,2) NOT NULL DEFAULT 0.00,
  `trip_commission` decimal(12,2) NOT NULL DEFAULT 0.00,
  `allowances` decimal(12,2) NOT NULL DEFAULT 0.00,
  `expense_reimbursement` decimal(12,2) NOT NULL DEFAULT 0.00,
  `advances_deducted` decimal(12,2) NOT NULL DEFAULT 0.00,
  `cash_collected_deducted` decimal(12,2) NOT NULL DEFAULT 0.00,
  `other_deductions` decimal(12,2) NOT NULL DEFAULT 0.00,
  `net_payable` decimal(12,2) NOT NULL DEFAULT 0.00,
  `payment_mode` varchar(30) NOT NULL DEFAULT 'bank_transfer',
  `status` varchar(20) NOT NULL DEFAULT 'draft',
  `notes` text DEFAULT NULL,
  `journal_entry_id` char(36) DEFAULT NULL,
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `fleet_driver_settlements_company_id_settlement_no_unique` (`company_id`,`settlement_no`),
  KEY `fleet_driver_settlements_driver_id_foreign` (`driver_id`),
  KEY `fleet_driver_settlements_company_id_driver_id_period_index` (`company_id`,`driver_id`,`period`),
  KEY `fleet_driver_settlements_journal_entry_id_index` (`journal_entry_id`),
  CONSTRAINT `fleet_driver_settlements_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `fleet_driver_settlements_driver_id_foreign` FOREIGN KEY (`driver_id`) REFERENCES `drivers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: fleet_driver_transactions
CREATE TABLE IF NOT EXISTS `fleet_driver_transactions` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `driver_id` char(36) NOT NULL,
  `trip_id` char(36) DEFAULT NULL,
  `txn_date` date NOT NULL,
  `txn_type` varchar(40) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `payment_mode` varchar(30) NOT NULL DEFAULT 'cash',
  `notes` varchar(500) DEFAULT NULL,
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fleet_driver_transactions_driver_id_foreign` (`driver_id`),
  KEY `fleet_driver_transactions_trip_id_foreign` (`trip_id`),
  KEY `fleet_driver_transactions_company_id_driver_id_txn_date_index` (`company_id`,`driver_id`,`txn_date`),
  CONSTRAINT `fleet_driver_transactions_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `fleet_driver_transactions_driver_id_foreign` FOREIGN KEY (`driver_id`) REFERENCES `drivers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fleet_driver_transactions_trip_id_foreign` FOREIGN KEY (`trip_id`) REFERENCES `fleet_trips` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- Record migrations in Laravel migrations table
INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_29_000001_create_taxi_fleet_management_tables', 3
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_29_000001_create_taxi_fleet_management_tables');

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_29_000002_enhance_taxi_fleet_details', 3
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_29_000002_enhance_taxi_fleet_details');
