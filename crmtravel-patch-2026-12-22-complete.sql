-- =========================================================================
-- JUST Tours CRM - Complete Incremental Database Patch SQL (Hostinger Safe)
-- Date: 2026-12-22
-- Run this in Hostinger phpMyAdmin -> SQL tab on an existing DB (Dec 18+)
--
-- Covers:
--   1) 2026_12_20_000001_normalize_lead_type_values
--   2) 2026_12_22_000001_create_ai_usage_logs_table
--   3) 2026_12_22_000002_create_ai_document_jobs_table
--   4) 2026_12_22_000003_create_ai_business_card_scans_table
--
-- Safety:
--   - Additive & idempotent (safe even if already applied)
--   - ZERO DROP / TRUNCATE / ALTER on existing tables
-- =========================================================================

-- 1. Normalize historical lead_type & booking_type values ('Client (B2C Direct)' -> 'B2C', etc.)
UPDATE `leads`
SET `lead_type` = 'B2B'
WHERE LOWER(TRIM(`lead_type`)) IN ('b2b', 'agent', 'b2b partner', 'partner')
  AND `lead_type` != 'B2B';

UPDATE `leads`
SET `lead_type` = 'B2C'
WHERE (`lead_type` IS NULL
    OR TRIM(`lead_type`) = ''
    OR LOWER(TRIM(`lead_type`)) IN ('b2c', 'client', 'direct', 'customer', 'client (b2c direct)'))
  AND (`lead_type` IS NULL OR `lead_type` != 'B2C');

UPDATE `bookings`
SET `booking_type` = 'B2B'
WHERE LOWER(TRIM(`booking_type`)) = 'b2b'
  AND `booking_type` != 'B2B';

UPDATE `bookings`
SET `booking_type` = 'B2C'
WHERE (`booking_type` IS NULL
    OR TRIM(`booking_type`) = ''
    OR LOWER(TRIM(`booking_type`)) = 'b2c')
  AND (`booking_type` IS NULL OR `booking_type` != 'B2C');

-- 2. AI Usage Logs table
CREATE TABLE IF NOT EXISTS `ai_usage_logs` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `user_id` char(36) DEFAULT NULL,
  `feature` varchar(40) NOT NULL,
  `provider` varchar(30) NOT NULL,
  `model` varchar(80) DEFAULT NULL,
  `input_tokens` int(10) unsigned NOT NULL DEFAULT 0,
  `output_tokens` int(10) unsigned NOT NULL DEFAULT 0,
  `total_tokens` int(10) unsigned NOT NULL DEFAULT 0,
  `estimated_cost_usd` decimal(10,6) DEFAULT NULL,
  `latency_ms` int(10) unsigned NOT NULL DEFAULT 0,
  `status` varchar(20) NOT NULL,
  `error_code` varchar(50) DEFAULT NULL,
  `metadata_json` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ai_usage_logs_user_id_foreign` (`user_id`),
  KEY `idx_ai_usage_company_created` (`company_id`,`created_at`),
  KEY `idx_ai_usage_company_feat_stat` (`company_id`,`feature`,`status`),
  CONSTRAINT `ai_usage_logs_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ai_usage_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. AI Document Jobs table
CREATE TABLE IF NOT EXISTS `ai_document_jobs` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `file_id` char(36) NOT NULL,
  `created_by` char(36) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'uploaded',
  `provider` varchar(30) DEFAULT NULL,
  `model` varchar(80) DEFAULT NULL,
  `doc_type` varchar(40) DEFAULT NULL,
  `extracted_json` longtext DEFAULT NULL,
  `warnings_json` longtext DEFAULT NULL,
  `error_message` text DEFAULT NULL,
  `committed_quotation_id` char(36) DEFAULT NULL,
  `committed_package_id` char(36) DEFAULT NULL,
  `processed_at` timestamp NULL DEFAULT NULL,
  `committed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ai_document_jobs_file_id_foreign` (`file_id`),
  KEY `ai_document_jobs_created_by_foreign` (`created_by`),
  KEY `ai_document_jobs_committed_quotation_id_foreign` (`committed_quotation_id`),
  KEY `ai_document_jobs_committed_package_id_foreign` (`committed_package_id`),
  KEY `idx_ai_doc_company_stat_created` (`company_id`,`status`,`created_at`),
  KEY `idx_ai_doc_company_creator` (`company_id`,`created_by`),
  CONSTRAINT `ai_document_jobs_committed_package_id_foreign` FOREIGN KEY (`committed_package_id`) REFERENCES `packages` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ai_document_jobs_committed_quotation_id_foreign` FOREIGN KEY (`committed_quotation_id`) REFERENCES `quotations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ai_document_jobs_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ai_document_jobs_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ai_document_jobs_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `files` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. AI Business Card Scans table
CREATE TABLE IF NOT EXISTS `ai_business_card_scans` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `file_id` char(36) NOT NULL,
  `created_by` char(36) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'uploaded',
  `provider` varchar(30) DEFAULT NULL,
  `model` varchar(80) DEFAULT NULL,
  `extracted_json` longtext DEFAULT NULL,
  `duplicate_matches_json` longtext DEFAULT NULL,
  `committed_lead_id` char(36) DEFAULT NULL,
  `committed_customer_id` char(36) DEFAULT NULL,
  `committed_agent_id` char(36) DEFAULT NULL,
  `error_message` text DEFAULT NULL,
  `processed_at` timestamp NULL DEFAULT NULL,
  `committed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ai_business_card_scans_file_id_foreign` (`file_id`),
  KEY `ai_business_card_scans_created_by_foreign` (`created_by`),
  KEY `ai_business_card_scans_committed_lead_id_foreign` (`committed_lead_id`),
  KEY `ai_business_card_scans_committed_customer_id_foreign` (`committed_customer_id`),
  KEY `ai_business_card_scans_committed_agent_id_foreign` (`committed_agent_id`),
  KEY `idx_ai_card_company_stat_created` (`company_id`,`status`,`created_at`),
  KEY `idx_ai_card_company_creator` (`company_id`,`created_by`),
  CONSTRAINT `ai_business_card_scans_committed_agent_id_foreign` FOREIGN KEY (`committed_agent_id`) REFERENCES `agents` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ai_business_card_scans_committed_customer_id_foreign` FOREIGN KEY (`committed_customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ai_business_card_scans_committed_lead_id_foreign` FOREIGN KEY (`committed_lead_id`) REFERENCES `leads` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ai_business_card_scans_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ai_business_card_scans_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ai_business_card_scans_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `files` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Idempotently record all 4 migrations
SET @next_batch := (SELECT COALESCE(MAX(`batch`), 0) + 1 FROM `migrations`);

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_20_000001_normalize_lead_type_values', @next_batch
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_20_000001_normalize_lead_type_values');

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_22_000001_create_ai_usage_logs_table', @next_batch
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_22_000001_create_ai_usage_logs_table');

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_22_000002_create_ai_document_jobs_table', @next_batch
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_22_000002_create_ai_document_jobs_table');

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_22_000003_create_ai_business_card_scans_table', @next_batch
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_22_000003_create_ai_business_card_scans_table');
