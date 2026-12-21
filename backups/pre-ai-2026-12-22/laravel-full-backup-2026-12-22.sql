-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: 127.0.0.1    Database: laravel
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `accounting_periods`
--

DROP TABLE IF EXISTS `accounting_periods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `accounting_periods` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `financial_year_id` char(36) NOT NULL,
  `name` varchar(40) NOT NULL,
  `period_start` date NOT NULL,
  `period_end` date NOT NULL,
  `is_locked` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `accounting_periods_company_id_foreign` (`company_id`),
  KEY `acc_periods_dates_idx` (`financial_year_id`,`period_start`,`period_end`),
  CONSTRAINT `accounting_periods_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `accounting_periods_financial_year_id_foreign` FOREIGN KEY (`financial_year_id`) REFERENCES `financial_years` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `accounting_periods`
--

LOCK TABLES `accounting_periods` WRITE;
/*!40000 ALTER TABLE `accounting_periods` DISABLE KEYS */;
INSERT INTO `accounting_periods` VALUES ('01a27fe9-9eaa-7c0c-a3d3-c1bd231fa072','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Apr 2026','2026-04-01','2026-04-30',0,'2026-12-16 12:02:26','2026-12-16 14:09:40'),('01a27fe9-9eae-7a4d-abc3-996c9ac600b3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','May 2026','2026-05-01','2026-05-31',0,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9eb3-7483-a61c-4f82a2b7b143','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Jun 2026','2026-06-01','2026-06-30',0,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9eb6-7e8b-92f3-8ae0132f8326','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Jul 2026','2026-07-01','2026-07-31',0,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9eba-7251-a662-3df560c4292a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Aug 2026','2026-08-01','2026-08-31',0,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9ebf-733b-b0e9-1fab8119b581','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Sep 2026','2026-09-01','2026-09-30',0,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9ec2-7a35-9a5b-5ce426fc304d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Oct 2026','2026-10-01','2026-10-31',0,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9ec6-7c24-a99c-25f6ad04c99f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Nov 2026','2026-11-01','2026-11-30',0,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9eca-7f2b-b29b-c8f7770573a0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Dec 2026','2026-12-01','2026-12-31',0,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9ecf-7841-a854-2929b726d533','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Jan 2027','2027-01-01','2027-01-31',0,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9ed5-7568-9567-7ea9ab2505b7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Feb 2027','2027-02-01','2027-02-28',0,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9edb-7800-b104-1700af594b41','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Mar 2027','2027-03-01','2027-03-31',0,'2026-12-16 12:02:26','2026-12-16 12:02:26');
/*!40000 ALTER TABLE `accounting_periods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `accounts`
--

DROP TABLE IF EXISTS `accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `accounts` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `account_code` varchar(30) NOT NULL,
  `name` varchar(160) NOT NULL,
  `parent_id` char(36) DEFAULT NULL,
  `account_type` varchar(20) NOT NULL,
  `normal_balance` varchar(10) NOT NULL,
  `is_control` tinyint(1) NOT NULL DEFAULT 0,
  `is_provisional` tinyint(1) NOT NULL DEFAULT 1,
  `approval_status` varchar(60) NOT NULL DEFAULT 'awaiting CA approval',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `accounts_company_id_account_code_unique` (`company_id`,`account_code`),
  KEY `accounts_parent_id_index` (`parent_id`),
  CONSTRAINT `accounts_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `accounts`
--

LOCK TABLES `accounts` WRITE;
/*!40000 ALTER TABLE `accounts` DISABLE KEYS */;
INSERT INTO `accounts` VALUES ('01a27fe9-9ee3-7fbe-8a69-4b8e8b6807e7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','1000','Assets',NULL,'asset','debit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9ee9-7efd-802b-b88bb06c759f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','1100','Cash on Hand','01a27fe9-9ee3-7fbe-8a69-4b8e8b6807e7','asset','debit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9ef2-7a87-a5c5-6dba961850b5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','1200','HDFC Bank Current Account','01a27fe9-9ee3-7fbe-8a69-4b8e8b6807e7','asset','debit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9ef9-71e3-8a1b-01a9508ce1d4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','1300','Accounts Receivable (Control)','01a27fe9-9ee3-7fbe-8a69-4b8e8b6807e7','asset','debit',1,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9efe-7bf7-bd31-96b2376c613c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','1400','Input CGST Receivable','01a27fe9-9ee3-7fbe-8a69-4b8e8b6807e7','asset','debit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f02-7be3-9a66-fe9486db3417','01a27fe9-9079-7bc2-8dec-dc66361d4a78','1410','Input SGST Receivable','01a27fe9-9ee3-7fbe-8a69-4b8e8b6807e7','asset','debit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f07-7ea7-8d3a-34dd1a17c14b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','1420','Input IGST Receivable','01a27fe9-9ee3-7fbe-8a69-4b8e8b6807e7','asset','debit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f0c-773f-9f4e-3ce7d6a52842','01a27fe9-9079-7bc2-8dec-dc66361d4a78','2000','Liabilities',NULL,'liability','credit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f0f-7e72-9234-5e14720749ce','01a27fe9-9079-7bc2-8dec-dc66361d4a78','2100','Accounts Payable (Control)','01a27fe9-9f0c-773f-9f4e-3ce7d6a52842','liability','credit',1,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f14-79ca-8dbd-b59c5b9aa3d5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','2200','Customer & Agent Advances','01a27fe9-9f0c-773f-9f4e-3ce7d6a52842','liability','credit',1,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f18-7f0e-b75b-9b65660e2e7c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','2300','Output CGST Payable','01a27fe9-9f0c-773f-9f4e-3ce7d6a52842','liability','credit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f20-741c-95e9-c58b889ec292','01a27fe9-9079-7bc2-8dec-dc66361d4a78','2310','Output SGST Payable','01a27fe9-9f0c-773f-9f4e-3ce7d6a52842','liability','credit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f24-7f4f-86ec-75760ec6eece','01a27fe9-9079-7bc2-8dec-dc66361d4a78','2320','Output IGST Payable','01a27fe9-9f0c-773f-9f4e-3ce7d6a52842','liability','credit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f2d-7cb0-ad57-c405dc1f93dc','01a27fe9-9079-7bc2-8dec-dc66361d4a78','3000','Equity',NULL,'equity','credit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f3b-7a14-a1d6-19dcc6d4763c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','3100','Share Capital','01a27fe9-9f2d-7cb0-ad57-c405dc1f93dc','equity','credit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f42-7d95-b148-738466cf1414','01a27fe9-9079-7bc2-8dec-dc66361d4a78','3200','Retained Earnings','01a27fe9-9f2d-7cb0-ad57-c405dc1f93dc','equity','credit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f46-7d4b-a38e-1d9f692ea12c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','4000','Income',NULL,'income','credit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f4b-7758-a020-19eb6b11b0ee','01a27fe9-9079-7bc2-8dec-dc66361d4a78','4100','Tour Package Sales','01a27fe9-9f46-7d4b-a38e-1d9f692ea12c','income','credit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f4f-74d4-b3e3-7f94eb4d6793','01a27fe9-9079-7bc2-8dec-dc66361d4a78','4200','Service & Handling Fee Income','01a27fe9-9f46-7d4b-a38e-1d9f692ea12c','income','credit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f53-77e3-904f-1dfffed1f200','01a27fe9-9079-7bc2-8dec-dc66361d4a78','5000','Expenses',NULL,'expense','debit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f57-798d-a885-cfe5195f2590','01a27fe9-9079-7bc2-8dec-dc66361d4a78','5100','Hotel & Accommodation Cost','01a27fe9-9f53-77e3-904f-1dfffed1f200','expense','debit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f5b-709f-ac9c-ab49d4640d24','01a27fe9-9079-7bc2-8dec-dc66361d4a78','5200','Transport & Fleet Cost','01a27fe9-9f53-77e3-904f-1dfffed1f200','expense','debit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f5e-7dfb-8284-a15dbec10962','01a27fe9-9079-7bc2-8dec-dc66361d4a78','5300','Approved Overhead Expenses','01a27fe9-9f53-77e3-904f-1dfffed1f200','expense','debit',0,1,'awaiting CA approval',1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a28061-fc36-7e8f-9fbc-a1ec04ac8fce','01a27fe9-9079-7bc2-8dec-dc66361d4a78','5499','QA Misc Expense',NULL,'expense','debit',0,1,'awaiting CA approval',1,'2026-12-16 14:13:54','2026-12-16 14:13:54');
/*!40000 ALTER TABLE `accounts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `agent_documents`
--

DROP TABLE IF EXISTS `agent_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `agent_documents` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `agent_id` char(36) NOT NULL,
  `file_id` char(36) NOT NULL,
  `type` varchar(60) NOT NULL,
  `verification_status` varchar(30) NOT NULL DEFAULT 'pending',
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `agent_documents_company_id_foreign` (`company_id`),
  KEY `agent_documents_agent_id_foreign` (`agent_id`),
  KEY `agent_documents_file_id_foreign` (`file_id`),
  CONSTRAINT `agent_documents_agent_id_foreign` FOREIGN KEY (`agent_id`) REFERENCES `agents` (`id`) ON DELETE CASCADE,
  CONSTRAINT `agent_documents_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `agent_documents_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `files` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `agent_documents`
--

LOCK TABLES `agent_documents` WRITE;
/*!40000 ALTER TABLE `agent_documents` DISABLE KEYS */;
INSERT INTO `agent_documents` VALUES ('01a2803a-35bb-7981-bb89-aa13f7c67bd4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a28039-911d-7937-bdea-89882adbe878','01a2803a-3375-77a5-823f-5838046fe3d8','kyc_document','pending',NULL,'2026-12-16 13:30:28','2026-12-16 13:30:28');
/*!40000 ALTER TABLE `agent_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `agent_rates`
--

DROP TABLE IF EXISTS `agent_rates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `agent_rates` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `agent_id` char(36) NOT NULL,
  `rule` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`rule`)),
  `effective_from` date NOT NULL,
  `effective_to` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `agent_rates_company_id_foreign` (`company_id`),
  KEY `agent_rates_agent_id_effective_from_effective_to_index` (`agent_id`,`effective_from`,`effective_to`),
  CONSTRAINT `agent_rates_agent_id_foreign` FOREIGN KEY (`agent_id`) REFERENCES `agents` (`id`) ON DELETE CASCADE,
  CONSTRAINT `agent_rates_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `agent_rates`
--

LOCK TABLES `agent_rates` WRITE;
/*!40000 ALTER TABLE `agent_rates` DISABLE KEYS */;
INSERT INTO `agent_rates` VALUES ('01a27fe9-a60b-78e9-90c5-60514c8315d2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a53b-7c35-a528-e849a82a390e','\"Domestic FIT & Group Packages \\u2014 8% B2B Net Margin \\/ 15-Day Credit\"','2026-11-16','2027-12-16','2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a2803a-3d93-7210-b058-69efd32aaa3e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a28039-911d-7937-bdea-89882adbe878','{\"markup_percent\":12.5}','2026-12-20',NULL,'2026-12-16 13:30:30','2026-12-16 13:30:30'),('01a2811c-c850-716c-ba87-84606c896d81','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a2811c-bb5a-747a-8880-3e01d34fbc77','{\"markup_percent\":7}','2026-12-20',NULL,'2026-12-16 17:37:56','2026-12-16 17:37:56');
/*!40000 ALTER TABLE `agent_rates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `agent_user_links`
--

DROP TABLE IF EXISTS `agent_user_links`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `agent_user_links` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `agent_id` char(36) NOT NULL,
  `portal_role` varchar(40) NOT NULL DEFAULT 'agent_admin',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `agent_user_links_user_id_agent_id_unique` (`user_id`,`agent_id`),
  KEY `agent_user_links_company_id_foreign` (`company_id`),
  KEY `agent_user_links_agent_id_foreign` (`agent_id`),
  CONSTRAINT `agent_user_links_agent_id_foreign` FOREIGN KEY (`agent_id`) REFERENCES `agents` (`id`) ON DELETE CASCADE,
  CONSTRAINT `agent_user_links_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `agent_user_links_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `agent_user_links`
--

LOCK TABLES `agent_user_links` WRITE;
/*!40000 ALTER TABLE `agent_user_links` DISABLE KEYS */;
INSERT INTO `agent_user_links` VALUES ('01a27fe9-a603-7cac-b6af-9648eea4d66d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','01a27fe9-a53b-7c35-a528-e849a82a390e','admin','2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a2803a-464f-7733-ac8f-91f3d22bfb0e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a2803a-463c-772b-b2c5-9085541740ca','01a28039-911d-7937-bdea-89882adbe878','agent_admin','2026-12-16 13:30:32','2026-12-16 13:30:32'),('01a2811c-cd47-7041-ab5c-7a4a9d71ef0b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a2811c-cd3d-7978-a9b0-18dd80b2d126','01a2811c-bb5a-747a-8880-3e01d34fbc77','agent_admin','2026-12-16 17:37:58','2026-12-16 17:37:58');
/*!40000 ALTER TABLE `agent_user_links` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `agents`
--

DROP TABLE IF EXISTS `agents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `agents` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `agent_code` varchar(40) NOT NULL,
  `legal_name` varchar(200) NOT NULL,
  `trading_name` varchar(200) NOT NULL,
  `contact_name` varchar(150) NOT NULL,
  `mobile` varchar(20) NOT NULL,
  `email` varchar(191) NOT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `pin` varchar(10) DEFAULT NULL,
  `pan` varchar(10) DEFAULT NULL,
  `gstin` varchar(15) DEFAULT NULL,
  `category` varchar(60) NOT NULL DEFAULT 'retail',
  `negotiated_rate` decimal(5,2) NOT NULL DEFAULT 0.00,
  `commission` decimal(5,2) NOT NULL DEFAULT 0.00,
  `credit_limit` decimal(14,2) NOT NULL DEFAULT 0.00,
  `credit_days` int(10) unsigned NOT NULL DEFAULT 0,
  `kyc_status` varchar(30) NOT NULL DEFAULT 'pending',
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `agents_company_id_agent_code_unique` (`company_id`,`agent_code`),
  UNIQUE KEY `agents_gstin_unique` (`gstin`),
  KEY `agents_company_id_status_index` (`company_id`,`status`),
  CONSTRAINT `agents_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `agents`
--

LOCK TABLES `agents` WRITE;
/*!40000 ALTER TABLE `agents` DISABLE KEYS */;
INSERT INTO `agents` VALUES ('01a27fe9-a53b-7c35-a528-e849a82a390e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','AGT-DEMO-01','Horizon Travels Pvt Ltd','Horizon Travels','Vikram Joshi','9876543214','agent@justtours.in',NULL,NULL,NULL,NULL,NULL,NULL,'retail',0.00,0.00,250000.00,15,'approved','active','2026-12-16 12:02:28','2026-12-16 13:36:17',NULL),('01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','AGT-DEMO-02','53 Take Off Pvt Ltd','53 Take Off Pvt Ltd','Mahesh Kumar Raghava','+919888664564','ops@53takeoff.in',NULL,NULL,NULL,NULL,NULL,'08AABCU9603R1ZM','retail',0.00,0.00,400000.00,15,'approved','active','2026-12-16 12:02:29','2026-12-16 13:36:31',NULL),('01a27fe9-a9a3-7097-8834-4c92b1a71db0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','AGT-DEMO-03','Travel Junky Holidays LLP','Travel Junky','Sana Mir','+919811442233','bookings@traveljunky.in',NULL,'india','Uttar Pradesh','230934','GAQPM2348M','08AABCU9603R1Z2','retail',0.00,0.00,300000.00,10,'verified','active','2026-12-16 12:02:29','2026-12-16 13:36:09',NULL),('01a28039-911d-7937-bdea-89882adbe878','01a27fe9-9079-7bc2-8dec-dc66361d4a78','AGT-QA-01','QA Partner Travels Pvt Ltd','QA Partner Travels','Rohan QA','+919876501234','qa-agent@example.com',NULL,'New Delhi','Delhi','110001','ABCDE1234F','07ABCDE1234F1Z5','corporate',5.00,2.50,200000.00,15,'verified','active','2026-12-16 13:29:46','2026-12-16 13:35:30','2026-12-16 13:35:30'),('01a2811c-bb5a-747a-8880-3e01d34fbc77','01a27fe9-9079-7bc2-8dec-dc66361d4a78','AGT-CHK-7926','Test Agency 7926 Pvt Ltd','Test Agency 7926','Test Contact','+919876547926','test7926@agency.in',NULL,'Jaipur','Rajasthan',NULL,NULL,NULL,'retail',0.00,0.00,50000.00,15,'approved','blocked','2026-12-16 17:37:53','2026-12-16 17:37:59','2026-12-16 17:37:59');
/*!40000 ALTER TABLE `agents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ai_business_card_scans`
--

DROP TABLE IF EXISTS `ai_business_card_scans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `ai_business_card_scans` (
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ai_business_card_scans`
--

LOCK TABLES `ai_business_card_scans` WRITE;
/*!40000 ALTER TABLE `ai_business_card_scans` DISABLE KEYS */;
/*!40000 ALTER TABLE `ai_business_card_scans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ai_document_jobs`
--

DROP TABLE IF EXISTS `ai_document_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `ai_document_jobs` (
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ai_document_jobs`
--

LOCK TABLES `ai_document_jobs` WRITE;
/*!40000 ALTER TABLE `ai_document_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `ai_document_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ai_usage_logs`
--

DROP TABLE IF EXISTS `ai_usage_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `ai_usage_logs` (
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ai_usage_logs`
--

LOCK TABLES `ai_usage_logs` WRITE;
/*!40000 ALTER TABLE `ai_usage_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `ai_usage_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `approval_limits`
--

DROP TABLE IF EXISTS `approval_limits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `approval_limits` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `role_id` char(36) DEFAULT NULL,
  `employee_id` char(36) DEFAULT NULL,
  `module` varchar(60) NOT NULL,
  `max_discount_percent` decimal(5,2) NOT NULL DEFAULT 0.00,
  `max_discount_amount` decimal(14,2) NOT NULL DEFAULT 0.00,
  `credit_override_limit` decimal(14,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `approval_limits_role_id_foreign` (`role_id`),
  KEY `approval_limits_employee_id_foreign` (`employee_id`),
  KEY `approval_limits_company_id_module_index` (`company_id`,`module`),
  CONSTRAINT `approval_limits_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `approval_limits_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  CONSTRAINT `approval_limits_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `approval_limits`
--

LOCK TABLES `approval_limits` WRITE;
/*!40000 ALTER TABLE `approval_limits` DISABLE KEYS */;
INSERT INTO `approval_limits` VALUES ('01a27fe9-abea-7010-a2d5-fae15ce0df2a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-970a-749b-863a-aefd0189b61b',NULL,'quotations',10.00,5000.00,25000.00,'2026-12-16 12:02:30','2026-12-16 12:02:30');
/*!40000 ALTER TABLE `approval_limits` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `approvals`
--

DROP TABLE IF EXISTS `approvals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `approvals` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `entity_type` varchar(80) NOT NULL,
  `entity_id` char(36) NOT NULL,
  `requested_by` char(36) NOT NULL,
  `approver_id` char(36) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `remarks` text DEFAULT NULL,
  `decided_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `approvals_company_id_foreign` (`company_id`),
  KEY `approvals_requested_by_foreign` (`requested_by`),
  KEY `approvals_approver_id_foreign` (`approver_id`),
  KEY `approvals_entity_type_entity_id_index` (`entity_type`,`entity_id`),
  KEY `approvals_status_approver_id_index` (`status`,`approver_id`),
  CONSTRAINT `approvals_approver_id_foreign` FOREIGN KEY (`approver_id`) REFERENCES `users` (`id`),
  CONSTRAINT `approvals_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `approvals_requested_by_foreign` FOREIGN KEY (`requested_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `approvals`
--

LOCK TABLES `approvals` WRITE;
/*!40000 ALTER TABLE `approvals` DISABLE KEYS */;
INSERT INTO `approvals` VALUES ('01a28053-b7ce-75ef-b137-79783a4174bd','01a27fe9-9079-7bc2-8dec-dc66361d4a78','vendor_bank_change','01a28052-e680-7b33-9ac1-0c654894ae60','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'pending','Vendor bank details change pending second-person verification',NULL,'2026-12-16 13:58:19','2026-12-16 13:58:19');
/*!40000 ALTER TABLE `approvals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `attendance` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `employee_id` char(36) NOT NULL,
  `attendance_date` date NOT NULL,
  `status` varchar(20) NOT NULL,
  `remarks` varchar(255) DEFAULT NULL,
  `marked_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `attendance_employee_id_attendance_date_unique` (`employee_id`,`attendance_date`),
  KEY `attendance_company_id_index` (`company_id`),
  KEY `attendance_employee_id_index` (`employee_id`),
  KEY `attendance_attendance_date_index` (`attendance_date`),
  CONSTRAINT `attendance_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES ('01a27fe9-abf0-7395-af80-99b619d34b49','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a3a1-7014-9577-2b7077bf27ed','2026-12-16','present','Checked in on time','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:02:30','2026-12-16 12:02:30'),('01a27fe9-abfa-7d58-83fd-e852f8f39f6e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a46f-7558-82a8-9b063740e15f','2026-12-16','present','GST & Settlement desk','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:02:30','2026-12-16 12:02:30');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attribution_rules`
--

DROP TABLE IF EXISTS `attribution_rules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `attribution_rules` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `rule_key` varchar(60) NOT NULL,
  `name` varchar(120) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `config_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`config_json`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `attribution_rules_company_id_rule_key_unique` (`company_id`,`rule_key`),
  KEY `attribution_rules_company_id_index` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attribution_rules`
--

LOCK TABLES `attribution_rules` WRITE;
/*!40000 ALTER TABLE `attribution_rules` DISABLE KEYS */;
INSERT INTO `attribution_rules` VALUES ('01a27fe9-9fcc-74c0-bfde-5d406b26cd7d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','lead_owner_at_conversion','Lead Owner at Conversion',1,'{\"field\":\"lead.owner_user_id\",\"exclude_cancelled\":true}','2026-12-16 12:02:26','2026-12-16 12:02:26');
/*!40000 ALTER TABLE `attribution_rules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `audit_logs` (
  `id` char(36) NOT NULL,
  `company_id` char(36) DEFAULT NULL,
  `actor_id` char(36) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `entity_type` varchar(100) NOT NULL,
  `entity_id` varchar(64) DEFAULT NULL,
  `before_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`before_json`)),
  `after_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`after_json`)),
  `ip` varchar(45) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `request_id` varchar(64) DEFAULT NULL,
  `occurred_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `audit_logs_company_id_index` (`company_id`),
  KEY `audit_logs_actor_id_index` (`actor_id`),
  KEY `audit_logs_action_index` (`action`),
  KEY `audit_logs_entity_type_index` (`entity_type`),
  KEY `audit_logs_entity_id_index` (`entity_id`),
  KEY `audit_logs_occurred_at_index` (`occurred_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES ('01a27fe8-dd13-72a3-a5ce-fe61724ec58b',NULL,NULL,'auth.login_failed','user',NULL,NULL,'{\"identifier\":\"admin@justtours.in\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','ecf6b399-cb32-4f94-affb-f125f23b1280','2026-12-16 12:01:37'),('01a27fe9-236d-7f8d-ac1b-7ae1a4f642a5',NULL,NULL,'auth.login_failed','user',NULL,NULL,'{\"identifier\":\"admin@justtours.in\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','67b19025-cc3b-447a-a793-df321f0c2e39','2026-12-16 12:01:55'),('01a27fe9-69bb-70a7-b7f0-e7934fbf8e92',NULL,NULL,'auth.login_failed','user',NULL,NULL,'{\"identifier\":\"admin@justtours.in\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','0742a937-15f7-4b14-b509-6c8e62cac999','2026-12-16 12:02:13'),('01a27fe9-6c29-7f53-bb97-2993dd666fce',NULL,NULL,'auth.login_failed','user',NULL,NULL,'{\"identifier\":\"admin@justtours.in\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','260a0199-64d3-473c-b8b0-99cc56d1b228','2026-12-16 12:02:13'),('01a27fe9-7e2f-70ed-b2f0-fe89e767f628',NULL,NULL,'auth.login_failed','user',NULL,NULL,'{\"identifier\":\"admin@justtours.in\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','1ccebc39-a72e-4545-8d42-f03f67344764','2026-12-16 12:02:18'),('01a27fea-0cb2-7887-9fa0-3569fdcaf703','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','c2f4b099-9ddc-40b0-b406-3cd6ee24c753','2026-12-16 12:02:54'),('01a27fee-d700-7358-aca6-e67281f5885d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','347b2813-5ea3-4d01-8ecb-762f0fd96229','2026-12-16 12:08:08'),('01a27fef-4bbc-71ef-866f-dc810d857512','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.update','package','01a27fe9-a9de-7c04-86a3-24e3533d70ff','{\"id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-KSH-4N5D\",\"name\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"category\":\"domestic\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"active\",\"markup\":\"7875.00\",\"discount\":\"0.00\",\"commission\":\"1500.00\",\"selling_price\":\"28325.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\",\"deleted_at\":null}','{\"id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-KSH-4N5D\",\"name\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"category\":\"domestic\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"draft\",\"markup\":\"7875.00\",\"discount\":\"0.00\",\"commission\":\"1500.00\",\"selling_price\":\"28325.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:38:38.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','582ff186-5cfe-466a-9db0-9b1e650248fb','2026-12-16 12:08:38'),('01a27fef-51e2-7de7-89cf-7d4f012b650b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.update','package','01a27fe9-a9de-7c04-86a3-24e3533d70ff','{\"id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-KSH-4N5D\",\"name\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"category\":\"domestic\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"draft\",\"markup\":\"7875.00\",\"discount\":\"0.00\",\"commission\":\"1500.00\",\"selling_price\":\"28325.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:38:38.000000Z\",\"deleted_at\":null}','{\"id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-KSH-4N5D\",\"name\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"category\":\"domestic\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"active\",\"markup\":\"7875.00\",\"discount\":\"0.00\",\"commission\":\"1500.00\",\"selling_price\":\"28325.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:38:40.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','f9a21657-3ec1-446b-ae69-be65612bb223','2026-12-16 12:08:40'),('01a27fef-8ee8-71ce-b9c6-2e2b7291930f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.update','package','01a27fe9-a9de-7c04-86a3-24e3533d70ff','{\"id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-KSH-4N5D\",\"name\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"category\":\"domestic\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"active\",\"markup\":\"7875.00\",\"discount\":\"0.00\",\"commission\":\"1500.00\",\"selling_price\":\"28325.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:38:40.000000Z\",\"deleted_at\":null}','{\"id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-KSH-4N5D\",\"name\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"category\":\"domestic\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"active\",\"markup\":\"7875.00\",\"discount\":\"0.00\",\"commission\":\"1500.00\",\"selling_price\":\"28325.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:38:40.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','afb7c7af-c829-4df0-b529-069deac43a1c','2026-12-16 12:08:55'),('01a27fef-95ab-76d0-9f72-99f706cf5f78','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.day_add','package_day','01a27fef-959f-7d70-bf70-79852a054f28',NULL,'{\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"day_no\":6,\"destination_id\":\"01a27fe9-a988-71fb-b2a9-483b1cf6c841\",\"hotel_id\":\"01a27fe9-a9ad-70b0-b550-9aa8e0711c1d\",\"title\":\"Srinagar - Pahalgam Transfer (QA)\",\"sightseeing\":\"Mughal Gardens \\/ Boulevard\",\"meals\":\"Dinner\",\"transport\":\"Private Sedan Cab\",\"description\":\"Arrive Srinagar Airport and transfer to Pahalgam via saffron fields and apple orchards. Overnight in Pahalgam.\",\"id\":\"01a27fef-959f-7d70-bf70-79852a054f28\",\"updated_at\":\"2026-12-16T17:38:57.000000Z\",\"created_at\":\"2026-12-16T17:38:57.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','9260a3d5-7419-4df2-b043-74ce37ffafe6','2026-12-16 12:08:57'),('01a27fef-a31c-7dae-85b9-766e475e430e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.day_update','package_day','01a27fe9-a9e7-778d-96eb-424c0bac58c9',NULL,'{\"id\":\"01a27fe9-a9e7-778d-96eb-424c0bac58c9\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"day_no\":1,\"destination_id\":\"01a27fe9-a988-71fb-b2a9-483b1cf6c841\",\"hotel_id\":\"01a27fe9-a9ad-70b0-b550-9aa8e0711c1d\",\"title\":\"Srinagar - Pahalgam Transfer\",\"sightseeing\":\"Mughal Gardens \\/ Boulevard\",\"activities\":null,\"meals\":\"Dinner\",\"transport\":\"Private Sedan Cab\",\"description\":\"Arrive Srinagar Airport and transfer to Pahalgam via saffron fields and apple orchards. Overnight in Pahalgam.\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','929a7f54-3ac1-4680-aa1b-c01975fc1474','2026-12-16 12:09:01'),('01a27ff0-2805-7722-a4f2-40b51b69dde5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.day_delete','package_day','01a27fef-959f-7d70-bf70-79852a054f28',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','3f081391-1ca2-4a81-9e15-965103a3d6bb','2026-12-16 12:09:35'),('01a27ff0-7d30-7c1c-bc2c-024918b9be0e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.day_update','package_day','01a27fe9-a9e7-778d-96eb-424c0bac58c9',NULL,'{\"id\":\"01a27fe9-a9e7-778d-96eb-424c0bac58c9\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"day_no\":1,\"destination_id\":\"01a27fe9-a988-71fb-b2a9-483b1cf6c841\",\"hotel_id\":\"01a27fe9-a9ad-70b0-b550-9aa8e0711c1d\",\"title\":\"Srinagar - Pahalgam Transfer (QA)\",\"sightseeing\":\"Mughal Gardens \\/ Boulevard\",\"activities\":null,\"meals\":\"Dinner\",\"transport\":\"Private Sedan Cab\",\"description\":\"Arrive Srinagar Airport and transfer to Pahalgam via saffron fields and apple orchards. Overnight in Pahalgam.\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:39:56.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','a605df3d-8a6a-4d22-b69c-52a90e4986cb','2026-12-16 12:09:56'),('01a27ff1-1769-7785-bf7c-1893c190c5d9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.day_update','package_day','01a27fe9-a9e7-778d-96eb-424c0bac58c9',NULL,'{\"id\":\"01a27fe9-a9e7-778d-96eb-424c0bac58c9\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"day_no\":1,\"destination_id\":\"01a27fe9-a988-71fb-b2a9-483b1cf6c841\",\"hotel_id\":\"01a27fe9-a9ad-70b0-b550-9aa8e0711c1d\",\"title\":\"Srinagar - Pahalgam Transfer\",\"sightseeing\":\"Mughal Gardens \\/ Boulevard\",\"activities\":null,\"meals\":\"Dinner\",\"transport\":\"Private Sedan Cab\",\"description\":\"Arrive Srinagar Airport and transfer to Pahalgam via saffron fields and apple orchards. Overnight in Pahalgam.\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:40:36.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','d1f6b07a-013a-4832-8628-13b0381c9842','2026-12-16 12:10:36'),('01a27ff1-1be0-72d0-a5b6-2bc56e547a02','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.days_reorder','package','01a27fe9-a9de-7c04-86a3-24e3533d70ff',NULL,'{\"day_ids\":[\"01a27fe9-a9e9-7ac8-ab98-375418102362\",\"01a27fe9-a9e7-778d-96eb-424c0bac58c9\",\"01a27fe9-a9eb-72cc-80d3-ef10287cadb6\",\"01a27fe9-a9ed-70e9-827c-dd258515b628\",\"01a27fe9-a9ee-7785-a1f8-c2cfc47d32c5\"]}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2d3414e7-6d2c-4cc0-8114-0e1efa86e733','2026-12-16 12:10:37'),('01a27ff1-62f7-77e7-abf9-80196e80503e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.days_reorder','package','01a27fe9-a9de-7c04-86a3-24e3533d70ff',NULL,'{\"day_ids\":[\"01a27fe9-a9e7-778d-96eb-424c0bac58c9\",\"01a27fe9-a9e9-7ac8-ab98-375418102362\",\"01a27fe9-a9eb-72cc-80d3-ef10287cadb6\",\"01a27fe9-a9ed-70e9-827c-dd258515b628\",\"01a27fe9-a9ee-7785-a1f8-c2cfc47d32c5\"]}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','35612ddb-8658-4a57-8314-e3ff4279d208','2026-12-16 12:10:55'),('01a27ff1-6fde-7cd9-b3ff-15ca1dcd3fe0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.day_add','package_day','01a27ff1-6fd9-7e1c-aaf0-1313eb7f8a21',NULL,'{\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"day_no\":6,\"destination_id\":null,\"hotel_id\":null,\"title\":\"QA Temp Day 6\",\"sightseeing\":null,\"meals\":\"Breakfast & Dinner\",\"transport\":\"Private Sedan Cab\",\"description\":null,\"id\":\"01a27ff1-6fd9-7e1c-aaf0-1313eb7f8a21\",\"updated_at\":\"2026-12-16T17:40:58.000000Z\",\"created_at\":\"2026-12-16T17:40:58.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','d10e7efe-23f9-4acc-b6ff-eb80842e5d6b','2026-12-16 12:10:58'),('01a27ff1-7eb0-7862-9e1b-389cd3c0fa50','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.day_delete','package_day','01a27ff1-6fd9-7e1c-aaf0-1313eb7f8a21',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','3c97fcbd-4acf-4ba3-9a6f-514772fc1b08','2026-12-16 12:11:02'),('01a27ff1-9373-7b6c-a5f3-8818002e1caa','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.cost_delete','package_service','01a27fe9-a9f7-797c-99f4-c95018299b3e',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','35c8e982-bbc3-4cb7-8f63-860ad9221bda','2026-12-16 12:11:08'),('01a27ff1-9d69-73eb-a26e-eaaa2c64bfb4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.cost_delete','package_service','01a27fe9-a9f9-70e9-9bfd-fe9ee4c52424',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','b83515cf-6377-44a9-b90f-00245d47be3b','2026-12-16 12:11:10'),('01a27ff1-ad4a-78f5-9019-ba3aadce414e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.cost_delete','package_service','01a27fe9-a9fb-7ff7-84b7-477c5061b5b2',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','27c980b6-1d38-4283-8ce2-7f321e360e45','2026-12-16 12:11:14'),('01a27ff1-b2c9-74dd-b0a3-0272268bd487','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.cost_add','package_service','01a27ff1-b2b8-78b8-9869-fb5d6d3703b5',NULL,'{\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"service_type\":\"activity\",\"vendor_id\":null,\"tax_code_id\":null,\"description\":\"Test Shikara\",\"quantity\":\"1.00\",\"unit\":\"room\",\"nights_days\":1,\"unit_cost\":\"500.00\",\"total_cost\":\"500.00\",\"id\":\"01a27ff1-b2b8-78b8-9869-fb5d6d3703b5\",\"updated_at\":\"2026-12-16T17:41:16.000000Z\",\"created_at\":\"2026-12-16T17:41:16.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','21e793fa-73ea-4f13-96fc-2a3f9027ce8d','2026-12-16 12:11:16'),('01a27ff1-debb-7ad9-863f-41ceb743ae0f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.delete','package','01a27fe9-a9de-7c04-86a3-24e3533d70ff','{\"id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-KSH-4N5D\",\"name\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"category\":\"domestic\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"active\",\"markup\":\"7875.00\",\"discount\":\"0.00\",\"commission\":\"1500.00\",\"selling_price\":\"14375.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:41:16.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','ab1f7fca-402f-463d-b39b-3c3738287407','2026-12-16 12:11:27'),('01a27ff2-06d4-78f5-a66a-26deb1d18f7b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.delete','package','01a27fe9-a9e1-767e-b6de-ea90718da705','{\"id\":\"01a27fe9-a9e1-767e-b6de-ea90718da705\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-KER-5N6D\",\"name\":\"Kerala Munnar & Alleppey Houseboat 5N\\/6D\",\"category\":\"domestic\",\"duration_days\":6,\"duration_nights\":5,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"active\",\"markup\":\"9500.00\",\"discount\":\"0.00\",\"commission\":\"2000.00\",\"selling_price\":\"42500.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','8e84bb54-fe40-4b20-bc14-66ad92783d4f','2026-12-16 12:11:37'),('01a27ff3-1334-7eb0-bbb9-e13302e9340d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.clone','package','01a27ff3-131b-70c4-98be-ae727fa7c883','{\"source_id\":\"01a27fe9-aa12-7bce-a780-c849b58c730b\"}','{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-DXB-4N5D-C46\",\"name\":\"Dubai Super Saver + Burj Khalifa & Safari 4N\\/5D (Copy)\",\"category\":\"international\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"CP\",\"status\":\"draft\",\"markup\":\"14500.00\",\"discount\":\"2000.00\",\"commission\":\"3500.00\",\"selling_price\":\"60000.00\",\"approval_status\":\"pending\",\"deleted_at\":null,\"id\":\"01a27ff3-131b-70c4-98be-ae727fa7c883\",\"updated_at\":\"2026-12-16T17:42:46.000000Z\",\"created_at\":\"2026-12-16T17:42:46.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','8d146ac2-5762-4034-94c5-9d73b50a768d','2026-12-16 12:12:46'),('01a27ff3-2976-7fdf-a4ae-f7679866750c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.clone','package','01a27ff3-2961-7200-b2eb-ca982d3fea29','{\"source_id\":\"01a27ff3-131b-70c4-98be-ae727fa7c883\"}','{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-DXB-4N5D-C46-C25\",\"name\":\"Dubai Super Saver + Burj Khalifa & Safari 4N\\/5D (Copy) (Copy)\",\"category\":\"international\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"CP\",\"status\":\"draft\",\"markup\":\"14500.00\",\"discount\":\"2000.00\",\"commission\":\"3500.00\",\"selling_price\":\"60000.00\",\"approval_status\":\"pending\",\"deleted_at\":null,\"id\":\"01a27ff3-2961-7200-b2eb-ca982d3fea29\",\"updated_at\":\"2026-12-16T17:42:52.000000Z\",\"created_at\":\"2026-12-16T17:42:52.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','df8dfc0d-495d-4629-84ea-d232b664e870','2026-12-16 12:12:52'),('01a27ff3-6298-79f7-8868-d108ebe17005','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.delete','package','01a27fe9-aa35-7224-92bb-e7da3ccff093','{\"id\":\"01a27fe9-aa35-7224-92bb-e7da3ccff093\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-BAL-6N7D\",\"name\":\"Bali Kuta + Ubud Pool Villa Luxury Escape 6N\\/7D\",\"category\":\"international\",\"duration_days\":7,\"duration_nights\":6,\"hotel_category\":\"5_star\",\"meal_plan\":\"MAP\",\"status\":\"active\",\"markup\":\"18000.00\",\"discount\":\"2500.00\",\"commission\":\"4500.00\",\"selling_price\":\"84100.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','6ccb9741-b74a-4486-9e08-2467fb74a753','2026-12-16 12:13:06'),('01a27ff3-8838-767e-a0fb-73d7c5bee8b0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.delete','package','01a27fe9-aa22-7ef9-b448-86ee46d60dfd','{\"id\":\"01a27fe9-aa22-7ef9-b448-86ee46d60dfd\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-GOA-3N4D\",\"name\":\"Goa North & South Beach Resort Getaway 3N\\/4D\",\"category\":\"domestic\",\"duration_days\":4,\"duration_nights\":3,\"hotel_category\":\"4_star\",\"meal_plan\":\"CP\",\"status\":\"active\",\"markup\":\"4200.00\",\"discount\":\"500.00\",\"commission\":\"1200.00\",\"selling_price\":\"18000.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','7b02aaa5-2b52-46ea-a851-69454f6a4596','2026-12-16 12:13:16'),('01a27ff3-8d00-708b-a2aa-5196c75e9526','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.create','package','01a27ff3-8cf8-7d37-a1ad-a96ad70ff6ef',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-TEST-99\",\"name\":\"QA Test Package 3N\\/4D\",\"category\":\"domestic\",\"duration_days\":4,\"duration_nights\":3,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"draft\",\"approval_status\":\"pending\",\"id\":\"01a27ff3-8cf8-7d37-a1ad-a96ad70ff6ef\",\"updated_at\":\"2026-12-16T17:43:17.000000Z\",\"created_at\":\"2026-12-16T17:43:17.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','cbc0f117-252d-43ae-b0f2-2b8b6d5a7c69','2026-12-16 12:13:17'),('01a27ff3-af73-7599-bf92-9481d2845f76','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.delete','package','01a27fe9-aa12-7bce-a780-c849b58c730b','{\"id\":\"01a27fe9-aa12-7bce-a780-c849b58c730b\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-DXB-4N5D\",\"name\":\"Dubai Super Saver + Burj Khalifa & Safari 4N\\/5D\",\"category\":\"international\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"CP\",\"status\":\"active\",\"markup\":\"14500.00\",\"discount\":\"2000.00\",\"commission\":\"3500.00\",\"selling_price\":\"60000.00\",\"approval_status\":\"approved\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','bce654b1-9540-41c5-ad48-c41687cde4d0','2026-12-16 12:13:26'),('01a27ff3-b7aa-749f-80be-3da3151727bc','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.delete','package','01a27ff3-8cf8-7d37-a1ad-a96ad70ff6ef','{\"id\":\"01a27ff3-8cf8-7d37-a1ad-a96ad70ff6ef\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-TEST-99\",\"name\":\"QA Test Package 3N\\/4D\",\"category\":\"domestic\",\"duration_days\":4,\"duration_nights\":3,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"draft\",\"markup\":\"0.00\",\"discount\":\"0.00\",\"commission\":\"0.00\",\"selling_price\":\"0.00\",\"approval_status\":\"pending\",\"created_at\":\"2026-12-16T17:43:17.000000Z\",\"updated_at\":\"2026-12-16T17:43:17.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','02e21140-cc7b-456f-86af-69e4cd5bf3a2','2026-12-16 12:13:28'),('01a27ff3-e700-79a9-b118-ce0ab95e5cb5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.clone','package','01a27ff3-e6e7-70e1-8bb9-eabbf2a66036','{\"source_id\":\"01a27ff3-2961-7200-b2eb-ca982d3fea29\"}','{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-DXB-4N5D-C46-C25-C11\",\"name\":\"Dubai Super Saver + Burj Khalifa & Safari 4N\\/5D (Copy) (Copy) (Copy)\",\"category\":\"international\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"CP\",\"status\":\"draft\",\"markup\":\"14500.00\",\"discount\":\"2000.00\",\"commission\":\"3500.00\",\"selling_price\":\"60000.00\",\"approval_status\":\"pending\",\"deleted_at\":null,\"id\":\"01a27ff3-e6e7-70e1-8bb9-eabbf2a66036\",\"updated_at\":\"2026-12-16T17:43:40.000000Z\",\"created_at\":\"2026-12-16T17:43:40.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','91648777-55e0-4278-8873-f98af9411324','2026-12-16 12:13:40'),('01a27ff4-1061-75d2-ab11-c69bf5a34eb7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.delete','package','01a27ff3-e6e7-70e1-8bb9-eabbf2a66036','{\"id\":\"01a27ff3-e6e7-70e1-8bb9-eabbf2a66036\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-DXB-4N5D-C46-C25-C11\",\"name\":\"Dubai Super Saver + Burj Khalifa & Safari 4N\\/5D (Copy) (Copy) (Copy)\",\"category\":\"international\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"CP\",\"status\":\"draft\",\"markup\":\"14500.00\",\"discount\":\"2000.00\",\"commission\":\"3500.00\",\"selling_price\":\"60000.00\",\"approval_status\":\"pending\",\"created_at\":\"2026-12-16T17:43:40.000000Z\",\"updated_at\":\"2026-12-16T17:43:40.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','86c34a48-5fbe-4e8c-87b4-a7a229af77fc','2026-12-16 12:13:51'),('01a27ff6-fffc-7c51-8ca2-b9a8760c8ab1','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.cost_add','package_service','01a27ff6-ffea-747a-95fc-6609dd9d5986',NULL,'{\"package_id\":\"01a27ff3-131b-70c4-98be-ae727fa7c883\",\"service_type\":\"activity\",\"vendor_id\":null,\"tax_code_id\":null,\"description\":\"Gondola Phase 1 QA\",\"quantity\":\"2.00\",\"unit\":\"room\",\"nights_days\":1,\"unit_cost\":\"1500.00\",\"total_cost\":\"3000.00\",\"id\":\"01a27ff6-ffea-747a-95fc-6609dd9d5986\",\"updated_at\":\"2026-12-16T17:47:03.000000Z\",\"created_at\":\"2026-12-16T17:47:03.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','84546b42-5564-453c-9cd4-033ffce0e45d','2026-12-16 12:17:03'),('01a27ff7-7ed8-7845-af37-a321ba612200','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.cost_update','package_service','01a27ff6-ffea-747a-95fc-6609dd9d5986',NULL,'{\"id\":\"01a27ff6-ffea-747a-95fc-6609dd9d5986\",\"package_id\":\"01a27ff3-131b-70c4-98be-ae727fa7c883\",\"service_type\":\"activity\",\"vendor_id\":null,\"description\":\"Gondola Phase 1 QA\",\"quantity\":\"2.00\",\"unit\":\"room\",\"nights_days\":1,\"unit_cost\":\"1800.00\",\"tax_code_id\":null,\"taxable_treatment\":\"standard\",\"total_cost\":\"3600.00\",\"created_at\":\"2026-12-16T17:47:03.000000Z\",\"updated_at\":\"2026-12-16T17:47:36.000000Z\",\"package\":{\"id\":\"01a27ff3-131b-70c4-98be-ae727fa7c883\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-DXB-4N5D-C46\",\"name\":\"Dubai Super Saver + Burj Khalifa & Safari 4N\\/5D (Copy)\",\"category\":\"international\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"CP\",\"status\":\"draft\",\"markup\":\"14500.00\",\"discount\":\"2000.00\",\"commission\":\"3500.00\",\"selling_price\":\"63000.00\",\"approval_status\":\"pending\",\"created_at\":\"2026-12-16T17:42:46.000000Z\",\"updated_at\":\"2026-12-16T17:47:03.000000Z\",\"deleted_at\":null}}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','33bb70df-8f3e-4350-a1c9-0a00ed807827','2026-12-16 12:17:36'),('01a27ff7-dc6b-7408-bb36-9aa09393ec90','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.cost_delete','package_service','01a27ff6-ffea-747a-95fc-6609dd9d5986',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','7f28f1ee-d2f8-4e17-bf73-f463e7918e55','2026-12-16 12:17:59'),('01a27ff8-4146-730a-b3be-437185eef497','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.create','package','01a27ff8-4141-7a72-8290-7ed561f52f4d',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-QA-TEMP\",\"name\":\"QA Temp Package\",\"category\":\"domestic\",\"duration_days\":3,\"duration_nights\":2,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"draft\",\"approval_status\":\"pending\",\"id\":\"01a27ff8-4141-7a72-8290-7ed561f52f4d\",\"updated_at\":\"2026-12-16T17:48:25.000000Z\",\"created_at\":\"2026-12-16T17:48:25.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','5129c6c4-a54c-4d37-9f65-bc79d01b3a3e','2026-12-16 12:18:25'),('01a27ff8-6879-768b-aaa0-8257f5a8421a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.delete','package','01a27ff8-4141-7a72-8290-7ed561f52f4d','{\"id\":\"01a27ff8-4141-7a72-8290-7ed561f52f4d\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-QA-TEMP\",\"name\":\"QA Temp Package\",\"category\":\"domestic\",\"duration_days\":3,\"duration_nights\":2,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"draft\",\"markup\":\"0.00\",\"discount\":\"0.00\",\"commission\":\"0.00\",\"selling_price\":\"0.00\",\"approval_status\":\"pending\",\"created_at\":\"2026-12-16T17:48:25.000000Z\",\"updated_at\":\"2026-12-16T17:48:25.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','82381599-e96b-48fc-9840-445dfc8f5c5c','2026-12-16 12:18:35'),('01a27ff9-504a-7753-bf42-0b0c601631a9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.delete','package','01a27ff3-2961-7200-b2eb-ca982d3fea29','{\"id\":\"01a27ff3-2961-7200-b2eb-ca982d3fea29\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-DXB-4N5D-C46-C25\",\"name\":\"Dubai Super Saver + Burj Khalifa & Safari 4N\\/5D (Copy) (Copy)\",\"category\":\"international\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"CP\",\"status\":\"draft\",\"markup\":\"14500.00\",\"discount\":\"2000.00\",\"commission\":\"3500.00\",\"selling_price\":\"60000.00\",\"approval_status\":\"pending\",\"created_at\":\"2026-12-16T17:42:52.000000Z\",\"updated_at\":\"2026-12-16T17:42:52.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','c406ef89-85a5-42ce-aa1b-34fde8008f33','2026-12-16 12:19:35'),('01a27ff9-6b7c-71b2-ae3d-fa0f8dd4686d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.delete','package','01a27ff3-131b-70c4-98be-ae727fa7c883','{\"id\":\"01a27ff3-131b-70c4-98be-ae727fa7c883\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-DXB-4N5D-C46\",\"name\":\"Dubai Super Saver + Burj Khalifa & Safari 4N\\/5D (Copy)\",\"category\":\"international\",\"duration_days\":5,\"duration_nights\":4,\"hotel_category\":\"4_star\",\"meal_plan\":\"CP\",\"status\":\"draft\",\"markup\":\"14500.00\",\"discount\":\"2000.00\",\"commission\":\"3500.00\",\"selling_price\":\"60000.00\",\"approval_status\":\"pending\",\"created_at\":\"2026-12-16T17:42:46.000000Z\",\"updated_at\":\"2026-12-16T17:47:59.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','cf99d6e6-e4ad-4475-9de2-a64e3fee5da9','2026-12-16 12:19:42'),('01a27ff9-e22a-7178-ad8c-3636d0838058','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','package.create','package','01a27ff9-e223-7b8d-a31b-9e9d79eacd83',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"package_code\":\"PKG-GOA\",\"name\":\"goa-loyal\",\"category\":\"domestic\",\"duration_days\":4,\"duration_nights\":3,\"hotel_category\":\"3_star\",\"meal_plan\":\"EP\",\"status\":\"draft\",\"approval_status\":\"pending\",\"id\":\"01a27ff9-e223-7b8d-a31b-9e9d79eacd83\",\"updated_at\":\"2026-12-16T17:50:12.000000Z\",\"created_at\":\"2026-12-16T17:50:12.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','39450ba3-ad17-4ba2-ac6d-43477961ef90','2026-12-16 12:20:12'),('01a27fff-aff9-70a3-bc67-2714ca06b124','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a27fff-afe3-720c-8144-be39d97541d5',NULL,'{\"channel\":\"email\",\"recipient\":\"bookings@traveljunky.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','178fae99-71f0-4e58-95b6-6c0c15ffb576','2026-12-16 12:26:32'),('01a27fff-b005-785a-ae2e-6026e2522cfd','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,'{\"channel\":\"email\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','178fae99-71f0-4e58-95b6-6c0c15ffb576','2026-12-16 12:26:32'),('01a27fff-b4f7-79a9-89cf-4bc49a0c9736','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a27fff-b4eb-77df-ba45-c7cff5011a2f',NULL,'{\"channel\":\"whatsapp\",\"recipient\":\"bookings@traveljunky.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','b1d3041b-6f3a-4b9d-b4d4-aa54cd9a337e','2026-12-16 12:26:34'),('01a27fff-b501-78b4-aa6b-875871ed4e80','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,'{\"channel\":\"whatsapp\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','b1d3041b-6f3a-4b9d-b4d4-aa54cd9a337e','2026-12-16 12:26:34'),('01a28000-6674-70ed-a80c-df77ad21510d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.create','quotation','01a28000-6660-7410-b24b-d992dd888692',NULL,'{\"id\":\"01a28000-6660-7410-b24b-d992dd888692\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":1,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"0.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"0.00\",\"tax_total\":\"0.00\",\"grand_total\":\"0.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:57:19.000000Z\",\"updated_at\":\"2026-12-16T17:57:19.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','97663a77-a4ec-429f-b793-5f83b58e98c9','2026-12-16 12:27:19'),('01a28000-a14b-7e9f-9636-7d41ff986824','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.revise','quotation','01a28000-a138-79eb-9970-6c771747bfa2',NULL,'{\"revision_no\":2}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','cfd345ce-abc3-4675-a1fa-81d7c9d87a89','2026-12-16 12:27:34'),('01a28000-a89d-74d0-a2c0-217ae0c88f18','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.accept','quotation','01a28000-a138-79eb-9970-6c771747bfa2',NULL,'{\"accepted_revision\":2}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','efab2f93-432a-4f5a-86ab-e0293b9ee79b','2026-12-16 12:27:36'),('01a28000-b052-76ac-b0b9-998c00559485','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.withdraw','quotation','01a28000-a138-79eb-9970-6c771747bfa2',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','4cf4bbd5-af26-4244-aaef-34ed96df1c57','2026-12-16 12:27:38'),('01a28002-276f-709f-9dd9-77db0526f546','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28002-2754-7e4d-b255-5b7719ad052a',NULL,'{\"channel\":\"email\",\"recipient\":\"ops@53takeoff.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','0431e1c3-8b64-4d5f-944a-1b9c92013600','2026-12-16 12:29:14'),('01a28002-2781-7214-9854-55bd0e304d94','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',NULL,'{\"channel\":\"email\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','0431e1c3-8b64-4d5f-944a-1b9c92013600','2026-12-16 12:29:14'),('01a28002-2def-7f1a-9ce3-47ec8f41346c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28002-2ddd-75ef-a13a-f37860139db1',NULL,'{\"channel\":\"whatsapp\",\"recipient\":\"ops@53takeoff.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','122e8e89-b459-4a49-b90c-f00ab7343551','2026-12-16 12:29:16'),('01a28002-2dfd-7c9f-9820-5db789afd41f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',NULL,'{\"channel\":\"whatsapp\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','122e8e89-b459-4a49-b90c-f00ab7343551','2026-12-16 12:29:16'),('01a28002-3118-7ef1-a3e9-b917c9428d19','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28002-3103-7b53-87cd-9dff237450bc',NULL,'{\"channel\":\"whatsapp\",\"recipient\":\"ops@53takeoff.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','ceb1d039-af9c-49a6-9441-98a9ea69d648','2026-12-16 12:29:17'),('01a28002-3124-7c41-b2b9-2d1e71efb1fc','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',NULL,'{\"channel\":\"whatsapp\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','ceb1d039-af9c-49a6-9441-98a9ea69d648','2026-12-16 12:29:17'),('01a28002-32c8-7795-91c2-a50341fb2a83','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.revise','quotation','01a28002-32ad-7753-bd3f-26f2f2fba2fb',NULL,'{\"revision_no\":2}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','6108ef0e-76d4-452f-8bc5-50fa27d91037','2026-12-16 12:29:17'),('01a28002-391f-74b8-bf1a-d7fbcf01e7c4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.accept','quotation','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',NULL,'{\"accepted_revision\":1}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','8769876e-732d-4f42-8d2e-084d0cfa41f8','2026-12-16 12:29:19'),('01a28002-3aa1-73eb-9b42-2686dc3e6e43','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.withdraw','quotation','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','7e869c0e-e408-4f77-ac8a-c51c558eaada','2026-12-16 12:29:19'),('01a28002-6820-7f26-8607-d649c1333ae7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.revise','quotation','01a28002-6807-7ab8-b09d-a5fc5b05d741',NULL,'{\"revision_no\":3}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','e07bb096-722f-41e7-b98c-6cbf41db719a','2026-12-16 12:29:31'),('01a28002-9df0-726e-aba6-e10247abd16b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28002-9dda-7697-858d-2ee4b1f52393',NULL,'{\"channel\":\"email\",\"recipient\":\"ops@53takeoff.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','183d76ee-f89c-4ddc-9af2-75a8582647af','2026-12-16 12:29:44'),('01a28002-9dfd-7def-a31e-6075239c15da','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a28002-6807-7ab8-b09d-a5fc5b05d741',NULL,'{\"channel\":\"email\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','183d76ee-f89c-4ddc-9af2-75a8582647af','2026-12-16 12:29:44'),('01a28002-a44d-79fb-a380-c7f665c4169b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28002-a43e-784d-8fce-390dbcfeb33a',NULL,'{\"channel\":\"whatsapp\",\"recipient\":\"ops@53takeoff.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','ec2a2203-a938-444c-934c-94ea6818bfad','2026-12-16 12:29:46'),('01a28002-a45a-713f-8915-8a832dd3d532','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a28002-6807-7ab8-b09d-a5fc5b05d741',NULL,'{\"channel\":\"whatsapp\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','ec2a2203-a938-444c-934c-94ea6818bfad','2026-12-16 12:29:46'),('01a28003-db42-7160-8ff0-813e70d3597f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28003-db35-71e3-9def-468ecc95c2db',NULL,'{\"channel\":\"email\",\"recipient\":\"customer@justtours.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','4de6d907-4c1a-465d-9510-3fa725cf21cd','2026-12-16 12:31:06'),('01a28003-db49-7872-adab-6b009c5a4bd7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a27fe9-a730-73e3-927a-da79e1aa6b39',NULL,'{\"channel\":\"email\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','4de6d907-4c1a-465d-9510-3fa725cf21cd','2026-12-16 12:31:06'),('01a28003-df9b-752f-a30e-099f1bdc63df','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28003-df8f-7066-8711-0bad218b64ae',NULL,'{\"channel\":\"whatsapp\",\"recipient\":\"customer@justtours.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','c56a6ab1-1db6-4960-b787-7ac34261ebea','2026-12-16 12:31:07'),('01a28003-dfa2-7d16-9757-33e0d99bfc54','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a27fe9-a730-73e3-927a-da79e1aa6b39',NULL,'{\"channel\":\"whatsapp\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','c56a6ab1-1db6-4960-b787-7ac34261ebea','2026-12-16 12:31:07'),('01a28003-e06a-7b99-9a4c-8dceff76610f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.revise','quotation','01a28003-e060-76e9-bdc2-78335fa46ff0',NULL,'{\"revision_no\":2}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','6d68d143-7f0d-4d4b-b469-fba038f6bb3f','2026-12-16 12:31:07'),('01a28004-0538-771e-ad91-5118045e77f3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28004-052b-7483-a69f-10c15028bc7e',NULL,'{\"channel\":\"email\",\"recipient\":\"customer@justtours.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','4a0a5302-d8e2-4411-853e-f68f02520db7','2026-12-16 12:31:16'),('01a28004-053e-7d74-86d6-ed59b904f4ce','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a28003-e060-76e9-bdc2-78335fa46ff0',NULL,'{\"channel\":\"email\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','4a0a5302-d8e2-4411-853e-f68f02520db7','2026-12-16 12:31:16'),('01a28005-278c-7441-af2b-c77ae77728fe','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28005-2779-7fd7-aeb2-182512f471c0',NULL,'{\"channel\":\"email\",\"recipient\":\"customer@justtours.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','64c63866-e68d-4127-ab80-16f808f69f04','2026-12-16 12:32:31'),('01a28005-2798-7a00-bce8-493ec0dcdc07','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a27fe9-ab0a-7a1c-8515-48b1ef384267',NULL,'{\"channel\":\"email\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','64c63866-e68d-4127-ab80-16f808f69f04','2026-12-16 12:32:31'),('01a28005-2d5f-7600-a530-463f90feb7c2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28005-2d4c-72f9-aa99-fe99e56064b5',NULL,'{\"channel\":\"whatsapp\",\"recipient\":\"customer@justtours.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','7dea1e17-2267-46fa-9a85-96ce8630a245','2026-12-16 12:32:32'),('01a28005-2d69-705a-9a06-3a6b3935ec45','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a27fe9-ab0a-7a1c-8515-48b1ef384267',NULL,'{\"channel\":\"whatsapp\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','7dea1e17-2267-46fa-9a85-96ce8630a245','2026-12-16 12:32:32'),('01a28005-34bf-710e-8efa-e659d8b61b06','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.revise','quotation','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,'{\"revision_no\":2}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','8f3d95f0-b4ac-424b-ae6f-dfc9b3fb763d','2026-12-16 12:32:34'),('01a28005-3642-7e41-8ffe-b00505dd771e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.accept','quotation','01a27fe9-ab0a-7a1c-8515-48b1ef384267',NULL,'{\"accepted_revision\":1}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','6ba7f5f1-d990-41ae-aafd-bf69ea64cbf2','2026-12-16 12:32:34'),('01a28005-38f9-749f-bb93-cd4979fd44f0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.withdraw','quotation','01a27fe9-ab0a-7a1c-8515-48b1ef384267',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2e37015c-0683-4266-89eb-4d55ebf90d1a','2026-12-16 12:32:35'),('01a28006-c972-76a3-96e2-656db1da34ca','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.revise','quotation','01a28006-c965-7251-95cc-872d1c3f6d8a',NULL,'{\"revision_no\":3}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','c3e1bdb7-17b4-4f7d-9db1-771c6b95297d','2026-12-16 12:34:18'),('01a28006-f000-7570-bfd6-7a2094e43032','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.withdraw','quotation','01a28006-c965-7251-95cc-872d1c3f6d8a',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','b0180468-92cf-4f9b-b2a7-b456f8a8f580','2026-12-16 12:34:28'),('01a28008-41eb-75c6-b711-8474843019aa','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.revise','quotation','01a28008-41da-76c4-8994-2b2a592fc641',NULL,'{\"revision_no\":4}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','15a4e13b-7372-4ea6-9fff-98df7a9223bf','2026-12-16 12:35:54'),('01a28008-4cb2-751e-aa4a-2abe6dec247f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.withdraw','quotation','01a28008-41da-76c4-8994-2b2a592fc641',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','6859fb4d-fa22-470e-baf2-9e4404fb2202','2026-12-16 12:35:57'),('01a2800e-6181-7db2-9106-7bab5d69e9bb','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.revise','quotation','01a2800e-616e-7cb8-8e1b-afb540c8dd02',NULL,'{\"revision_no\":5}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','cc7d265f-1a30-4da9-b068-afa3a09601a9','2026-12-16 12:42:35'),('01a2800e-7046-7f43-b5bb-2abbd9ea5676','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.submit_approval','quotation','01a2800e-616e-7cb8-8e1b-afb540c8dd02',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','9c381ab9-d7ce-4e34-9bf7-5d634b1444ef','2026-12-16 12:42:39'),('01a2800e-75dc-77df-8bdf-886eeadb0f29','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a2800e-75bf-73ca-b740-8294491d0ae7',NULL,'{\"channel\":\"email\",\"recipient\":\"+919999900000\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','39be681d-7bc2-43ac-a034-d049e7361ea4','2026-12-16 12:42:41'),('01a2800e-75ec-7b3f-b4c9-7e840de248c2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a2800e-616e-7cb8-8e1b-afb540c8dd02',NULL,'{\"channel\":\"email\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','39be681d-7bc2-43ac-a034-d049e7361ea4','2026-12-16 12:42:41'),('01a2800e-7b6f-71d2-8fda-cdce8c48f27e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.accept','quotation','01a2800e-616e-7cb8-8e1b-afb540c8dd02',NULL,'{\"accepted_revision\":5}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','ff446e6c-74ac-4bbf-8c0d-946784b85dec','2026-12-16 12:42:42'),('01a2800e-b117-7fb2-8723-e9e4964e1bfe','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.create','booking','01a2800e-b102-71c2-b8d7-4a7af83c1ab4',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_no\":\"JT\\/BK\\/26-27\\/0001\",\"booking_type\":\"B2C\",\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"quotation_id\":\"01a2800e-616e-7cb8-8e1b-afb540c8dd02\",\"accepted_revision\":5,\"customer_id\":null,\"agent_id\":null,\"booking_date\":\"2026-12-16T00:00:00.000000Z\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax\":{\"adults\":1,\"children\":0,\"infants\":0},\"selling_value\":\"5000.00\",\"discount\":\"0.00\",\"tax\":\"0.00\",\"total\":\"5000.00\",\"advance_required\":\"0.00\",\"advance_received\":\"0.00\",\"balance\":\"5000.00\",\"financial_status\":\"awaiting_advance\",\"operations_status\":\"pending\",\"special_instructions\":null,\"version\":1,\"id\":\"01a2800e-b102-71c2-b8d7-4a7af83c1ab4\",\"updated_at\":\"2026-12-16T18:12:56.000000Z\",\"created_at\":\"2026-12-16T18:12:56.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','5038dc78-7835-469f-bb31-54079caf45ae','2026-12-16 12:42:56'),('01a28010-047c-7b95-b714-81ec85588e1f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.revise','quotation','01a28010-046c-7926-bb8a-63f7c1d7e8ec',NULL,'{\"revision_no\":6}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','8cdb8876-4c01-4238-b0bd-69a0ff88e71f','2026-12-16 12:44:23'),('01a28018-cb42-7ad9-ab3d-df6dec941259','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.confirm','booking','01a2800e-b102-71c2-b8d7-4a7af83c1ab4','{\"operations_status\":\"pending\"}','{\"operations_status\":\"confirmed\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','c9305db1-551f-47be-a408-a920c53a68af','2026-12-16 12:53:58'),('01a28018-d0d3-727a-aaee-6f73675c9b0a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.approve_credit','booking','01a2800e-b102-71c2-b8d7-4a7af83c1ab4',NULL,'{\"credit_approved_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','8d48ddbc-d7ce-459e-8e99-1f32b9e6dd58','2026-12-16 12:53:59'),('01a28019-5654-7bdb-b0d5-d62c5f2e2f47','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.send_confirmation','booking','01a2800e-b102-71c2-b8d7-4a7af83c1ab4',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','263ffcb3-f5b5-4bf1-99ab-96e71daa16f6','2026-12-16 12:54:33'),('01a28019-5c4f-7726-a319-8f80f732b630','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.generate_documents','booking','01a2800e-b102-71c2-b8d7-4a7af83c1ab4',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','3ef9f826-e862-4cb1-9e7c-e7074ff485c1','2026-12-16 12:54:35'),('01a28019-9361-753f-ab96-719929bee927','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.amendment_request','booking_amendment','01a28019-9357-7dca-b6bc-30d7727fdd1f',NULL,'{\"booking_id\":\"01a2800e-b102-71c2-b8d7-4a7af83c1ab4\",\"amendment_no\":1,\"reason\":\"QA Amendment: Add extra breakfast\",\"old_values\":{\"travel_start\":\"2026-12-28\",\"travel_end\":\"2026-12-30\",\"total\":\"5000.00\",\"special_instructions\":null},\"new_values\":{\"special_instructions\":null},\"amount_delta\":\"500.00\",\"approval_status\":\"pending\",\"requested_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"id\":\"01a28019-9357-7dca-b6bc-30d7727fdd1f\",\"updated_at\":\"2026-12-16T18:24:49.000000Z\",\"created_at\":\"2026-12-16T18:24:49.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','9d8446f8-bf47-440f-97b8-9a21cb33c4dc','2026-12-16 12:54:49'),('01a28019-babd-7b0a-b18d-c154c673826c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.amendment_approve','booking_amendment','01a28019-9357-7dca-b6bc-30d7727fdd1f',NULL,'{\"new_total\":\"5500.00\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','f65ca242-7dfc-45b3-b10c-6fb7a2e97763','2026-12-16 12:54:59'),('01a28019-ee00-732b-8ef3-f1121582e37c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.cancel','booking','01a2800e-b102-71c2-b8d7-4a7af83c1ab4','{\"operations_status\":\"confirmed\"}','{\"operations_status\":\"cancelled\",\"charges\":\"0.00\",\"refund_due\":\"0.00\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','29fd4b1a-66a1-47df-a4b4-e73d6ee734ea','2026-12-16 12:55:12'),('01a2801d-460a-7b26-8c17-1415b8bca59f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.add_traveller','booking','01a27fe9-a628-78e5-a578-7f95a8d9800e',NULL,'{\"booking_id\":\"01a27fe9-a628-78e5-a578-7f95a8d9800e\",\"full_name\":\"QA Traveller\",\"dob\":null,\"nationality\":\"Indian\",\"document_ref_masked\":\"PASS-1234\",\"id\":\"01a2801d-4602-781c-b0c7-ebe585b5920e\",\"updated_at\":\"2026-12-16T18:28:51.000000Z\",\"created_at\":\"2026-12-16T18:28:51.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','cc5ddc7a-5488-4be3-a433-7c1c61bcccac','2026-12-16 12:58:51'),('01a2801d-c704-7b9d-85a4-97f599455c9a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.amendment_request','booking_amendment','01a2801d-c6fc-788f-8a43-4e399b5b2d0d',NULL,'{\"booking_id\":\"01a27fe9-a628-78e5-a578-7f95a8d9800e\",\"amendment_no\":1,\"reason\":\"QA Upgrade Test\",\"old_values\":{\"travel_start\":\"2026-12-28\",\"travel_end\":\"2027-01-02\",\"total\":\"126000.00\",\"special_instructions\":null},\"new_values\":{\"special_instructions\":\"Temporary QA amendment to reject\"},\"amount_delta\":\"1000.00\",\"approval_status\":\"pending\",\"requested_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"id\":\"01a2801d-c6fc-788f-8a43-4e399b5b2d0d\",\"updated_at\":\"2026-12-16T18:29:24.000000Z\",\"created_at\":\"2026-12-16T18:29:24.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','90fffb38-75ea-4436-abd1-fdeea9605941','2026-12-16 12:59:24'),('01a2801d-cda8-7e7e-b25b-e37bba3f3b09','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.amendment_reject','booking_amendment','01a2801d-c6fc-788f-8a43-4e399b5b2d0d',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','4e5901fb-baad-4eec-92ed-0b8e7489145f','2026-12-16 12:59:26'),('01a2801e-0b0c-7bb6-8cee-91379e589f30','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.generate_documents','booking','01a27fe9-a628-78e5-a578-7f95a8d9800e',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','40bffdd3-e8f4-4fe3-b776-811dc74957bb','2026-12-16 12:59:42'),('01a2801e-5273-7add-90e7-14e36807e26b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.generate_documents','booking','01a27fe9-a628-78e5-a578-7f95a8d9800e',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','e159aaa9-54d6-47b2-a261-7fd82b5f512e','2026-12-16 13:00:00'),('01a2801e-b2a3-7168-b687-96ac82ad563e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a2801e-b280-70c4-8aef-af5e716e5991',NULL,'{\"channel\":\"email\",\"recipient\":\"+919999900000\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','f7d39e01-6b51-4ec5-b45c-7250a2f90c0c','2026-12-16 13:00:25'),('01a2801e-b2b2-7e5e-8c97-10b10b6c3699','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a28010-046c-7926-bb8a-63f7c1d7e8ec',NULL,'{\"channel\":\"email\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','f7d39e01-6b51-4ec5-b45c-7250a2f90c0c','2026-12-16 13:00:25'),('01a2801e-bf73-7449-b405-cac88184eff9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a2801e-bf5e-7ba5-b82a-809b7e9d95e4',NULL,'{\"channel\":\"whatsapp\",\"recipient\":\"+919999900000\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','b28ca09b-f446-4679-bca0-b93145124cd1','2026-12-16 13:00:28'),('01a2801e-bf7e-77ca-b0da-7bdcac3084da','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.send','quotation','01a28010-046c-7926-bb8a-63f7c1d7e8ec',NULL,'{\"channel\":\"whatsapp\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','b28ca09b-f446-4679-bca0-b93145124cd1','2026-12-16 13:00:28'),('01a28021-0989-75a9-b850-7d39b78da18c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','operation_task.create','operation_task','01a28021-097f-7ea7-b6c8-345d85d971bc',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-a628-78e5-a578-7f95a8d9800e\",\"task\":\"QA Ops Task Test\",\"status\":\"pending\",\"id\":\"01a28021-097f-7ea7-b6c8-345d85d971bc\",\"updated_at\":\"2026-12-16T18:32:58.000000Z\",\"created_at\":\"2026-12-16T18:32:58.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','d8a55e44-ae1f-4644-b8aa-26b2a7d37f75','2026-12-16 13:02:58'),('01a28021-50c0-7f02-bc4f-2d0ac5db760c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','reservation.create','reservation','01a28021-50b7-7672-81f6-d384809b8223',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-a628-78e5-a578-7f95a8d9800e\",\"check_in\":\"2026-12-28T00:00:00.000000Z\",\"check_out\":\"2027-01-02T00:00:00.000000Z\",\"rooms\":1,\"status\":\"requested\",\"id\":\"01a28021-50b7-7672-81f6-d384809b8223\",\"updated_at\":\"2026-12-16T18:33:16.000000Z\",\"created_at\":\"2026-12-16T18:33:16.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','9346ca6e-68c1-4116-979a-0b086822b3d7','2026-12-16 13:03:16'),('01a28021-5eae-713b-af64-ea90055c9e3d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','reservation.confirm','reservation','01a27fe9-abb4-7133-9343-6a706baf541c',NULL,'{\"confirmation_no\":\"QA-CONF-101\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','c9e98cb3-d5bc-4430-ba46-462eb9cb9957','2026-12-16 13:03:20'),('01a28021-a8e4-731a-a79b-54f40651368a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','transport.assign','transport_assignment','01a28021-a8de-7737-ab4a-16235c3d905d',NULL,'{\"has_conflict\":false}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','e8d9e725-8fca-40d0-a6a8-9ef97841d03c','2026-12-16 13:03:39'),('01a28022-0d2d-7439-ab0c-c1fbe373d7c3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking_expense.create','booking_expense','01a28022-0d24-79ae-9c54-693d37bfa661',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-a628-78e5-a578-7f95a8d9800e\",\"overhead_account\":null,\"vendor_id\":null,\"expense_type\":\"airport_parking\",\"amount\":\"450.00\",\"attachment_id\":null,\"itc_review_status\":\"pending\",\"id\":\"01a28022-0d24-79ae-9c54-693d37bfa661\",\"updated_at\":\"2026-12-16T18:34:04.000000Z\",\"created_at\":\"2026-12-16T18:34:04.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','89802345-ee46-4f4b-97c4-7c9dfae18177','2026-12-16 13:04:04'),('01a28022-154a-75be-9985-f26fc27d5207','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','voucher.generate','voucher','01a28022-1541-7b70-8f70-a0558ee85d10',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-a628-78e5-a578-7f95a8d9800e\",\"reservation_id\":null,\"voucher_no\":\"JT\\/VCH\\/26-27\\/0001\",\"voucher_type\":\"hotel\",\"issued_at\":\"2026-12-16T18:34:07.000000Z\",\"status\":\"issued\",\"id\":\"01a28022-1541-7b70-8f70-a0558ee85d10\",\"updated_at\":\"2026-12-16T18:34:07.000000Z\",\"created_at\":\"2026-12-16T18:34:07.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','94f97762-d6ff-4e40-b50b-ddd4ed4d719c','2026-12-16 13:04:07'),('01a28022-201d-7385-943a-4399507085ab','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','reservation.confirm','reservation','01a28021-50b7-7672-81f6-d384809b8223',NULL,'{\"confirmation_no\":\"QA-B2B-202\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','5cc15379-19cf-4c81-af92-bfb8f9b8fe4d','2026-12-16 13:04:09'),('01a28022-8fbf-7c93-b4b8-1d24e669ec4c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking_expense.create','booking_expense','01a28022-8fa8-73ce-90ca-1e7164839184',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-a628-78e5-a578-7f95a8d9800e\",\"overhead_account\":null,\"vendor_id\":null,\"expense_type\":\"receipt_upload_qa\",\"amount\":\"120.00\",\"attachment_id\":null,\"itc_review_status\":\"pending\",\"id\":\"01a28022-8fa8-73ce-90ca-1e7164839184\",\"updated_at\":\"2026-12-16T18:34:38.000000Z\",\"created_at\":\"2026-12-16T18:34:38.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','719daff2-b2e6-4216-ad94-e35afe3c8585','2026-12-16 13:04:38'),('01a28023-3345-7d95-807e-c3f80dc9282e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking.tour_complete','tour_completion','01a28023-333c-7420-ad52-901af7bb769f',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','b3973ed9-31bc-45a6-b165-f252867a93f6','2026-12-16 13:05:20'),('01a28026-124f-7b5c-9f2f-1aafd615057a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','operation_task.create','operation_task','01a28026-1246-7b53-bd4a-073fee515736',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9\",\"task\":\"QA Priority Task Check\",\"due_at\":\"2026-12-29T11:30:00.000000Z\",\"priority\":\"high\",\"status\":\"pending\",\"id\":\"01a28026-1246-7b53-bd4a-073fee515736\",\"updated_at\":\"2026-12-16T18:38:28.000000Z\",\"created_at\":\"2026-12-16T18:38:28.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','8b91bb0a-cd8d-4f70-b264-e944cfec5fdc','2026-12-16 13:08:28'),('01a28026-afe2-7f89-823c-b5077633404d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','reservation.create','reservation','01a28026-afd9-7cb8-81ee-0a19e5f8bd35',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9\",\"supplier_id\":\"01a27fe9-a9a6-7400-9278-e61e5d545b87\",\"hotel_id\":\"01a27fe9-a9b4-7f4f-bc7c-fa8a7a3d97c6\",\"room_type\":\"Super Deluxe\",\"check_in\":\"2026-12-28T00:00:00.000000Z\",\"check_out\":\"2026-12-30T00:00:00.000000Z\",\"rooms\":2,\"status\":\"requested\",\"id\":\"01a28026-afd9-7cb8-81ee-0a19e5f8bd35\",\"updated_at\":\"2026-12-16T18:39:08.000000Z\",\"created_at\":\"2026-12-16T18:39:08.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','a1570b90-86dc-49f4-a6d3-fa79425cc044','2026-12-16 13:09:08'),('01a28026-b5c1-7a8f-ab29-abe24c0fa9a5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','reservation.reject','reservation','01a28026-afd9-7cb8-81ee-0a19e5f8bd35',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','a7c8aa12-9269-4223-b221-a390784ba1a2','2026-12-16 13:09:10'),('01a28026-c14f-7c49-be83-f8d6780ee81b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','transport.assign','transport_assignment','01a28026-c14b-75ce-9219-3b9e4d94f4d9',NULL,'{\"has_conflict\":false}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','69b91daa-0505-4f0f-952c-d126ad51134c','2026-12-16 13:09:13'),('01a28027-1186-7f81-99b2-697ba60f8839','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','voucher.generate','voucher','01a28027-117d-7722-8b66-f6a167aaab55',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9\",\"reservation_id\":null,\"voucher_no\":\"JT\\/VCH\\/26-27\\/0002\",\"voucher_type\":\"activity\",\"issued_at\":\"2026-12-16T18:39:33.000000Z\",\"status\":\"issued\",\"id\":\"01a28027-117d-7722-8b66-f6a167aaab55\",\"updated_at\":\"2026-12-16T18:39:33.000000Z\",\"created_at\":\"2026-12-16T18:39:33.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','28be6307-a547-4b6a-9fcf-36e99dba3e71','2026-12-16 13:09:33'),('01a28027-5de0-7ad0-9a3e-bbc3da704f97','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','file.upload','file','01a28027-5dd7-78d4-bea6-8b7f85f50a82',NULL,'{\"file_name\":\"qa-bill.png\",\"mime_type\":\"image\\/png\",\"size\":67}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','8507103d-a11d-426f-b738-082cc72b49a2','2026-12-16 13:09:53'),('01a28027-6345-7dae-ac97-353175255d41','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','booking_expense.create','booking_expense','01a28027-633d-714b-a91e-a61c98c61bea',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9\",\"overhead_account\":null,\"vendor_id\":\"01a27fe9-a9a8-79b2-92dd-8ce22ed60af1\",\"expense_type\":\"qa_toll_bill\",\"amount\":\"750.00\",\"attachment_id\":\"01a28027-5dd7-78d4-bea6-8b7f85f50a82\",\"itc_review_status\":\"pending\",\"id\":\"01a28027-633d-714b-a91e-a61c98c61bea\",\"updated_at\":\"2026-12-16T18:39:54.000000Z\",\"created_at\":\"2026-12-16T18:39:54.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','ec56cf4b-1ade-4131-a7dc-e1f496a89961','2026-12-16 13:09:54'),('01a28029-6f31-71c2-b56a-63057cb178e6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','operation_task.create','operation_task','01a28029-6f2b-7b81-a5d6-6c8a41afa10f',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9\",\"task\":\"sradasd\",\"due_at\":\"2026-12-31T00:11:00.000000Z\",\"priority\":\"high\",\"status\":\"pending\",\"id\":\"01a28029-6f2b-7b81-a5d6-6c8a41afa10f\",\"updated_at\":\"2026-12-16T18:42:08.000000Z\",\"created_at\":\"2026-12-16T18:42:08.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','4a3662b6-f387-43c7-914b-77e8f398a62e','2026-12-16 13:12:08'),('01a2802c-69ab-7164-a30b-197a3479b194','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','operation_task.create','operation_task','01a2802c-69a3-73a5-9dc8-413e800c83c2',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9\",\"task\":\"QA Slide Drawer Task\",\"priority\":\"high\",\"status\":\"pending\",\"id\":\"01a2802c-69a3-73a5-9dc8-413e800c83c2\",\"updated_at\":\"2026-12-16T18:45:24.000000Z\",\"created_at\":\"2026-12-16T18:45:24.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','8ed433bd-8b21-45f4-9e92-5aa1654f8350','2026-12-16 13:15:24'),('01a2802f-91cf-7428-bb5f-ad3095b0b546','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','operation_task.create','operation_task','01a2802f-91c9-7c97-833a-9df094daba81',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_id\":\"01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9\",\"task\":\"Confrim\",\"due_at\":\"2026-12-20T00:18:00.000000Z\",\"priority\":\"medium\",\"status\":\"pending\",\"id\":\"01a2802f-91c9-7c97-833a-9df094daba81\",\"updated_at\":\"2026-12-16T18:48:50.000000Z\",\"created_at\":\"2026-12-16T18:48:50.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','d3e0b6c2-5283-4806-a7a2-6a23bc47091c','2026-12-16 13:18:50'),('01a28036-daef-77ba-b570-b8bbbeb00669','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','destination.create','destination','01a28036-daea-7451-a492-d3a83d8c3578',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"parent_destination_id\":null,\"name\":\"Manali\",\"state_country_label\":\"Himachal Pradesh, India\",\"id\":\"01a28036-daea-7451-a492-d3a83d8c3578\",\"updated_at\":\"2026-12-16T18:56:48.000000Z\",\"created_at\":\"2026-12-16T18:56:48.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','d5963568-8746-40eb-ac89-a55deab9cdc9','2026-12-16 13:26:48'),('01a28038-4b5b-7774-99c4-c9915a0abf07','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','destination.create','destination','01a28038-4b55-7da1-9f96-a8656cea0cdb',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"parent_destination_id\":null,\"name\":\"uttrakhand\",\"state_country_label\":\"india\",\"id\":\"01a28038-4b55-7da1-9f96-a8656cea0cdb\",\"updated_at\":\"2026-12-16T18:58:22.000000Z\",\"created_at\":\"2026-12-16T18:58:22.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','48d48075-a1c3-4b44-bf38-702b42190fcb','2026-12-16 13:28:22'),('01a28039-9124-7bfb-857c-706284156567','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.create','agent','01a28039-911d-7937-bdea-89882adbe878',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-QA-01\",\"legal_name\":\"QA Partner Travels Pvt Ltd\",\"trading_name\":\"QA Partner Travels\",\"contact_name\":\"Rohan QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-agent@example.com\",\"city\":null,\"state\":null,\"pin\":null,\"pan\":\"ABCDE1234F\",\"gstin\":\"07ABCDE1234F1Z5\",\"category\":\"corporate\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"150000.00\",\"credit_days\":0,\"kyc_status\":\"pending\",\"status\":\"active\",\"id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"updated_at\":\"2026-12-16T18:59:46.000000Z\",\"created_at\":\"2026-12-16T18:59:46.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','57b0bf18-0412-4b80-82ab-1f9a83616e94','2026-12-16 13:29:46'),('01a28039-a8de-72ac-9fad-a171bb603599','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.update','agent','01a28039-911d-7937-bdea-89882adbe878','{\"id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-QA-01\",\"legal_name\":\"QA Partner Travels Pvt Ltd\",\"trading_name\":\"QA Partner Travels\",\"contact_name\":\"Rohan QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-agent@example.com\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"pan\":\"ABCDE1234F\",\"gstin\":\"07ABCDE1234F1Z5\",\"category\":\"corporate\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"150000.00\",\"credit_days\":0,\"kyc_status\":\"pending\",\"status\":\"active\",\"created_at\":\"2026-12-16T18:59:46.000000Z\",\"updated_at\":\"2026-12-16T18:59:46.000000Z\",\"deleted_at\":null}','{\"id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-QA-01\",\"legal_name\":\"QA Partner Travels Pvt Ltd\",\"trading_name\":\"QA Partner Travels\",\"contact_name\":\"Rohan QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-agent@example.com\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"pan\":\"ABCDE1234F\",\"gstin\":\"07ABCDE1234F1Z5\",\"category\":\"corporate\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"200000.00\",\"credit_days\":0,\"kyc_status\":\"pending\",\"status\":\"active\",\"created_at\":\"2026-12-16T18:59:46.000000Z\",\"updated_at\":\"2026-12-16T18:59:52.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','7c8cac69-5663-4509-9f80-2d6465651890','2026-12-16 13:29:52'),('01a2803a-337c-76b0-81f7-8064145a438c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','file.upload','file','01a2803a-3375-77a5-823f-5838046fe3d8',NULL,'{\"file_name\":\"qa-kyc-pan.png\",\"mime_type\":\"image\\/png\",\"size\":67}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','d6079065-7b71-478d-b446-a61c43565378','2026-12-16 13:30:27'),('01a2803a-35c0-7835-b7ee-ff83f877f2d0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.document_add','agent_document','01a2803a-35bb-7981-bb89-aa13f7c67bd4',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"file_id\":\"01a2803a-3375-77a5-823f-5838046fe3d8\",\"type\":\"kyc_document\",\"verification_status\":\"pending\",\"remarks\":null,\"id\":\"01a2803a-35bb-7981-bb89-aa13f7c67bd4\",\"updated_at\":\"2026-12-16T19:00:28.000000Z\",\"created_at\":\"2026-12-16T19:00:28.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','8eb9b36f-119b-4439-8d58-0a554d9006ea','2026-12-16 13:30:28'),('01a2803a-3d9a-744d-bd0e-11edb6375eac','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.rate_create','agent_rate','01a2803a-3d93-7210-b058-69efd32aaa3e',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"rule\":{\"markup_percent\":12.5},\"effective_from\":\"2026-12-20T00:00:00.000000Z\",\"effective_to\":null,\"id\":\"01a2803a-3d93-7210-b058-69efd32aaa3e\",\"updated_at\":\"2026-12-16T19:00:30.000000Z\",\"created_at\":\"2026-12-16T19:00:30.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','06a7671e-cd37-4414-b9e0-26f9fd61aa9d','2026-12-16 13:30:30'),('01a2803a-4652-7eb4-9037-b891f5d3685d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.create_login','agent','01a28039-911d-7937-bdea-89882adbe878',NULL,'{\"user_id\":\"01a2803a-463c-772b-b2c5-9085541740ca\",\"email\":\"qa-agent@example.com\",\"portal_role\":\"agent_admin\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','95365dee-c157-4c20-8d04-ab17e046222a','2026-12-16 13:30:32'),('01a2803a-8c35-77ba-a08f-e389dcf1afac','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.verify','agent','01a28039-911d-7937-bdea-89882adbe878','{\"kyc_status\":\"pending\"}','{\"kyc_status\":\"verified\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','9bb1ad46-73b5-459c-bdf2-dda0ef8f8b7f','2026-12-16 13:30:50'),('01a2803a-9223-7f0e-a48b-252ada5242ec','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.approve','agent','01a28039-911d-7937-bdea-89882adbe878','{\"kyc_status\":\"verified\"}','{\"kyc_status\":\"approved\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2756aca2-9573-44ec-a332-5347853227ad','2026-12-16 13:30:51'),('01a2803a-97e4-7185-9ab1-22c3752d0364','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.reject','agent','01a28039-911d-7937-bdea-89882adbe878','{\"kyc_status\":\"approved\"}','{\"kyc_status\":\"rejected\",\"remarks\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','50f0521a-0994-4d9e-8c82-42ac415bfb00','2026-12-16 13:30:53'),('01a2803a-9dbb-7d74-ada1-0051503f779e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.block','agent','01a28039-911d-7937-bdea-89882adbe878','{\"status\":\"active\"}','{\"status\":\"blocked\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','0282dbaf-e301-4170-a9d0-0c2a6e2e60c9','2026-12-16 13:30:54'),('01a2803a-c6b7-7872-89af-1b01fbe6c8c8','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.block','agent','01a28039-911d-7937-bdea-89882adbe878','{\"status\":\"blocked\"}','{\"status\":\"blocked\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','82a03656-722f-4b50-928a-1236719ac6c6','2026-12-16 13:31:05'),('01a2803c-874d-7326-9eea-505d9f5fa759','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.update','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','{\"id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-DEMO-02\",\"legal_name\":\"53 Take Off Pvt Ltd\",\"trading_name\":\"53 Take Off Pvt Ltd\",\"contact_name\":\"Mahesh Kumar Raghava\",\"mobile\":\"9888664564\",\"email\":\"ops@53takeoff.in\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"pan\":null,\"gstin\":\"08AABCU9603R1ZM\",\"category\":\"retail\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"400000.00\",\"credit_days\":15,\"kyc_status\":\"verified\",\"status\":\"active\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\",\"deleted_at\":null}','{\"id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-DEMO-02\",\"legal_name\":\"53 Take Off Pvt Ltd\",\"trading_name\":\"53 Take Off Pvt Ltd\",\"contact_name\":\"Mahesh Kumar Raghava\",\"mobile\":\"+919888664564\",\"email\":\"ops@53takeoff.in\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"pan\":null,\"gstin\":\"08AABCU9603R1ZM\",\"category\":\"retail\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"400000.00\",\"credit_days\":15,\"kyc_status\":\"verified\",\"status\":\"active\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T19:03:00.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','28532a46-653b-41d0-a090-722bfa262b04','2026-12-16 13:33:00'),('01a2803e-644c-7420-bcfa-c54c3c5903c2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.update','agent','01a28039-911d-7937-bdea-89882adbe878','{\"id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-QA-01\",\"legal_name\":\"QA Partner Travels Pvt Ltd\",\"trading_name\":\"QA Partner Travels\",\"contact_name\":\"Rohan QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-agent@example.com\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"pan\":\"ABCDE1234F\",\"gstin\":\"07ABCDE1234F1Z5\",\"category\":\"corporate\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"200000.00\",\"credit_days\":0,\"kyc_status\":\"rejected\",\"status\":\"blocked\",\"created_at\":\"2026-12-16T18:59:46.000000Z\",\"updated_at\":\"2026-12-16T19:00:54.000000Z\",\"deleted_at\":null}','{\"id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-QA-01\",\"legal_name\":\"QA Partner Travels Pvt Ltd\",\"trading_name\":\"QA Partner Travels\",\"contact_name\":\"Rohan QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-agent@example.com\",\"address\":null,\"city\":\"New Delhi\",\"state\":\"Delhi\",\"pin\":\"110001\",\"pan\":\"ABCDE1234F\",\"gstin\":\"07ABCDE1234F1Z5\",\"category\":\"corporate\",\"negotiated_rate\":\"5.00\",\"commission\":\"2.50\",\"credit_limit\":\"200000.00\",\"credit_days\":15,\"kyc_status\":\"rejected\",\"status\":\"active\",\"created_at\":\"2026-12-16T18:59:46.000000Z\",\"updated_at\":\"2026-12-16T19:05:02.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','906e9f49-098e-491d-a9cc-1f4910388a22','2026-12-16 13:35:02'),('01a2803e-7aca-70f9-a27a-e335e5ba585e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.verify','agent','01a28039-911d-7937-bdea-89882adbe878','{\"kyc_status\":\"rejected\"}','{\"kyc_status\":\"verified\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','14bbb12b-a5ad-4118-b3c0-582b9fbcd521','2026-12-16 13:35:08'),('01a2803e-8294-7def-8913-f4e57b6aa9b5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.block','agent','01a28039-911d-7937-bdea-89882adbe878','{\"status\":\"active\"}','{\"status\":\"blocked\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','c3ad4ffa-1b39-48d5-b81d-5ca7ec998142','2026-12-16 13:35:10'),('01a2803e-c415-76b4-90b2-a482f11cd184','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.update','agent','01a28039-911d-7937-bdea-89882adbe878','{\"id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-QA-01\",\"legal_name\":\"QA Partner Travels Pvt Ltd\",\"trading_name\":\"QA Partner Travels\",\"contact_name\":\"Rohan QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-agent@example.com\",\"address\":null,\"city\":\"New Delhi\",\"state\":\"Delhi\",\"pin\":\"110001\",\"pan\":\"ABCDE1234F\",\"gstin\":\"07ABCDE1234F1Z5\",\"category\":\"corporate\",\"negotiated_rate\":\"5.00\",\"commission\":\"2.50\",\"credit_limit\":\"200000.00\",\"credit_days\":15,\"kyc_status\":\"verified\",\"status\":\"blocked\",\"created_at\":\"2026-12-16T18:59:46.000000Z\",\"updated_at\":\"2026-12-16T19:05:10.000000Z\",\"deleted_at\":null}','{\"id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-QA-01\",\"legal_name\":\"QA Partner Travels Pvt Ltd\",\"trading_name\":\"QA Partner Travels\",\"contact_name\":\"Rohan QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-agent@example.com\",\"address\":null,\"city\":\"New Delhi\",\"state\":\"Delhi\",\"pin\":\"110001\",\"pan\":\"ABCDE1234F\",\"gstin\":\"07ABCDE1234F1Z5\",\"category\":\"corporate\",\"negotiated_rate\":\"5.00\",\"commission\":\"2.50\",\"credit_limit\":\"200000.00\",\"credit_days\":15,\"kyc_status\":\"verified\",\"status\":\"active\",\"created_at\":\"2026-12-16T18:59:46.000000Z\",\"updated_at\":\"2026-12-16T19:05:26.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','5d918f9b-8270-44ad-ada3-45ed7e8ee676','2026-12-16 13:35:26'),('01a2803e-d1be-7a76-aadf-5344bd221d5e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.delete','agent','01a28039-911d-7937-bdea-89882adbe878','{\"id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-QA-01\",\"legal_name\":\"QA Partner Travels Pvt Ltd\",\"trading_name\":\"QA Partner Travels\",\"contact_name\":\"Rohan QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-agent@example.com\",\"address\":null,\"city\":\"New Delhi\",\"state\":\"Delhi\",\"pin\":\"110001\",\"pan\":\"ABCDE1234F\",\"gstin\":\"07ABCDE1234F1Z5\",\"category\":\"corporate\",\"negotiated_rate\":\"5.00\",\"commission\":\"2.50\",\"credit_limit\":\"200000.00\",\"credit_days\":15,\"kyc_status\":\"verified\",\"status\":\"active\",\"created_at\":\"2026-12-16T18:59:46.000000Z\",\"updated_at\":\"2026-12-16T19:05:26.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','551746b1-7516-4683-b764-2443670430d4','2026-12-16 13:35:30'),('01a2803e-def9-7e8f-bad6-b51b722b0b38','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.update','agent','01a27fe9-a9a3-7097-8834-4c92b1a71db0','{\"id\":\"01a27fe9-a9a3-7097-8834-4c92b1a71db0\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-DEMO-03\",\"legal_name\":\"Travel Junky Holidays LLP\",\"trading_name\":\"Travel Junky\",\"contact_name\":\"Sana Mir\",\"mobile\":\"9811442233\",\"email\":\"bookings@traveljunky.in\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"pan\":null,\"gstin\":null,\"category\":\"retail\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"300000.00\",\"credit_days\":10,\"kyc_status\":\"verified\",\"status\":\"active\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\",\"deleted_at\":null}','{\"id\":\"01a27fe9-a9a3-7097-8834-4c92b1a71db0\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-DEMO-03\",\"legal_name\":\"Travel Junky Holidays LLP\",\"trading_name\":\"Travel Junky\",\"contact_name\":\"Sana Mir\",\"mobile\":\"+919811442233\",\"email\":\"bookings@traveljunky.in\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"pan\":\"GAQPM2348M\",\"gstin\":null,\"category\":\"retail\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"300000.00\",\"credit_days\":10,\"kyc_status\":\"verified\",\"status\":\"active\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T19:05:33.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','72fc3845-6375-4ea5-a1b7-17035bd0ec74','2026-12-16 13:35:33'),('01a2803f-6cd7-7d91-8042-042e72e35f18','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.update','agent','01a27fe9-a9a3-7097-8834-4c92b1a71db0','{\"id\":\"01a27fe9-a9a3-7097-8834-4c92b1a71db0\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-DEMO-03\",\"legal_name\":\"Travel Junky Holidays LLP\",\"trading_name\":\"Travel Junky\",\"contact_name\":\"Sana Mir\",\"mobile\":\"+919811442233\",\"email\":\"bookings@traveljunky.in\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"pan\":\"GAQPM2348M\",\"gstin\":null,\"category\":\"retail\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"300000.00\",\"credit_days\":10,\"kyc_status\":\"verified\",\"status\":\"active\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T19:05:33.000000Z\",\"deleted_at\":null}','{\"id\":\"01a27fe9-a9a3-7097-8834-4c92b1a71db0\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-DEMO-03\",\"legal_name\":\"Travel Junky Holidays LLP\",\"trading_name\":\"Travel Junky\",\"contact_name\":\"Sana Mir\",\"mobile\":\"+919811442233\",\"email\":\"bookings@traveljunky.in\",\"address\":null,\"city\":\"india\",\"state\":\"Uttar Pradesh\",\"pin\":\"230934\",\"pan\":\"GAQPM2348M\",\"gstin\":\"08AABCU9603R1Z2\",\"category\":\"retail\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"300000.00\",\"credit_days\":10,\"kyc_status\":\"verified\",\"status\":\"active\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T19:06:09.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','6a19f9be-a338-4254-8e40-dfba1f94fc2e','2026-12-16 13:36:10'),('01a2803f-88f3-706e-babb-9b4fe73ad0e0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.approve','agent','01a27fe9-a53b-7c35-a528-e849a82a390e','{\"kyc_status\":\"verified\"}','{\"kyc_status\":\"approved\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','30698a80-ac4f-43ee-8753-5ce03f04488a','2026-12-16 13:36:17'),('01a2803f-a06d-71ae-876f-538ed6950227','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.reject','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','{\"kyc_status\":\"verified\"}','{\"kyc_status\":\"rejected\",\"remarks\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','64ee4406-a2b7-4f93-9aab-155945bb4038','2026-12-16 13:36:23'),('01a2803f-c210-7a0c-ab10-7087885485c0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.approve','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','{\"kyc_status\":\"rejected\"}','{\"kyc_status\":\"approved\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','6aa94bd2-494e-499f-ba9e-610c37fba69f','2026-12-16 13:36:31'),('01a28040-e600-7feb-b6aa-39337bc116ad','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a28029-95ba-7564-894c-b90d63219631',NULL,'{\"family_id\":\"2dae4c13-38b3-49a4-9089-60c9f3fabcb3\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','56ec2e99-294a-463b-a787-41b5caf10ca9','2026-12-16 13:37:46'),('01a28040-fce3-7391-a9f1-9b2b1fd834f2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','customer.create','customer','01a28040-fcdb-7210-917b-2b61e4a535b8',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"customer_code\":\"CUST-QA-01\",\"name\":\"Aarav QA Customer\",\"mobile\":\"+919876509876\",\"email\":\"aarav.qa@example.com\",\"city\":null,\"state\":null,\"pan\":\"ABCDE9876K\",\"gstin\":null,\"communication_channel\":\"email\",\"notes\":null,\"status\":\"active\",\"id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"updated_at\":\"2026-12-16T19:07:52.000000Z\",\"created_at\":\"2026-12-16T19:07:52.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','6f39748f-2f7a-46af-bd06-799d0d253556','2026-12-16 13:37:52'),('01a28041-07d6-77ca-982d-23a244fe7f52','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','customer.update','customer','01a28040-fcdb-7210-917b-2b61e4a535b8','{\"id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"customer_code\":\"CUST-QA-01\",\"name\":\"Aarav QA Customer\",\"mobile\":\"+919876509876\",\"email\":\"aarav.qa@example.com\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"gstin\":null,\"pan\":\"ABCDE9876K\",\"communication_channel\":\"email\",\"status\":\"active\",\"notes\":null,\"user_id\":null,\"created_at\":\"2026-12-16T19:07:52.000000Z\",\"updated_at\":\"2026-12-16T19:07:52.000000Z\",\"deleted_at\":null}','{\"id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"customer_code\":\"CUST-QA-01\",\"name\":\"Aarav QA Customer Updated\",\"mobile\":\"+919876509876\",\"email\":\"aarav.qa@example.com\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"gstin\":null,\"pan\":\"ABCDE9876K\",\"communication_channel\":\"email\",\"status\":\"active\",\"notes\":null,\"user_id\":null,\"created_at\":\"2026-12-16T19:07:52.000000Z\",\"updated_at\":\"2026-12-16T19:07:55.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','514b690f-9fa8-4434-807e-5f3fafe9715c','2026-12-16 13:37:55'),('01a28041-1e76-77be-aeb3-e48054edbc1b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','bc5e1528-3a11-4068-ac21-bfb3a273452d','2026-12-16 13:38:01'),('01a28041-6fd0-7995-b2ef-3cd77b5da9e9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','traveller.create','traveller','01a28041-6fca-785a-99c7-de2334192536',NULL,'{\"customer_id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"full_name\":\"QA Traveller One\",\"document_ref_masked\":\"\\u2022\\u2022\\u2022\\u2022\\u2022\\u202243QA\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','a7cf4ae6-1651-40c0-8cd9-dd115dcba0b1','2026-12-16 13:38:21'),('01a28041-9fcb-7f95-9a1a-11e1d521e646','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','traveller.document_reveal','traveller','01a28041-6fca-785a-99c7-de2334192536',NULL,'{\"customer_id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"revealed_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','3e2e7434-16a8-40b8-9298-5fee4295cc7e','2026-12-16 13:38:34'),('01a28041-a822-70b0-a1ee-93edb227b8fe','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','file.upload','file','01a28041-a81a-79eb-9f85-6c390f15c881',NULL,'{\"file_name\":\"cust-qa-passport.png\",\"mime_type\":\"image\\/png\",\"size\":68}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','42cc46c4-2520-456a-af99-1f743930b45b','2026-12-16 13:38:36'),('01a28041-a9b0-7b95-ae62-35d585fac26f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','customer.document_add','customer_document','01a28041-a9a6-718d-8cc9-8520ecb65b26',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"customer_id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"file_id\":\"01a28041-a81a-79eb-9f85-6c390f15c881\",\"type\":\"passport\",\"id\":\"01a28041-a9a6-718d-8cc9-8520ecb65b26\",\"updated_at\":\"2026-12-16T19:08:36.000000Z\",\"created_at\":\"2026-12-16T19:08:36.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','01f8bd3c-4478-4189-8f67-abf6be570334','2026-12-16 13:38:36'),('01a28041-dda6-7839-bf94-4f00a251f7d4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','customer.consent_capture','consent','01a28041-dd9d-78c8-bd94-76bf09aacfc8',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"subject_type\":\"customer\",\"subject_id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"channel\":\"whatsapp\",\"purpose\":\"transactional\",\"status\":\"granted\",\"source\":\"crm_agent\",\"captured_at\":\"2026-12-16T19:08:49.000000Z\",\"id\":\"01a28041-dd9d-78c8-bd94-76bf09aacfc8\",\"updated_at\":\"2026-12-16T19:08:49.000000Z\",\"created_at\":\"2026-12-16T19:08:49.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','6ef9d4e6-67d6-49be-924f-c178d8fd7237','2026-12-16 13:38:49'),('01a28041-e597-75b6-bcb0-50fe6136eafa','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a2803c-2841-7872-a829-7303223237d3',NULL,'{\"family_id\":\"2dae4c13-38b3-49a4-9089-60c9f3fabcb3\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','7be5011f-1ca8-4ff6-b2dd-f371fd0786f8','2026-12-16 13:38:51'),('01a28041-ed2b-7ed9-b9a4-90b54438c56a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28041-ed07-7420-bffb-25b7142d9eb3',NULL,'{\"channel\":\"email\",\"recipient\":\"aarav.qa@example.com\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','edcba125-d605-4374-b11b-f9a32e388670','2026-12-16 13:38:53'),('01a28042-2f5d-73ca-b873-95654f629700','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','eb1df741-dd36-4f0c-8b99-2100313d8ed4','2026-12-16 13:39:10'),('01a28042-56b9-7b85-aa7f-bf05a7f9bbda','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.bank_reveal','vendor','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,'{\"revealed_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','37c95579-78be-482f-b184-95261c309816','2026-12-16 13:39:20'),('01a28044-acd3-73e7-b754-49b47195698b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a2803c-2841-7872-a829-7303223237d3',NULL,'{\"family_id\":\"2dae4c13-38b3-49a4-9089-60c9f3fabcb3\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','0faf1f69-ea37-47d8-a8b8-69498c38c441','2026-12-16 13:41:54'),('01a28046-109e-7072-acb6-a5ea851f6f2f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','customer.update','customer','01a28040-fcdb-7210-917b-2b61e4a535b8','{\"id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"customer_code\":\"CUST-QA-01\",\"name\":\"Aarav QA Customer Updated\",\"mobile\":\"+919876509876\",\"email\":\"aarav.qa@example.com\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"gstin\":null,\"pan\":\"ABCDE9876K\",\"communication_channel\":\"email\",\"status\":\"active\",\"notes\":null,\"user_id\":null,\"created_at\":\"2026-12-16T19:07:52.000000Z\",\"updated_at\":\"2026-12-16T19:07:55.000000Z\",\"deleted_at\":null}','{\"id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"customer_code\":\"CUST-QA-01\",\"name\":\"Aarav QA Customer Updated\",\"mobile\":\"+919876509876\",\"email\":\"aarav.qa@example.com\",\"address\":null,\"city\":\"Mumbai\",\"state\":\"Maharashtra\",\"pin\":null,\"gstin\":null,\"pan\":\"ABCDE9876K\",\"communication_channel\":\"email\",\"status\":\"active\",\"notes\":null,\"user_id\":null,\"created_at\":\"2026-12-16T19:07:52.000000Z\",\"updated_at\":\"2026-12-16T19:13:25.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','eec0722c-0981-4044-a77f-91ad524bbd9f','2026-12-16 13:43:25'),('01a28046-a0df-7f4b-94c5-59846511d333','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','customer.delete','customer','01a28040-fcdb-7210-917b-2b61e4a535b8','{\"id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"customer_code\":\"CUST-QA-01\",\"name\":\"Aarav QA Customer Updated\",\"mobile\":\"+919876509876\",\"email\":\"aarav.qa@example.com\",\"address\":null,\"city\":\"Mumbai\",\"state\":\"Maharashtra\",\"pin\":null,\"gstin\":null,\"pan\":\"ABCDE9876K\",\"communication_channel\":\"email\",\"status\":\"active\",\"notes\":null,\"user_id\":null,\"created_at\":\"2026-12-16T19:07:52.000000Z\",\"updated_at\":\"2026-12-16T19:13:25.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','bfc498ec-c7ba-4bf3-a9a9-9eef477bdae2','2026-12-16 13:44:02'),('01a28050-f418-7389-9f4d-189839e6063e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','fde652b9-734e-446c-abc5-c83432c0d06c','2026-12-16 13:55:18'),('01a28052-e686-787a-ae0a-a97ceb663434','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.create','vendor','01a28052-e680-7b33-9ac1-0c654894ae60',NULL,'{\"id\":\"01a28052-e680-7b33-9ac1-0c654894ae60\",\"vendor_code\":\"VND-QA-01\",\"name\":\"QA Grand Resort & Spa\",\"category\":\"hotel\",\"contact\":\"Vikram QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-vendor@example.com\",\"address\":null,\"gstin\":\"27AABCU9603R1ZM\",\"pan\":\"AABCU9603R\",\"bank_ref_masked\":\"\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u20226655\",\"ifsc_masked\":\"HDFC\\u2022\\u2022\\u2022\\u2022234\",\"payment_terms\":\"Net 15\",\"kyc_status\":\"pending\",\"status\":\"active\",\"created_at\":\"2026-12-16T19:27:26+00:00\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','5bcd5970-c830-4eca-8247-b329a0a0a7a8','2026-12-16 13:57:26'),('01a28053-0350-7b89-8de5-d9bcff2ebc05','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.update','vendor','01a28052-e680-7b33-9ac1-0c654894ae60','{\"id\":\"01a28052-e680-7b33-9ac1-0c654894ae60\",\"vendor_code\":\"VND-QA-01\",\"name\":\"QA Grand Resort & Spa\",\"category\":\"hotel\",\"contact\":\"Vikram QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-vendor@example.com\",\"address\":null,\"gstin\":\"27AABCU9603R1ZM\",\"pan\":\"AABCU9603R\",\"bank_ref_masked\":\"\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u20226655\",\"ifsc_masked\":\"HDFC\\u2022\\u2022\\u2022\\u2022234\",\"payment_terms\":\"Net 15\",\"kyc_status\":\"pending\",\"status\":\"active\",\"created_at\":\"2026-12-16T19:27:26+00:00\"}','{\"id\":\"01a28052-e680-7b33-9ac1-0c654894ae60\",\"vendor_code\":\"VND-QA-01\",\"name\":\"QA Grand Resort & Spa\",\"category\":\"hotel\",\"contact\":\"Vikram QA Updated\",\"mobile\":\"+919876501234\",\"email\":\"qa-vendor@example.com\",\"address\":null,\"gstin\":\"27AABCU9603R1ZM\",\"pan\":\"AABCU9603R\",\"bank_ref_masked\":\"\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u20226655\",\"ifsc_masked\":\"HDFC\\u2022\\u2022\\u2022\\u2022234\",\"payment_terms\":\"Net 15\",\"kyc_status\":\"pending\",\"status\":\"active\",\"created_at\":\"2026-12-16T19:27:26+00:00\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','ca9bc481-5d3b-44d3-acfc-5c5a45ec948f','2026-12-16 13:57:33'),('01a28053-5099-7e4d-88ff-9d89b4b6e188','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.bank_reveal','vendor','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,'{\"revealed_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','200d26a3-5e2e-4a3c-a7e7-565fae83ffb0','2026-12-16 13:57:53'),('01a28053-a990-75a5-b2bd-7e89bb125578','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.bank_reveal','vendor','01a28052-e680-7b33-9ac1-0c654894ae60',NULL,'{\"revealed_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','d9615d87-b205-4d70-afe8-ea4a5647bd88','2026-12-16 13:58:16'),('01a28053-b7dd-740c-9c4d-b28ebc190f67','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.bank_change_requested','vendor_bank_change','01a28053-b7d8-7e8b-8650-b8ef66f2e56d','{\"old_bank_masked\":\"\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u20226655\",\"old_ifsc\":\"HDFC0001234\"}','{\"new_bank_masked\":\"\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u20223344\",\"new_ifsc\":\"ICIC0005678\",\"approval_id\":\"01a28053-b7ce-75ef-b137-79783a4174bd\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','df0ec227-526c-4148-bba3-7cf932c80f3c','2026-12-16 13:58:19'),('01a28053-cf30-7112-bb16-a6bb6c61007f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.rate_create','vendor_rate','01a28053-cf28-76d9-9dec-be418932533c',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"vendor_id\":\"01a28052-e680-7b33-9ac1-0c654894ae60\",\"service\":\"Deluxe Room\",\"rate\":\"4500.00\",\"effective_from\":\"2026-12-20T00:00:00.000000Z\",\"id\":\"01a28053-cf28-76d9-9dec-be418932533c\",\"updated_at\":\"2026-12-16T19:28:25.000000Z\",\"created_at\":\"2026-12-16T19:28:25.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','b0f2b1c3-333e-47f2-b692-56abf85ccf20','2026-12-16 13:58:25'),('01a28053-f11b-77a9-9179-d17035760a96','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.performance_add','vendor_performance','01a28053-f113-73ef-b0ef-c8251ae2204f',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"vendor_id\":\"01a28052-e680-7b33-9ac1-0c654894ae60\",\"service_confirmations\":1,\"incidents\":0,\"rating\":\"4.00\",\"notes\":\"QA Test: Good service and punctual transfers.\",\"id\":\"01a28053-f113-73ef-b0ef-c8251ae2204f\",\"updated_at\":\"2026-12-16T19:28:34.000000Z\",\"created_at\":\"2026-12-16T19:28:34.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','019e8692-28d3-4c38-bf96-86d7654eb82f','2026-12-16 13:58:34'),('01a28054-6569-7e31-a30e-15abdf19520e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.verify','vendor','01a28052-e680-7b33-9ac1-0c654894ae60',NULL,'{\"kyc_status\":\"verified\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','b941145d-8db9-495d-9111-7044e3b923f8','2026-12-16 13:59:04'),('01a28054-6c2a-77b6-86da-1e4afbf942c7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.approve','vendor','01a28052-e680-7b33-9ac1-0c654894ae60',NULL,'{\"kyc_status\":\"approved\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','e929482e-0df8-48d1-a69d-5a5e05e5bcd7','2026-12-16 13:59:06'),('01a28058-7066-7137-ac9d-1ad3d6ea47aa','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.update','vendor','01a28052-e680-7b33-9ac1-0c654894ae60','{\"id\":\"01a28052-e680-7b33-9ac1-0c654894ae60\",\"vendor_code\":\"VND-QA-01\",\"name\":\"QA Grand Resort & Spa\",\"category\":\"hotel\",\"contact\":\"Vikram QA Updated\",\"mobile\":\"+919876501234\",\"email\":\"qa-vendor@example.com\",\"address\":null,\"gstin\":\"27AABCU9603R1ZM\",\"pan\":\"AABCU9603R\",\"bank_ref_masked\":\"\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u20226655\",\"ifsc_masked\":\"HDFC\\u2022\\u2022\\u2022\\u2022234\",\"payment_terms\":\"Net 15\",\"kyc_status\":\"approved\",\"status\":\"active\",\"created_at\":\"2026-12-16T19:27:26+00:00\"}','{\"id\":\"01a28052-e680-7b33-9ac1-0c654894ae60\",\"vendor_code\":\"VND-QA-01\",\"name\":\"QA Grand Resort & Spa\",\"category\":\"hotel\",\"contact\":\"Vikram QA Updated\",\"mobile\":\"+919876501234\",\"email\":\"qa-vendor@example.com\",\"address\":null,\"gstin\":\"27AABCU9603R1ZM\",\"pan\":\"AABCU9603R\",\"bank_ref_masked\":\"\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u20226655\",\"ifsc_masked\":\"HDFC\\u2022\\u2022\\u2022\\u2022234\",\"payment_terms\":\"Net 30\",\"kyc_status\":\"approved\",\"status\":\"active\",\"created_at\":\"2026-12-16T19:27:26+00:00\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','4f1ed218-cdbd-4c40-b705-e2986fd74f47','2026-12-16 14:03:29'),('01a28058-bb5e-79ef-a7a6-b79e7e3281b2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.verify','vendor','01a28052-e680-7b33-9ac1-0c654894ae60',NULL,'{\"kyc_status\":\"verified\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','e00dfe33-a55a-433e-921f-2ff0943d1b56','2026-12-16 14:03:48'),('01a28058-ccf1-7db6-b187-e80738906495','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.delete','vendor','01a28052-e680-7b33-9ac1-0c654894ae60','{\"id\":\"01a28052-e680-7b33-9ac1-0c654894ae60\",\"vendor_code\":\"VND-QA-01\",\"name\":\"QA Grand Resort & Spa\",\"category\":\"hotel\",\"contact\":\"Vikram QA Updated\",\"mobile\":\"+919876501234\",\"email\":\"qa-vendor@example.com\",\"address\":null,\"gstin\":\"27AABCU9603R1ZM\",\"pan\":\"AABCU9603R\",\"bank_ref_masked\":\"\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u20226655\",\"ifsc_masked\":\"HDFC\\u2022\\u2022\\u2022\\u2022234\",\"payment_terms\":\"Net 30\",\"kyc_status\":\"verified\",\"status\":\"active\",\"created_at\":\"2026-12-16T19:27:26+00:00\"}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2e66e492-719f-4a96-9504-423c728b1d9f','2026-12-16 14:03:53'),('01a2805c-4f4b-7451-92c5-60a39c3c4336','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','journal.create_draft','journal_entry','01a2805c-4f41-778d-b7f7-8ab682f6b40b',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"voucher_type\":\"journal\",\"voucher_date\":\"2026-12-16T00:00:00.000000Z\",\"financial_year_id\":\"01a27fe9-9e9f-72b8-99d0-265f331a9b17\",\"narration\":\"QA Accounting Voucher Test\",\"source_type\":null,\"source_id\":null,\"status\":\"draft\",\"created_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"id\":\"01a2805c-4f41-778d-b7f7-8ab682f6b40b\",\"updated_at\":\"2026-12-16T19:37:42.000000Z\",\"created_at\":\"2026-12-16T19:37:42.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','7b20060b-3fee-4fc9-a24c-b12966fee8d3','2026-12-16 14:07:42'),('01a2805d-767e-7599-8bc0-fd04da62ccc9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','accounting_period.lock','accounting_period','01a27fe9-9eaa-7c0c-a3d3-c1bd231fa072',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','22c8db5d-80d7-480b-bbea-80c4cc6d86a2','2026-12-16 14:08:58'),('01a2805e-1a86-7472-b081-ab165b33bbc3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','accounting_period.unlock','accounting_period','01a27fe9-9eaa-7c0c-a3d3-c1bd231fa072',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','7ad557c1-d869-4c76-a791-f78d81a589f7','2026-12-16 14:09:40'),('01a28061-fc3b-7a35-a597-f3e81cd22447','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','account.create','account','01a28061-fc36-7e8f-9fbc-a1ec04ac8fce',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"account_code\":\"5499\",\"name\":\"QA Misc Expense\",\"parent_id\":null,\"account_type\":\"expense\",\"normal_balance\":\"debit\",\"is_provisional\":true,\"approval_status\":\"awaiting CA approval\",\"id\":\"01a28061-fc36-7e8f-9fbc-a1ec04ac8fce\",\"updated_at\":\"2026-12-16T19:43:54.000000Z\",\"created_at\":\"2026-12-16T19:43:54.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','675a92f8-b906-448e-b016-75483429fa24','2026-12-16 14:13:54'),('01a28067-442e-7564-b025-74d138ba4f5c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','journal.create_draft','journal_entry','01a28067-4421-7e45-b4c6-6c3df86211dd',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"voucher_type\":\"sales\",\"voucher_date\":\"2026-12-16T00:00:00.000000Z\",\"financial_year_id\":\"01a27fe9-9e9f-72b8-99d0-265f331a9b17\",\"narration\":\"Sales Invoice JT\\/INV\\/26-27\\/0001\",\"source_type\":\"invoice\",\"source_id\":\"01a28019-0589-7262-9ac5-8729e769ff0e\",\"status\":\"draft\",\"created_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"id\":\"01a28067-4421-7e45-b4c6-6c3df86211dd\",\"updated_at\":\"2026-12-16T19:49:41.000000Z\",\"created_at\":\"2026-12-16T19:49:41.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','bafd203a-40bb-4104-92df-6a144feb92e4','2026-12-16 14:19:41'),('01a28067-4446-7381-9ebe-3fee4c8a97ce','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','journal.post','journal_entry','01a28067-4421-7e45-b4c6-6c3df86211dd',NULL,'{\"voucher_no\":\"JT\\/VCH\\/26-27\\/0003\",\"total\":\"5000.00\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','bafd203a-40bb-4104-92df-6a144feb92e4','2026-12-16 14:19:41'),('01a28067-444d-7093-a0d0-b43c5b7c8ef1','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','invoice.post','invoice','01a28019-0589-7262-9ac5-8729e769ff0e',NULL,'{\"invoice_no\":\"JT\\/INV\\/26-27\\/0001\",\"journal_entry_id\":\"01a28067-4421-7e45-b4c6-6c3df86211dd\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','bafd203a-40bb-4104-92df-6a144feb92e4','2026-12-16 14:19:41'),('01a28067-747e-7e5a-8a05-dbaa15073d35','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','e77a58d9-c489-49c6-b171-487141ea1446','2026-12-16 14:19:53'),('01a28067-a6cc-76e9-a286-1b1e6c6aad04','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','14addc9f-d981-4f92-8990-9c31e33f0bf8','2026-12-16 14:20:06'),('01a2806a-443b-7a8f-9d73-e5a8e6086655','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','8e8ff138-4369-46cc-a506-4c7116dc91a0','2026-12-16 14:22:57'),('01a2806c-8b9b-7ad4-9db4-2f6a24a82530','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','receipt.allocate','receipt','01a27fe9-a741-7408-8d29-5a6b5f192b29',NULL,'{\"allocations\":[{\"invoice_id\":\"01a27fe9-aaad-7178-84b9-80f1c525b845\",\"amount\":\"10000.00\"}]}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','69ed652e-97dc-41a6-897a-1456d8a6612f','2026-12-16 14:25:27'),('01a2806c-9810-73a1-8e0f-10895258f724','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','receipt.unallocate','receipt','01a27fe9-a741-7408-8d29-5a6b5f192b29',NULL,'{\"allocation_id\":\"01a2806c-8b94-7b70-bc99-14a8693adfda\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2115068d-7529-46cb-8006-49bf54f4b3d3','2026-12-16 14:25:30'),('01a2806c-e495-7b4f-b52d-da6f696705a3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','b44fb858-722c-43e2-ad21-9927e1a50e6e','2026-12-16 14:25:49'),('01a2806e-b0ca-71fb-b90e-e7cdb5ef1eda','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a2806e-b0af-77b2-ae2a-7604e606d9ed',NULL,'{\"channel\":\"email\",\"recipient\":\"ops@53takeoff.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','a888216b-c07a-40c3-be15-df8560cf884f','2026-12-16 14:27:47'),('01a2806f-359b-727a-bbf3-92d54b5e9ca7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','fae91cb7-71f6-4102-92d1-d1c935053e53','2026-12-16 14:28:21'),('01a28071-02b0-7a4d-aafc-5986aac537b0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','support_ticket.assign','support_ticket','01a27fe9-a644-73be-a70b-75da17ccb576',NULL,'{\"assigned_to\":\"01a2803a-463c-772b-b2c5-9085541740ca\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','8bff73ac-de5a-427f-96fc-c9d6362cc319','2026-12-16 14:30:19'),('01a28071-0e3c-7635-a9a3-ed40ef19c642','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','support_ticket.assign','support_ticket','01a27fe9-a644-73be-a70b-75da17ccb576',NULL,'{\"assigned_to\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','aa4c2ad7-0342-47a8-b6ba-d552c1834dc9','2026-12-16 14:30:22'),('01a28071-1c64-7208-a0ff-d0f68b80cdc9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','34696d03-4f72-4705-aae6-2e7a0c46ad26','2026-12-16 14:30:26'),('01a28071-1dce-7bba-acd6-c540d584b297','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','support_ticket.assign','support_ticket','01a27fe9-a644-73be-a70b-75da17ccb576',NULL,'{\"assigned_to\":\"01a27fe9-a531-761c-a1a9-89886e7790ab\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','763522d7-c18a-4a8b-b22b-4e218fbda30a','2026-12-16 14:30:26'),('01a28071-2333-7f5c-a640-aabfd6a20f3a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','support_ticket.close','support_ticket','01a27fe9-a644-73be-a70b-75da17ccb576',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','18d0c7ed-586e-4c98-860d-853f381a9b48','2026-12-16 14:30:27'),('01a28072-8eb1-7893-9cca-653d6ede9e54','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','user.revoke_sessions','user','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6',NULL,'{\"revoked_count\":0}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','d645403c-d81d-438f-b25c-fa3587d1a52e','2026-12-16 14:32:01'),('01a28072-90db-7b7c-aa37-74325d9de524','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','user.revoke_sessions','user','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6',NULL,'{\"revoked_count\":0}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','d999e614-9ae9-4f9d-ab19-e3a0e0570d75','2026-12-16 14:32:01'),('01a28072-bc86-732b-b1d3-d7138fc31980','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','a8437ca1-c58c-44c6-bf82-1c2bcc78bb88','2026-12-16 14:32:12'),('01a28076-0bc0-779d-b843-e8876c2dd089','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','4dd0e920-5e72-4ddf-b8a5-cc1c6f3952fd','2026-12-16 14:35:49'),('01a28076-62b3-7bf3-b18e-c31581769447','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','48e9480a-3e29-4e40-9a83-c967f798e8ae','2026-12-16 14:36:11'),('01a28078-2961-7204-abdf-ada5750940e7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','376a0a69-5ccc-43de-ae4f-0bc9faa8228a','2026-12-16 14:38:08'),('01a28078-db8b-7785-9a12-54bcfb862744','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','df66977a-70c8-4789-961f-a4ddfedfbc0f','2026-12-16 14:38:53'),('01a2807a-ea13-7bef-b738-2beb0b45663e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','4fe0c757-0dde-47fd-8e10-b61cb20ba3e9','2026-12-16 14:41:08'),('01a2807c-0ede-767a-8c9c-bb2429ccf846','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','365a40db-52f6-4c8a-9573-62f1857a26ec','2026-12-16 14:42:23'),('01a2807d-4fe9-7849-9d9b-8d6b05fce454','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','a63b9aad-836b-449d-839a-a8bf743a8c41','2026-12-16 14:43:45'),('01a2807e-9ec9-7be7-ac48-f424382a6547','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','7f797077-e488-4087-9866-4deea1786e3b','2026-12-16 14:45:11'),('01a2807f-7ee8-73a9-a805-1397a9a3eedb','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a28070-ea96-7f3f-9512-60f52e9ba38b',NULL,'{\"family_id\":\"6bb250e6-b792-4ac6-b527-6933e43f4731\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','1e213667-30c5-4fb1-b2e3-04487cbe56ad','2026-12-16 14:46:08'),('01a2807f-f16a-7af5-b3a7-f2133aa713dc','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','6a86efdc-1bb4-4d52-924e-07195bef8329','2026-12-16 14:46:38'),('01a28081-3f78-7cb4-8d9e-a01bdc49e84a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','05aadc7b-969c-4d47-b755-08a9830b85cb','2026-12-16 14:48:03'),('01a28081-c87b-7581-8e3f-110f418a1425','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','13591834-38f3-4d4d-8b1b-bbcc2aeee8fe','2026-12-16 14:48:38'),('01a28082-808b-798d-97d6-73510e18f538','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','93beeeb2-ceb4-4bbf-a704-eb0d16beafe9','2026-12-16 14:49:25'),('01a28083-75f9-769f-8010-e70be2d03add','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a2807f-7b1e-7f78-9996-02e9ade56c4d',NULL,'{\"family_id\":\"6bb250e6-b792-4ac6-b527-6933e43f4731\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','3d98dedd-3e26-4c61-9b7c-7eba7850d399','2026-12-16 14:50:28'),('01a28084-349a-74d0-abe7-1878675b6241','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','8d1345e5-e8df-4aa3-b217-b58a41eb873e','2026-12-16 14:51:17'),('01a28086-570f-71a9-8f84-cc8ff6facf74','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','7fe8eec7-9586-46fb-80e7-486ee1d1ff48','2026-12-16 14:53:37'),('01a28086-58ab-7bba-8bd8-2432899f9a56','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28086-588e-774f-bcfe-a28408807efc',NULL,'{\"channel\":\"email\",\"recipient\":\"test@justtours.in\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','55e19dbd-819a-4639-9ffe-da69d0469b08','2026-12-16 14:53:37'),('01a28087-80c7-7574-a737-8d090abd2352','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','d11c4578-f291-4e80-bade-f0e983fe5458','2026-12-16 14:54:53'),('01a28087-8dbb-785e-a5ac-1ec1d04da24f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','82fda405-4a73-4192-8288-b60a47670ab4','2026-12-16 14:54:57'),('01a28087-9072-788b-8cfd-4e80fbdc6ced','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','message.dispatch','message','01a28087-9057-7f5c-9646-bdd0b3dba2d8',NULL,'{\"channel\":\"whatsapp\",\"recipient\":\"+919876543210\",\"status\":\"queued\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','3010ac21-2427-4074-8c33-f8954f0ecf1f','2026-12-16 14:54:57'),('01a2808c-1ba5-73c2-9318-23f0cf106922','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','379e4dd3-f7ed-46c8-8a30-64a64c5bb939','2026-12-16 14:59:55'),('01a28090-5eb2-7ac4-8e9d-9f9450a64e0c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','f773923c-ae3b-4542-a5fc-c1745d67f965','2026-12-16 15:04:34'),('01a28090-d083-7178-b676-9d36ce0f9b9e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','41403f6f-2215-4234-9120-c151edcd5807','2026-12-16 15:05:03'),('01a28090-d9ff-74f9-887c-7bf8a4c81179','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a531-761c-a1a9-89886e7790ab','auth.login','user','01a27fe9-a531-761c-a1a9-89886e7790ab',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','aa9b8784-48ab-4a24-b9ac-52ec6f5118ff','2026-12-16 15:05:06'),('01a28090-e199-7c0c-8fa5-2f333b070c58','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a466-7049-a2bf-46afc2d492fb','auth.login','user','01a27fe9-a466-7049-a2bf-46afc2d492fb',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','a2527298-728c-4016-a8c0-fab2ed01f896','2026-12-16 15:05:08'),('01a28096-9c20-76e1-a8e9-455648b9a331','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a28096-8a1e-7cd9-8401-b387fd706d84',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','bc330784-177e-40a9-994f-9f004d7464e0','2026-12-16 15:11:23'),('01a28097-4f0c-7795-9ed1-dda7a4d56db7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','ffcba10c-81cf-4db5-b401-8cea1fcb6719','2026-12-16 15:12:09'),('01a28098-9c38-732f-86e4-00e841774bc5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','e19c5e2f-7bc6-4cd4-8a25-81b972e726d2','2026-12-16 15:13:34'),('01a28098-a3a8-7e1c-b430-9caf622dd151','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','ced45e5b-cfe5-4fb7-83fd-611972269a53','2026-12-16 15:13:36'),('01a28099-89d9-7262-a5cb-5cd3039717a8','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','7cd73f3b-942e-4022-8b75-e65b55d1fdc5','2026-12-16 15:14:35'),('01a2809d-e53f-734b-bc24-ec64c76adc51','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a2809a-65e8-73b2-9239-41d8992a3570',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','c7b168d9-9720-4a35-8407-54c370d656de','2026-12-16 15:19:21'),('01a2809e-048f-7170-97f6-a30f6cfa638a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','6c86f6f5-d844-49d0-bf7c-51224da044ea','2026-12-16 15:19:29'),('01a2809e-2024-7795-8292-237e9a413f96','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','d3e4bf57-8781-43a4-8142-fb100578cc8f','2026-12-16 15:19:36'),('01a2809e-4451-74a7-a468-ed837de3b4c6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','a819b6fc-2d66-4444-9313-afdf4a5b367e','2026-12-16 15:19:45'),('01a280a1-16b9-7845-82d5-ce948e4e0471','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','549a9d48-73ea-4cf6-a07b-5458feb39460','2026-12-16 15:22:50'),('01a280a1-2ae5-7020-8854-adfb778a512c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','65f2094a-dbe3-4721-80f0-2904d4db639f','2026-12-16 15:22:55'),('01a280a3-c4e4-7906-b9d4-1e73eefbab15','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login_failed','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"identifier\":\"sales@justtours.in\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','3b59dc6e-606e-4642-b041-0d540e31ba68','2026-12-16 15:25:46'),('01a280a3-d62d-7f70-9e4d-e39fc024b1ca','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login_failed','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"identifier\":\"admin@justtours.in\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','ef784d87-ddb7-4759-a404-64e949e705a4','2026-12-16 15:25:50'),('01a280a4-49e2-77ce-858e-6bb6affe823d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','197cdedc-9618-4924-9eed-b18fbcd51aa3','2026-12-16 15:26:20'),('01a280a4-4dd0-7d7c-8147-5fd5f7cf72f4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','4ea2e9d0-4d0e-4948-bbc2-36a1aa110d16','2026-12-16 15:26:21'),('01a280a5-0292-7cc4-b3e6-490900829f92','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','c600a497-ecdd-4d15-8531-212f49dd5549','2026-12-16 15:27:07'),('01a280a5-066b-7add-a502-ebf6e87b4a8c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','35d64ef3-54ed-415b-8ccc-004aa0da01b6','2026-12-16 15:27:08'),('01a280a6-a460-78b0-8c0b-927e984443e3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','01c73f94-a371-494f-a3c4-7b8fab2d0e80','2026-12-16 15:28:54'),('01a280a6-a821-7fef-bb49-4160de38ef12','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','8e34d43c-f904-4c52-acd2-72fc1e4300fb','2026-12-16 15:28:55'),('01a280a7-cc9e-7b1e-b01b-81d40917d9d2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','quotation.accept','quotation','01a28002-6807-7ab8-b09d-a5fc5b05d741',NULL,'{\"accepted_revision\":3}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','d8daacdf-ecfd-4654-b9d3-a0b2ed941cd5','2026-12-16 15:30:10'),('01a280a8-f149-7c24-a91d-1fae08da67eb','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','022f3924-f714-4a74-9ca0-6dd276f534e7','2026-12-16 15:31:25'),('01a280a8-f555-72b0-917d-4a1e07a055b6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','f243c792-233d-41e9-b78e-5bc8d914d2ad','2026-12-16 15:31:26'),('01a280a9-5bef-71fb-a184-029d2c86dceb','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','fd2ced5c-482d-4d13-b1c0-9038a86503f7','2026-12-16 15:31:52'),('01a280ab-c0d3-77ef-b2a2-4049b903f395','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','03d98c8b-7d0c-4cc5-a0fd-a92d078adb9b','2026-12-16 15:34:29'),('01a280ab-c629-7a9f-a781-0e0230cd6c09','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','abfd84b3-963b-4b8e-94bc-dafb3daee907','2026-12-16 15:34:30'),('01a280b1-0eee-717c-b31a-10161794904b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','d981421a-d511-4c6e-9f15-14f2f3bb80c1','2026-12-16 15:40:17'),('01a280b1-e6ab-770e-b335-4561799ac5d7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.logout','auth_token','01a280a5-0e46-7595-9692-62dc913b9058',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','491ebc4e-de79-4bb7-a42d-c8a51a6ca535','2026-12-16 15:41:12'),('01a280b2-20f4-7e83-b1d6-c3c47102afb6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a466-7049-a2bf-46afc2d492fb','auth.login','user','01a27fe9-a466-7049-a2bf-46afc2d492fb',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','e775b27a-e0ae-4f01-8f64-ccd9bfab8c70','2026-12-16 15:41:27'),('01a280c4-ef22-79a5-b656-5da3d3119ca5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','690a30ce-1ea2-4998-9061-8dfc231c87e7','2026-12-16 16:01:59'),('01a280c8-36cf-74cc-9528-303a6e9fb58c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.login','user','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','02a8892e-1a79-4b42-98be-16ea1c5f0973','2026-12-16 16:05:34'),('01a280c8-8d0f-7f64-98bd-393a36bbf4fe','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.login','user','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','4e83c054-cb41-4f5e-adcb-274c700010c7','2026-12-16 16:05:56'),('01a280c8-eac3-7922-afd1-b13a0986d9dd','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.login','user','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','a12db996-142d-4975-9e2a-42f1261f0d69','2026-12-16 16:06:20'),('01a2811c-10a2-7ea7-b9f7-52dac44577f3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','345bcaa2-fdbf-4b81-8529-7f07ad051b9c','2026-12-16 17:37:09'),('01a2811c-1471-7c3d-ba4d-673ca9f56da4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a466-7049-a2bf-46afc2d492fb','auth.logout','auth_token','01a2811b-32ae-738d-a4a3-75db28d04c6f',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','ac7a0f7f-f4d9-45f8-aaae-aadc5bbaaa24','2026-12-16 17:37:10'),('01a2811c-3eb2-7570-a3cf-9325791b8b09','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a531-761c-a1a9-89886e7790ab','auth.login','user','01a27fe9-a531-761c-a1a9-89886e7790ab',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','4f1b77ac-9e82-4d52-9d6c-2a9ff269616f','2026-12-16 17:37:21'),('01a2811c-6698-710e-abd9-6118ef20f445','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.refresh_reuse_detected','auth_token','01a280c8-8d06-780c-9f56-08d01cc6d472',NULL,'{\"family_id\":\"8bd0def9-bbd2-4967-a6d2-d24d0ec77391\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','5aae1b51-84cb-48c3-9799-972fa30d1dcc','2026-12-16 17:37:31'),('01a2811c-71e4-7b53-babb-846f16ce914e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','922c3c1e-cfd6-4862-be24-748e18360d7a','2026-12-16 17:37:34'),('01a2811c-7c1b-7c76-b0d4-450ad6b06740','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.refresh_reuse_detected','auth_token','01a2811c-6471-7b37-b3bf-3ac03bbe807e',NULL,'{\"family_id\":\"8bd0def9-bbd2-4967-a6d2-d24d0ec77391\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','0c57050f-1a3a-4f51-93f9-4cd7b37e8e92','2026-12-16 17:37:37'),('01a2811c-9365-79eb-be97-3193fb162deb','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','6444282a-b66e-4fbb-a6b6-b8cb27969852','2026-12-16 17:37:43'),('01a2811c-b0bb-73a1-bd63-531fab78d09e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','b79272bd-65f8-4bfd-97ce-44569a860d5d','2026-12-16 17:37:50'),('01a2811c-b604-7595-82aa-434917f222b4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','9c473f80-5990-4795-99da-10fe492e54ee','2026-12-16 17:37:52'),('01a2811c-bb63-76bc-ae4a-17d2ac38bfc4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.create','agent','01a2811c-bb5a-747a-8880-3e01d34fbc77',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-CHK-7926\",\"legal_name\":\"Test Agency 7926 Pvt Ltd\",\"trading_name\":\"Test Agency 7926\",\"contact_name\":\"Test Contact\",\"mobile\":\"+919876547926\",\"email\":\"test7926@agency.in\",\"category\":\"retail\",\"credit_limit\":\"50000.00\",\"credit_days\":15,\"kyc_status\":\"pending\",\"status\":\"active\",\"id\":\"01a2811c-bb5a-747a-8880-3e01d34fbc77\",\"updated_at\":\"2026-12-16T23:07:53.000000Z\",\"created_at\":\"2026-12-16T23:07:53.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','b670a5d7-fc88-41fc-a8b5-73d3b34f21b9','2026-12-16 17:37:53'),('01a2811c-c159-7e56-8806-8c492f48a543','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.update','agent','01a2811c-bb5a-747a-8880-3e01d34fbc77','{\"id\":\"01a2811c-bb5a-747a-8880-3e01d34fbc77\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-CHK-7926\",\"legal_name\":\"Test Agency 7926 Pvt Ltd\",\"trading_name\":\"Test Agency 7926\",\"contact_name\":\"Test Contact\",\"mobile\":\"+919876547926\",\"email\":\"test7926@agency.in\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"pan\":null,\"gstin\":null,\"category\":\"retail\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"50000.00\",\"credit_days\":15,\"kyc_status\":\"pending\",\"status\":\"active\",\"created_at\":\"2026-12-16T23:07:53.000000Z\",\"updated_at\":\"2026-12-16T23:07:53.000000Z\",\"deleted_at\":null}','{\"id\":\"01a2811c-bb5a-747a-8880-3e01d34fbc77\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-CHK-7926\",\"legal_name\":\"Test Agency 7926 Pvt Ltd\",\"trading_name\":\"Test Agency 7926\",\"contact_name\":\"Test Contact\",\"mobile\":\"+919876547926\",\"email\":\"test7926@agency.in\",\"address\":null,\"city\":\"Jaipur\",\"state\":\"Rajasthan\",\"pin\":null,\"pan\":null,\"gstin\":null,\"category\":\"retail\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"50000.00\",\"credit_days\":15,\"kyc_status\":\"pending\",\"status\":\"active\",\"created_at\":\"2026-12-16T23:07:53.000000Z\",\"updated_at\":\"2026-12-16T23:07:55.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','205bbf1e-1ace-4768-8dd6-0e583b873a63','2026-12-16 17:37:55'),('01a2811c-c2f7-7e4d-8de4-436471974698','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.verify','agent','01a2811c-bb5a-747a-8880-3e01d34fbc77','{\"kyc_status\":\"pending\"}','{\"kyc_status\":\"verified\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','efd6295e-986c-421f-84eb-102700ca04ee','2026-12-16 17:37:55'),('01a2811c-c4aa-7385-899b-81f92d4c827a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.approve','agent','01a2811c-bb5a-747a-8880-3e01d34fbc77','{\"kyc_status\":\"verified\"}','{\"kyc_status\":\"approved\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','270c96af-f414-40cd-b8a3-1d2dbbf8caea','2026-12-16 17:37:55'),('01a2811c-c66a-7ab4-a3ae-7777e3747e1a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.block','agent','01a2811c-bb5a-747a-8880-3e01d34fbc77','{\"status\":\"active\"}','{\"status\":\"blocked\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','cda61c7e-ab9d-4760-bc88-453cb2644f80','2026-12-16 17:37:56'),('01a2811c-c85e-71a5-9752-fbdda97d3450','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.rate_create','agent_rate','01a2811c-c850-716c-ba87-84606c896d81',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_id\":\"01a2811c-bb5a-747a-8880-3e01d34fbc77\",\"rule\":{\"markup_percent\":7},\"effective_from\":\"2026-12-20T00:00:00.000000Z\",\"effective_to\":null,\"id\":\"01a2811c-c850-716c-ba87-84606c896d81\",\"updated_at\":\"2026-12-16T23:07:56.000000Z\",\"created_at\":\"2026-12-16T23:07:56.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','ec59fb05-1125-4bf8-a8c3-9104001214af','2026-12-16 17:37:56'),('01a2811c-cd4b-711a-b031-871ba85604f2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.create_login','agent','01a2811c-bb5a-747a-8880-3e01d34fbc77',NULL,'{\"user_id\":\"01a2811c-cd3d-7978-a9b0-18dd80b2d126\",\"email\":\"test7926@agency.in\",\"portal_role\":\"agent_admin\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','c1e96387-5b5c-4c90-aab5-6e64ed3630b9','2026-12-16 17:37:58'),('01a2811c-d2c3-7cac-8b95-3d990a88335e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','agent.delete','agent','01a2811c-bb5a-747a-8880-3e01d34fbc77','{\"id\":\"01a2811c-bb5a-747a-8880-3e01d34fbc77\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-CHK-7926\",\"legal_name\":\"Test Agency 7926 Pvt Ltd\",\"trading_name\":\"Test Agency 7926\",\"contact_name\":\"Test Contact\",\"mobile\":\"+919876547926\",\"email\":\"test7926@agency.in\",\"address\":null,\"city\":\"Jaipur\",\"state\":\"Rajasthan\",\"pin\":null,\"pan\":null,\"gstin\":null,\"category\":\"retail\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"50000.00\",\"credit_days\":15,\"kyc_status\":\"approved\",\"status\":\"blocked\",\"created_at\":\"2026-12-16T23:07:53.000000Z\",\"updated_at\":\"2026-12-16T23:07:56.000000Z\",\"deleted_at\":null}',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2f5130ef-b07a-4c5d-9549-412c6ebb3dc0','2026-12-16 17:37:59'),('01a2811d-f9d6-7672-aad4-70dad7abdc2b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','role.permissions_sync','role','01a27fe9-9716-7620-b97f-8a593ade098e','{\"permission_ids\":[\"01a27fe9-9084-796c-8417-38a77e265556\",\"01a27fe9-90b3-7b12-a6e5-af44a9741c95\",\"01a27fe9-90b9-724d-a1b0-ef5d632ca35b\",\"01a27fe9-90bd-7a10-8f0d-ea939528251e\",\"01a27fe9-90e6-7041-bb4f-c51cf6afce75\",\"01a27fe9-9155-730e-99cc-0b8c29bd329a\",\"01a27fe9-91c7-7cc8-98ca-0858d128404e\",\"01a27fe9-92d6-721c-9cd8-87fa978f2196\",\"01a27fe9-930e-751a-a86a-f1a04562cd0d\",\"01a27fe9-9316-7b74-bcdb-62792d72e578\"]}','{\"permission_ids\":[\"01a27fe9-9080-7c00-b107-e556016340f5\",\"01a27fe9-90b0-74b0-b534-b64385369d8a\",\"01a27fe9-90b9-724d-a1b0-ef5d632ca35b\",\"01a27fe9-90bd-7a10-8f0d-ea939528251e\",\"01a27fe9-90e6-7041-bb4f-c51cf6afce75\",\"01a27fe9-9155-730e-99cc-0b8c29bd329a\",\"01a27fe9-91c7-7cc8-98ca-0858d128404e\",\"01a27fe9-92d6-721c-9cd8-87fa978f2196\",\"01a27fe9-930e-751a-a86a-f1a04562cd0d\",\"01a27fe9-9316-7b74-bcdb-62792d72e578\"]}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','d03d5d2b-1d76-4273-ade0-69b1005d238a','2026-12-16 17:39:15'),('01a2811e-b49d-704d-ba8c-692e4df7f324','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','role.permissions_sync','role','01a27fe9-9716-7620-b97f-8a593ade098e','{\"permission_ids\":[\"01a27fe9-9080-7c00-b107-e556016340f5\",\"01a27fe9-90b0-74b0-b534-b64385369d8a\",\"01a27fe9-90b9-724d-a1b0-ef5d632ca35b\",\"01a27fe9-90bd-7a10-8f0d-ea939528251e\",\"01a27fe9-90e6-7041-bb4f-c51cf6afce75\",\"01a27fe9-9155-730e-99cc-0b8c29bd329a\",\"01a27fe9-91c7-7cc8-98ca-0858d128404e\",\"01a27fe9-92d6-721c-9cd8-87fa978f2196\",\"01a27fe9-930e-751a-a86a-f1a04562cd0d\",\"01a27fe9-9316-7b74-bcdb-62792d72e578\"]}','{\"permission_ids\":[\"01a27fe9-9084-796c-8417-38a77e265556\",\"01a27fe9-9088-7726-8db4-d95e5c41ea00\",\"01a27fe9-908c-7a14-a2c8-608350c5bee7\",\"01a27fe9-9091-7d64-b239-ae39491a3f33\",\"01a27fe9-9096-7b47-894a-c296c41393cf\",\"01a27fe9-909b-76f1-b3e9-dc39f92b9d88\",\"01a27fe9-909f-7f74-9487-6be1836906e9\",\"01a27fe9-90a4-7c49-91ec-9feec32d975e\",\"01a27fe9-90a9-72f9-add2-96e436e583f3\",\"01a27fe9-90ae-7712-80df-9971780aaec9\",\"01a27fe9-90b0-74b0-b534-b64385369d8a\",\"01a27fe9-90b3-7b12-a6e5-af44a9741c95\",\"01a27fe9-90b9-724d-a1b0-ef5d632ca35b\",\"01a27fe9-90bd-7a10-8f0d-ea939528251e\",\"01a27fe9-90c3-7560-9722-22e25910ace8\",\"01a27fe9-90c8-7147-bc15-304eaea7dcf9\",\"01a27fe9-90cc-7251-bfd8-d0acd9b5deac\",\"01a27fe9-90d1-7231-ab3f-00e4303cb4ef\",\"01a27fe9-90d6-762d-b429-8155ab8108fc\",\"01a27fe9-90db-75be-aa1e-449f53076605\",\"01a27fe9-90e0-7ed9-8701-bd648129e508\",\"01a27fe9-90e6-7041-bb4f-c51cf6afce75\",\"01a27fe9-90ea-7da5-8275-cc7e6bee062c\",\"01a27fe9-90ef-75a1-be66-02ef5f7dfc2f\",\"01a27fe9-90f3-75a1-ab2e-bf5bc98628fe\",\"01a27fe9-90f7-7f74-95e5-4c9cdbd79bda\",\"01a27fe9-90fc-7fe3-a79c-0cc07c743da4\",\"01a27fe9-9100-7e31-b11b-c27088620276\",\"01a27fe9-9105-7702-9e65-a531b447a6bd\",\"01a27fe9-910b-7c00-af0e-ad71daf5bbeb\",\"01a27fe9-9111-7d60-b2b1-d553e0762da8\",\"01a27fe9-9116-7def-a810-2e270074a54d\",\"01a27fe9-911d-76f1-bf5a-d91f8c7aeb4c\",\"01a27fe9-9124-7e62-a28c-a07790f92078\",\"01a27fe9-912a-7d22-9dec-3d20eb8a846d\",\"01a27fe9-9130-746e-be0f-1765387af2f9\",\"01a27fe9-9135-7989-93ce-00e46db64b40\",\"01a27fe9-913c-70a7-86b7-c9e55a0669a7\",\"01a27fe9-9142-7e3d-94de-be7fe9ac9a49\",\"01a27fe9-9148-7c1c-b3a5-33d43dbcbc31\",\"01a27fe9-914e-7c2d-94c2-516a6790b291\",\"01a27fe9-9155-730e-99cc-0b8c29bd329a\",\"01a27fe9-915c-7da1-9f51-c7366c5f9b6b\",\"01a27fe9-9166-72a3-9687-0ed80f018d70\",\"01a27fe9-9171-7e7a-a3ae-c3d4fe24fee6\",\"01a27fe9-917c-7716-a26a-a237714e168d\",\"01a27fe9-9187-70fd-816e-a7731e0c461f\",\"01a27fe9-9193-7389-9aab-ffb8c029ea98\",\"01a27fe9-919c-714b-92ec-366f9561939e\",\"01a27fe9-91aa-7ac8-830e-29ff3217d1f7\",\"01a27fe9-91b9-7178-bdf7-448649f0ee37\",\"01a27fe9-91c7-7cc8-98ca-0858d128404e\",\"01a27fe9-91d4-7839-9a64-a8cb78d9593b\",\"01a27fe9-91df-7958-92e3-af771ba6648e\",\"01a27fe9-91ea-75f7-952b-b9e932e8c6df\",\"01a27fe9-91f5-7887-b188-5d037df3171b\",\"01a27fe9-9200-7b9d-8621-c149d69a221a\",\"01a27fe9-920a-7deb-a5ab-87e994d706fd\",\"01a27fe9-9215-764d-85c2-9fcaa9de92dd\",\"01a27fe9-9221-7e49-bc3f-30b3a8ab9c34\",\"01a27fe9-922e-7968-b6d3-713badc54812\",\"01a27fe9-923b-7be3-ab74-f2f9ef6726fc\",\"01a27fe9-9247-7737-9d04-ff95b20df2ab\",\"01a27fe9-9252-7d70-a2a0-ced9897cf870\",\"01a27fe9-925e-7d58-935b-5a580dcbeca4\",\"01a27fe9-9269-79c6-9354-d46571a7ca2d\",\"01a27fe9-9273-735c-b85b-114a1e9c59d9\",\"01a27fe9-927b-76cc-9e50-104ce6aaf6e5\",\"01a27fe9-9282-7cb0-87e0-22179738ff87\",\"01a27fe9-928a-7edd-9b36-8f978574b960\",\"01a27fe9-9291-7b58-87cd-7b1441307929\",\"01a27fe9-9297-77ae-ab45-4cc7faf93747\",\"01a27fe9-929d-7b1e-9f4a-d3af83c49c29\",\"01a27fe9-92a3-7edd-89ab-cf81e0041601\",\"01a27fe9-92aa-78c8-9ec0-897d049507b4\",\"01a27fe9-92b1-79ae-a9db-14c780a9bdd5\",\"01a27fe9-92b8-75be-8e8f-9a7ae7bdd20d\",\"01a27fe9-92bf-7112-981b-e8c20289dea7\",\"01a27fe9-92c5-72f5-b7e9-d0f7283b67a7\",\"01a27fe9-92cb-7276-94b7-35ad1367c2a8\",\"01a27fe9-92d0-7c31-905b-e72c29758ac9\",\"01a27fe9-92d6-721c-9cd8-87fa978f2196\",\"01a27fe9-92db-790a-a2ad-548ba4191d9f\",\"01a27fe9-92e0-7f43-951f-81214b87dad7\",\"01a27fe9-92e6-7a7a-9862-7caf9d0a354e\",\"01a27fe9-92eb-7ff7-b969-19fb6dce13b9\",\"01a27fe9-92f1-7ad9-8181-d40f7b8a594f\",\"01a27fe9-92f7-7866-b37e-458c64e85f19\",\"01a27fe9-92fd-7483-a830-b52885303ea7\",\"01a27fe9-9302-7cb0-9ecc-dd0033797e7f\",\"01a27fe9-9308-7312-83ef-68cf913f0e69\",\"01a27fe9-930e-751a-a86a-f1a04562cd0d\",\"01a27fe9-9316-7b74-bcdb-62792d72e578\",\"01a27fe9-9322-7a10-a5d3-da546afbe9b0\",\"01a27fe9-932c-7c41-81d9-a5d74e0dd4c9\",\"01a27fe9-9335-71b2-9ee9-ff44abf0b3f8\",\"01a27fe9-933b-7897-a69d-3aed0757d6a3\",\"01a27fe9-9342-7dce-b09e-f0d09e7dcaff\",\"01a27fe9-934c-716c-b2d5-c1e26031b0cf\",\"01a27fe9-9354-713f-b79a-d4f045c6681e\",\"01a27fe9-935a-73a9-a14d-b17a309189f1\",\"01a27fe9-9360-73a5-8c90-ee821d2956d1\",\"01a27fe9-9366-7849-9678-919f9b858cd8\",\"01a27fe9-936c-7e9b-b14d-ac8b7ebc1d92\",\"01a27fe9-9374-78e1-9341-d869294229cc\",\"01a27fe9-937d-78d4-afc1-fbf0a383899f\",\"01a27fe9-9384-7fdf-8888-1e3ab02ee794\",\"01a27fe9-938b-77a1-aca0-35426b489d2d\",\"01a27fe9-9391-7fba-9236-4b2cb392b40d\",\"01a27fe9-9398-7ac8-a525-3d263cf85e2d\",\"01a27fe9-939f-7ce5-89cd-1f29227c090d\",\"01a27fe9-93a6-7db6-91b1-a98fba1eda69\",\"01a27fe9-93ad-7333-a297-24a5ae85b280\",\"01a27fe9-93b5-70cc-b7d1-098078fcf3f5\",\"01a27fe9-93bb-7c6e-a32d-12c906611206\",\"01a27fe9-93c2-712b-b673-5a843e9413bb\",\"01a27fe9-93c7-7a0c-9439-61a905482b82\",\"01a27fe9-93cd-7ec4-96ed-25a355691477\",\"01a27fe9-93d3-7e1c-9494-dcf53fe8f1df\",\"01a27fe9-93d9-78d4-a0a4-80b30cd99ddf\",\"01a27fe9-93e0-7008-b4b0-41b6d423b888\"]}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','bfb38b03-966c-4232-a684-16a81a8bbc93','2026-12-16 17:40:02'),('01a2811f-a5b5-711a-90ff-e995ed3b740d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','4d03b4ed-15fc-4f00-b124-aa97bfab81a6','2026-12-16 17:41:04'),('01a28120-0cff-7112-a276-595e871d2f2b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','a33acf12-91e7-4515-8df8-be05d7eb81d4','2026-12-16 17:41:31'),('01a28122-7ce8-7cc0-bc1d-a1d352c82268','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a531-761c-a1a9-89886e7790ab','auth.logout','auth_token','01a2811c-3e9b-792f-96cf-721d2caf39c4',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','41b73d87-fce2-4c98-a9b3-6d112f54c53a','2026-12-16 17:44:10'),('01a28122-bfc1-709f-b069-6dd9fc7dc281','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.login','user','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','c37fa440-46f0-4761-ae82-c5508f8a8ce2','2026-12-16 17:44:27'),('01a28123-0e31-7a4d-ade0-8173652ac784','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.logout','auth_token','01a28122-bfb6-7eb4-b8a8-db547009f14d',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','81943435-db02-4e0c-9dc4-4f51f19714da','2026-12-16 17:44:47'),('01a28123-4e14-71f3-b203-c0b9894189f2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','auth.login','user','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','203bba2a-415d-4103-a72b-34f84db6f798','2026-12-16 17:45:04'),('01a28123-6f37-76f9-a5e4-975b72b68004','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','auth.logout','auth_token','01a28123-4e0a-7326-87bb-59e2ed901f39',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','89e6af8f-b112-4898-a8f5-8654b25f44fc','2026-12-16 17:45:12'),('01a2813d-7153-722d-b8f0-1cdaab6a194b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','0c4a5f2a-1765-4061-acf3-76f465dd8702','2026-12-16 18:13:37'),('01a2813e-d9e2-7a2d-9d42-738f7db38c6d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','website.settings_updated','system_setting','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'{\"company_name\":\"JUST Tours\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','1ea7f9fe-c98a-4a21-8138-8f3f4d5ce301','2026-12-16 18:15:09'),('01a2813f-4c8e-7f4b-b236-7ce93cdf7442','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','website.settings_updated','system_setting','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'{\"company_name\":\"JUST Tours\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','ddf238ca-efc3-4bbb-8fb4-31f6743fff20','2026-12-16 18:15:38'),('01a28146-cf8c-74a7-abbf-6e46315eae7e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a28138-a3cf-7533-9c30-4a18ef49b648',NULL,'{\"family_id\":\"eb0e7bde-eba6-42f9-85d5-320871f5f7c7\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','a08506c0-905b-4021-bf9e-d9641f7700a7','2026-12-16 18:23:51'),('01a28146-ee9f-7b12-8951-6f181f3eb2b5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a28146-7520-713f-aabd-e71455ac7559',NULL,'{\"family_id\":\"eb0e7bde-eba6-42f9-85d5-320871f5f7c7\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','67325c56-1293-4044-9c15-48ffcae10765','2026-12-16 18:23:59'),('01a2814c-979b-7989-92e7-07513bb21947','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','4d521b4a-c683-4004-8e89-f9e6a93260bc','2026-12-16 18:30:10'),('01a2814e-8a2a-7435-9eca-7ac95a5f2907','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a28138-84b1-7d12-ac2a-fbcb7dae5fba',NULL,'{\"family_id\":\"aeb8f845-5c76-4821-8d9f-8c59d6033abf\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','f38b7c4c-6bc9-4bd9-a0a6-e9a5fd3c5c95','2026-12-16 18:32:17'),('01a2814e-baa6-7385-adf0-092d1aeffce9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','a40ea0da-c630-4ad4-bd26-bb73587c664c','2026-12-16 18:32:30'),('01a2814e-bf04-72c4-83af-02717bf77745','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a28148-e4aa-7e51-a1e1-4b08496c7551',NULL,'{\"family_id\":\"aeb8f845-5c76-4821-8d9f-8c59d6033abf\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','b4c56d9b-3a34-4d9e-ae7a-d211e6315beb','2026-12-16 18:32:31'),('01a28150-68ed-752f-8b87-ad2ca2201826','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','cdf0a8e6-bf34-460c-b516-d5d866e58d1b','2026-12-16 18:34:20'),('01a28154-06dc-76c4-8122-5823fddb310e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','b9a2e6c4-2308-4369-97ad-e0034ba024c6','2026-12-16 18:38:17'),('01a28154-355a-7953-b8fb-0c419525340d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.online_captured','lead','01a28154-3550-7181-924f-97e2e0dc58c7',NULL,'{\"lead_no\":\"JT\\/LD\\/26-27\\/0001\",\"source\":\"TravelTriangle\",\"provider\":\"traveltriangle\",\"contact_name\":\"Test Online Traveller\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','44da901c-73ff-419e-9ec4-3b326dd1ed00','2026-12-16 18:38:29'),('01a28162-0912-70c8-9195-0bf1666f5775','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a28154-06d0-7bbe-97c1-80c6cca3c101',NULL,'{\"family_id\":\"4c76b22f-761b-4756-928c-512c10289eaf\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','8adebc8f-b306-4cce-a3b9-809035feb39c','2026-12-16 18:53:35'),('01a28162-727c-76b8-bbcd-a9e6ff330ea6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a28161-faa9-7bbe-8323-523bde08d74e',NULL,'{\"family_id\":\"4c76b22f-761b-4756-928c-512c10289eaf\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','b46ce765-6189-4cde-ae7a-e662aa3c228a','2026-12-16 18:54:02'),('01a2816d-ebdf-7651-83ba-5ccf2f583132','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.refresh_reuse_detected','auth_token','01a28154-06d0-7bbe-97c1-80c6cca3c101',NULL,'{\"family_id\":\"4c76b22f-761b-4756-928c-512c10289eaf\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','5159a7ea-12a7-4463-8fb8-3f4c19983404','2026-12-16 19:06:34'),('01a28174-6f3e-751e-ab06-b2483bc1e07c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Symfony','d8a825ac-ece2-4d31-aab2-9526777bee65','2026-12-16 19:13:41'),('01a28174-74e7-76cc-8edf-e500aadde942','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a28174-6f33-7995-9cf6-06d54bd0ecad',NULL,NULL,'127.0.0.1','Symfony','d465b137-6048-4257-8453-122fa9fe077e','2026-12-16 19:13:42'),('01a28175-cf6e-73ef-91a1-7969d01806e2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Symfony','69bd3553-6266-4015-a7d1-76f8d1df0f12','2026-12-16 19:15:11'),('01a28175-d80a-79c2-9d6c-ae7356be1c46','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a28175-cf5f-7eb0-8c6b-8ad026291241',NULL,NULL,'127.0.0.1','Symfony','c3810ad6-0815-46f9-b474-06837c96d22d','2026-12-16 19:15:13'),('01a2856d-043b-7fc2-a527-16b8d0cca500','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','606e93a1-1fef-42d7-ba00-8c2d5633ecaa','2026-12-17 13:44:03'),('01a2856f-262e-707e-8c56-3d86acdf336d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.status_change','lead','01a27fe9-aa53-7af5-996c-9e9868d7216d','{\"status\":\"quoted\"}','{\"status\":\"follow_up\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','6eb450d0-85c6-4279-a144-8bef35ac656e','2026-12-17 13:46:23'),('01a2856f-2946-7306-80bc-47f79f3c31d2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.status_change','lead','01a27fe9-aa53-7af5-996c-9e9868d7216d','{\"status\":\"follow_up\"}','{\"status\":\"quoted\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','f8e4d41d-00ec-49e3-8b9e-88e88049c390','2026-12-17 13:46:24'),('01a2856f-4430-707e-b65c-3f805d1d1152','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.status_change','lead','01a27fe9-aa53-7af5-996c-9e9868d7216d','{\"status\":\"quoted\"}','{\"status\":\"follow_up\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','c2b07c61-874b-481d-a570-a142890aa1e9','2026-12-17 13:46:31'),('01a2856f-486f-7efd-85a4-9662eaf5908f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.status_change','lead','01a27fe9-aa53-7af5-996c-9e9868d7216d','{\"status\":\"follow_up\"}','{\"status\":\"converted\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','fe02f716-413f-4a6d-9a29-5714b8a9862f','2026-12-17 13:46:32'),('01a28572-07dd-7893-b648-537b23ecf002','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.create','quotation','01a28572-07ce-737c-a3d2-f0d7f63ef774',NULL,'{\"id\":\"01a28572-07ce-737c-a3d2-f0d7f63ef774\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0002\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27ff9-e223-7b8d-a31b-9e9d79eacd83\",\"title\":\"goa-loyal\",\"destinations_route\":\"Jammu and Kashmir\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-18T00:00:00.000000Z\",\"valid_until\":\"2026-12-25T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":2,\"children\":0,\"infants\":0},\"subtotal\":\"30000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"30000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"30000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"50% advance on confirmation; balance 7 days prior to departure.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-17T19:19:32.000000Z\",\"updated_at\":\"2026-12-17T19:19:32.000000Z\",\"deleted_at\":null}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','027f65d0-9f49-46db-944e-a011ab9b4294','2026-12-17 13:49:32'),('01a2857a-9e43-76e5-87e6-918cc3596875','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','node','fed3b0ec-0634-4179-b838-0cebda641ec6','2026-12-17 13:58:55'),('01a2857a-bbaa-7a24-ba52-816585bccbf6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','node','0c90552a-75b0-4975-ac83-694c36bd0706','2026-12-17 13:59:02'),('01a28585-a4c0-774f-ba33-3cae7d2e8fbe','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','node','cd99d413-b73c-4600-a5db-b96c1a8f941c','2026-12-17 14:10:57'),('01a2859a-e306-71ef-9ee6-e0dbd715f09d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.bank_reveal','vendor','01a27fe9-a9a6-7400-9278-e61e5d545b87',NULL,'{\"revealed_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','8f569244-68a6-461f-8d70-ecee88c9fe24','2026-12-17 14:34:10'),('01a285a4-5e41-79db-9317-547f19497ea3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login_failed','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"identifier\":\"admin@justtours.in\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','0bd234a3-08e8-470b-8d26-da4efce15f86','2026-12-17 14:44:31'),('01a285a4-777c-7d89-a704-48c17be500d5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','3c112ca1-af2e-4aec-91b8-c7831bccc64f','2026-12-17 14:44:37'),('01a285a7-4ce2-7e14-8e9d-ae0c02486f02','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.rate_create','vendor_rate','01a285a7-4cd7-7c97-8fe1-a2bb38536237',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"vendor_id\":\"01a27fe9-a9a8-79b2-92dd-8ce22ed60af1\",\"rate_type\":\"transport\",\"hotel_id\":null,\"room_category\":null,\"meal_plan\":null,\"vehicle_category\":\"Innova Crysta\",\"activity_name\":null,\"season_name\":\"Off Season\",\"pricing_unit\":\"per_day\",\"service\":\"Innova Crysta (Off Season)\",\"rate\":\"222.00\",\"child_rate\":\"0.00\",\"extra_person_rate\":\"0.00\",\"child_with_bed_rate\":\"0.00\",\"child_without_bed_rate\":\"0.00\",\"effective_from\":\"2026-12-18T00:00:00.000000Z\",\"effective_to\":\"2027-01-08T00:00:00.000000Z\",\"id\":\"01a285a7-4cd7-7c97-8fe1-a2bb38536237\",\"updated_at\":\"2026-12-17T20:17:43.000000Z\",\"created_at\":\"2026-12-17T20:17:43.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','1530fb3e-e244-4474-9922-3590e209e6c1','2026-12-17 14:47:43'),('01a285a7-4cef-77ce-bf2f-827f9ff75dcc','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.rate_create','vendor_rate','01a285a7-4ced-7947-9923-d6cbdf1d1d93',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"vendor_id\":\"01a27fe9-a9a8-79b2-92dd-8ce22ed60af1\",\"rate_type\":\"transport\",\"hotel_id\":null,\"room_category\":null,\"meal_plan\":null,\"vehicle_category\":\"Innova Crysta\",\"activity_name\":null,\"season_name\":\"Mid Season\",\"pricing_unit\":\"per_day\",\"service\":\"Innova Crysta (Mid Season)\",\"rate\":\"2222.00\",\"child_rate\":\"0.00\",\"extra_person_rate\":\"0.00\",\"child_with_bed_rate\":\"0.00\",\"child_without_bed_rate\":\"0.00\",\"effective_from\":\"2026-12-18T00:00:00.000000Z\",\"effective_to\":\"2027-01-08T00:00:00.000000Z\",\"id\":\"01a285a7-4ced-7947-9923-d6cbdf1d1d93\",\"updated_at\":\"2026-12-17T20:17:43.000000Z\",\"created_at\":\"2026-12-17T20:17:43.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','1530fb3e-e244-4474-9922-3590e209e6c1','2026-12-17 14:47:43'),('01a285a7-4cf6-7b58-852b-57f34f80e189','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','vendor.rate_create','vendor_rate','01a285a7-4cf5-70f1-b0b7-40599a865a0b',NULL,'{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"vendor_id\":\"01a27fe9-a9a8-79b2-92dd-8ce22ed60af1\",\"rate_type\":\"transport\",\"hotel_id\":null,\"room_category\":null,\"meal_plan\":null,\"vehicle_category\":\"Innova Crysta\",\"activity_name\":null,\"season_name\":\"Peak Season\",\"pricing_unit\":\"per_day\",\"service\":\"Innova Crysta (Peak Season)\",\"rate\":\"3333.00\",\"child_rate\":\"0.00\",\"extra_person_rate\":\"0.00\",\"child_with_bed_rate\":\"0.00\",\"child_without_bed_rate\":\"0.00\",\"effective_from\":\"2026-12-18T00:00:00.000000Z\",\"effective_to\":\"2027-01-08T00:00:00.000000Z\",\"id\":\"01a285a7-4cf5-70f1-b0b7-40599a865a0b\",\"updated_at\":\"2026-12-17T20:17:43.000000Z\",\"created_at\":\"2026-12-17T20:17:43.000000Z\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','1530fb3e-e244-4474-9922-3590e209e6c1','2026-12-17 14:47:43'),('01a290bd-5560-71a9-aa05-05d38892ebb9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','node','ba25e458-8654-4a2f-9d50-48c8e6e4e428','2026-12-19 18:27:36'),('01a290c3-2dc7-7ce5-985d-594bc8262666','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','node','1ce05589-c240-428e-909f-b3e9e0fe7a99','2026-12-19 18:34:00'),('01a290c3-3029-7c5e-99e8-be8cce1085f6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.update','lead','01a28154-3550-7181-924f-97e2e0dc58c7','{\"id\":\"01a28154-3550-7181-924f-97e2e0dc58c7\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"lead_no\":\"JT\\/LD\\/26-27\\/0001\",\"lead_type\":\"B2C\",\"agent_id\":null,\"customer_id\":null,\"source_id\":\"01a2814c-159d-7dca-b2be-4bf59ac38800\",\"external_lead_id\":\"traveltriangle:test-traveltriangle-66109109\",\"campaign\":\"TravelTriangle Test Lead\",\"utm_source\":\"traveltriangle\",\"utm_medium\":\"webhook\",\"utm_campaign\":\"TravelTriangle Test Lead\",\"salutation\":null,\"contact_name\":\"Test Online Traveller\",\"mobile\":\"+919876549999\",\"email\":\"test66109109@example.com\",\"destination_name\":\"Goa\",\"travel_month\":null,\"travel_start\":null,\"travel_end\":null,\"adults\":2,\"children\":0,\"infants\":0,\"rooms\":null,\"hotel_category\":null,\"transport\":null,\"service_type\":null,\"budget\":null,\"special_requirements\":null,\"priority\":\"medium\",\"status\":\"new\",\"owner_user_id\":null,\"team\":null,\"next_followup_at\":null,\"lost_reason\":null,\"raw_payload\":{\"external_lead_id\":\"test-traveltriangle-66109109\",\"contact_name\":\"Test Online Traveller\",\"mobile\":\"9876549999\",\"email\":\"test66109109@example.com\",\"destination\":\"Goa\",\"adults\":2,\"campaign\":\"TravelTriangle Test Lead\"},\"version\":1,\"created_at\":\"2026-12-17T00:08:29.000000Z\",\"updated_at\":\"2026-12-17T00:08:29.000000Z\",\"deleted_at\":null}','{\"id\":\"01a28154-3550-7181-924f-97e2e0dc58c7\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"lead_no\":\"JT\\/LD\\/26-27\\/0001\",\"lead_type\":\"B2C\",\"agent_id\":null,\"customer_id\":null,\"source_id\":\"01a2814c-159d-7dca-b2be-4bf59ac38800\",\"external_lead_id\":\"traveltriangle:test-traveltriangle-66109109\",\"campaign\":\"TravelTriangle Test Lead\",\"utm_source\":\"traveltriangle\",\"utm_medium\":\"webhook\",\"utm_campaign\":\"TravelTriangle Test Lead\",\"salutation\":null,\"contact_name\":\"Test Online Traveller\",\"mobile\":\"+919876549999\",\"email\":\"test66109109@example.com\",\"destination_name\":\"Goa\",\"travel_month\":null,\"travel_start\":null,\"travel_end\":null,\"adults\":2,\"children\":0,\"infants\":0,\"rooms\":null,\"hotel_category\":null,\"transport\":null,\"service_type\":null,\"budget\":null,\"special_requirements\":null,\"priority\":\"medium\",\"status\":\"new\",\"owner_user_id\":null,\"team\":null,\"next_followup_at\":null,\"lost_reason\":null,\"raw_payload\":{\"external_lead_id\":\"test-traveltriangle-66109109\",\"contact_name\":\"Test Online Traveller\",\"mobile\":\"9876549999\",\"email\":\"test66109109@example.com\",\"destination\":\"Goa\",\"adults\":2,\"campaign\":\"TravelTriangle Test Lead\"},\"version\":2,\"created_at\":\"2026-12-17T00:08:29.000000Z\",\"updated_at\":\"2026-12-20T00:04:00.000000Z\",\"deleted_at\":null}','127.0.0.1','node','c4cca12d-3f78-4122-8d71-49ad8a32eccc','2026-12-19 18:34:00'),('01a290d3-4f34-7cd4-a873-260bbf392c6c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','703499bc-9058-4a37-bc2f-527402cc7a10','2026-12-19 18:51:37'),('01a29a75-1e3b-79c6-a4d1-55a7c10b5ff8','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','83354d92-67cb-4b34-ae1b-c85f58fdcf4d','2026-12-21 15:44:56'),('01a29a85-9f89-75ae-995f-29dbf9cee266','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','5ffd1b74-e20e-4be8-a625-697a777ceaef','2026-12-21 16:02:58'),('01a29a87-ed6d-7d64-a051-7c1c76a14610','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','6862d0fe-b650-4c43-b2a3-18e9eac9f940','2026-12-21 16:05:29'),('01a29a87-f371-70d9-a44d-0dabdd5f1d4b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a29a87-ed63-77ce-98ad-8b2e085fcd4a',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','d5a51682-92ca-46ee-980a-ecc7c56f4da3','2026-12-21 16:05:30'),('01a29a87-f680-7906-b327-c8c0d2092f38','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','8711c2f3-b6f6-4fbf-af31-f38404aaed54','2026-12-21 16:05:31'),('01a29a87-fe9d-72c4-853e-1b1b1cf4dbac','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.logout','auth_token','01a29a87-f674-7e5e-b42c-d6d7c61e2702',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','758f36d3-426c-43f9-b2b6-f8e997fbc591','2026-12-21 16:05:33'),('01a29a89-4c01-77ce-ad9b-1657e059ba6a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','5206548f-1c6a-46ef-8b37-35971d7c6fff','2026-12-21 16:06:58'),('01a29a89-6106-7214-b1c8-745ca5b43732','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a29a89-4bf7-7093-a52b-3971143c9b27',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','7543a1fb-7574-4adf-8b68-bde1fa376797','2026-12-21 16:07:04'),('01a29a89-b4ef-7239-84b3-e6e3e49090d2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','5dea4fcf-d083-432b-b184-140c360c20dc','2026-12-21 16:07:25'),('01a29a89-e598-7c31-950d-754943ef259c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a29a89-b4e4-7dfb-bb77-7300c5e1ffb9',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','ac113d3c-cbdd-475b-a735-0d463ee35ebb','2026-12-21 16:07:38'),('01a29a8a-2273-79e7-b949-1a46318b1e64','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.login','user','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','5c5a9780-9447-413a-94c6-5d0cf2a2dc44','2026-12-21 16:07:53'),('01a29a8a-2e0a-7b2b-830b-ce2d193f54f9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.logout','auth_token','01a29a8a-2269-714b-8178-9252e6d3805d',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2c7d4769-c7a6-40e5-93ae-0441a4a26311','2026-12-21 16:07:56'),('01a29a8a-3099-7f4f-bd4d-e615155a186f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','auth.login','user','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','8e717320-3ba0-465e-a0bf-4c75c350c4a4','2026-12-21 16:07:57'),('01a29a8a-3b55-7506-bedd-429b8748a9d0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','auth.logout','auth_token','01a29a8a-3090-7774-a61b-2afebdf15ef0',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','e7a0283c-6263-4be5-86bd-1a85e4a55bfb','2026-12-21 16:08:00'),('01a29a8a-7520-74e9-82b7-0392188f01cd','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.42.0','35a4dbbf-33b0-4e33-abdb-250d93669792','2026-12-21 16:08:14'),('01a29a8a-9b80-71a9-b375-8b9296d41c58','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','99c29901-1302-4b7c-bc72-09d6b4e28f09','2026-12-21 16:08:24'),('01a29a8a-aaab-71df-aea6-5abf43338aef','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a29a8a-9b73-7db2-8756-8ac6890dbb00',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','17ed58dd-ec6d-4b77-981f-b8d3870b22d9','2026-12-21 16:08:28'),('01a29a8b-44ba-7c6e-a7e1-74921c176cbe','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.login','user','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','c45231fb-51fe-4e88-a551-ecb721d6816b','2026-12-21 16:09:08'),('01a29a8b-4a5a-7add-8c6c-1d75f0ad807b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','auth.logout','auth_token','01a29a8b-44b2-7245-bd9f-8c97afd6024f',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','4ba28fa4-f6cf-4c18-92c7-54d0dc740f03','2026-12-21 16:09:09'),('01a29a8b-4c23-75ef-a5a2-7b87d2c115dc','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','auth.login','user','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','3d5cca7d-e46b-4199-8624-3368c68e1c31','2026-12-21 16:09:09'),('01a29a8b-508e-787e-8860-2a778093331c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','auth.logout','auth_token','01a29a8b-4c1d-7568-bb07-531d6e0755e0',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','d3dfbd5f-9d00-4cb0-a8ec-d394a700edf1','2026-12-21 16:09:11'),('01a29a8b-524d-7702-a5a2-8b640cb13da1','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','5288ee05-852b-4ded-ac38-6749aa916908','2026-12-21 16:09:11'),('01a29a8b-5655-7d5c-bf0b-dc66284805e4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a29a8b-5247-72b4-ac23-4e9b8480fa7c',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','8a403c91-7f91-42a0-a06b-4febf8ff43b7','2026-12-21 16:09:12'),('01a29a8b-57ea-7687-9bef-e7a83c24af1d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.login','user','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','4fe84a4f-2c9d-4469-8d91-e8ab910413d1','2026-12-21 16:09:13'),('01a29a8b-5c5a-7d3b-9303-459acce58a03','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','auth.logout','auth_token','01a29a8b-57e3-74d9-8a87-9cf08a9c5c46',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','51e82ed5-42e9-4313-a727-e4be395c92db','2026-12-21 16:09:14'),('01a29a8c-589c-7170-b87d-f830bce5cdc9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a29a8a-7517-78c0-aa01-094059e2c5b6',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.42.0','4da95f5b-158a-4603-bf69-cf8046bdae7b','2026-12-21 16:10:18'),('01a29a8d-221e-7cbc-b1f9-a3b7455056ba','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.login','user','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'{\"ip\":\"127.0.0.1\"}','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.42.0','c4ed7110-54c7-44b8-876d-697fad270bee','2026-12-21 16:11:10'),('01a29a8d-e5ae-7170-abe1-e4734ee044ca','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','auth.logout','auth_token','01a29a8d-2215-7137-b2f5-0d194b122059',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.42.0','6940a66c-600d-46b4-89b6-d88af31a0b94','2026-12-21 16:12:00');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER prevent_audit_logs_update
                BEFORE UPDATE ON audit_logs
                FOR EACH ROW
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'audit_logs is append-only and cannot be updated' */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER prevent_audit_logs_delete
                BEFORE DELETE ON audit_logs
                FOR EACH ROW
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'audit_logs is append-only and cannot be deleted' */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `auth_tokens`
--

DROP TABLE IF EXISTS `auth_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `auth_tokens` (
  `id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `token_hash` varchar(64) NOT NULL,
  `refresh_token_hash` varchar(64) NOT NULL,
  `family_id` char(36) NOT NULL,
  `expires_at` datetime NOT NULL,
  `refresh_expires_at` datetime NOT NULL,
  `revoked_at` timestamp NULL DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `ip` varchar(45) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_tokens_token_hash_unique` (`token_hash`),
  UNIQUE KEY `auth_tokens_refresh_token_hash_unique` (`refresh_token_hash`),
  KEY `auth_tokens_user_id_revoked_at_index` (`user_id`,`revoked_at`),
  KEY `auth_tokens_family_id_index` (`family_id`),
  KEY `auth_tokens_revoked_at_index` (`revoked_at`),
  CONSTRAINT `auth_tokens_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_tokens`
--

LOCK TABLES `auth_tokens` WRITE;
/*!40000 ALTER TABLE `auth_tokens` DISABLE KEYS */;
INSERT INTO `auth_tokens` VALUES ('01a27fea-0caa-7106-afcd-8325fb19eab1','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','35684475488de6ba452388276db6301f28cf9c2583c2ad6416686871afd6cd29','e89d25fa2fa596843642b24c96b88aecfb454dffa17dd9e3dbfa0815d7eb90d5','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 17:47:54','2026-12-23 17:32:54','2026-12-16 12:17:56','2026-12-16 12:17:52','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 12:02:54','2026-12-16 12:17:56'),('01a27fee-d6f6-70a7-85f7-2fee6a9814fa','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','f42384e3713613b71e52e46905b7e0c132d62fb5741542507c2ae6c9a1bf431d','3c1adae6d373b3593ae68578f346493124dc3fb1db5c75bcf1fa1c34f799e5f4','2dae4c13-38b3-49a4-9089-60c9f3fabcb3','2026-12-16 17:53:08','2026-12-23 17:38:08','2026-12-16 12:25:43','2026-12-16 12:20:13','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 12:08:08','2026-12-16 12:25:43'),('01a27ff7-cd0d-7a93-be77-89771c7074bd','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','dcbd1a6d2192f32a058b93cbfc97e8a168fc4f68a3d2e39c864b4ef8f48bbf9d','730fc141110e24857647f991f636f7f3e11aa7a6d9b0bddf3b6847b2d0778f53','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 18:02:56','2026-12-23 17:47:56','2026-12-16 12:33:06','2026-12-16 12:31:31','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 12:17:56','2026-12-16 12:33:06'),('01a27ffe-f087-7014-affc-80c955aa4bf3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','fd1568438017a4fd146cb3eb55b19f910a7e1b42814be0e8fdd63ccdd98fe2da','0255177a40c7668db1e42481c26a516a5e76c94606e516da250f4e39ce44310d','2dae4c13-38b3-49a4-9089-60c9f3fabcb3','2026-12-16 18:10:43','2026-12-23 17:55:43','2026-12-16 12:41:51','2026-12-16 12:33:10','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 12:25:43','2026-12-16 12:41:51'),('01a28005-b033-7de3-9f2f-002d0e204e3c','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','11e10c5006d2493aa32a362cc1aa6127639e0c8d791bb981fb92ee46c5c50d1e','ff61a54415b0fe24aaa4c3e6027c1aed5fbc91fe84c801ba02124ebd4fc7151f','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 18:18:06','2026-12-23 18:03:06','2026-12-16 12:52:34','2026-12-16 12:47:56','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 12:33:06','2026-12-16 12:52:34'),('01a2800d-b38b-7fb2-a9e4-3610decbfb6a','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','e4b8dcf7834419f989a08fa5261b9b795bb5d68905dc3db7adffd45b6a579764','83f2633010496358dd671589a0aa79cb9d738bd867db90b4bac4a76d9149724b','2dae4c13-38b3-49a4-9089-60c9f3fabcb3','2026-12-16 18:26:51','2026-12-23 18:11:51','2026-12-16 12:57:17','2026-12-16 12:48:40','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 12:41:51','2026-12-16 12:57:17'),('01a28017-8402-7d37-895a-d1f5d1aeb1d1','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','41cbada152a7a71b9a6e2549cd53945d01a6f9b4ffb90f9d480934939273ab4c','54b00e2502bf5d106e96d6e0d873b211148d22349aea8b76647856686ec6bb70','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 18:37:34','2026-12-23 18:22:34','2026-12-16 13:08:06','2026-12-16 13:07:09','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 12:52:34','2026-12-16 13:08:06'),('01a2801b-d4df-72f9-b03a-c43846eae911','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','4289c3704b473a2e39675a431e2137d02e3ce211e8e75c8a9a0f5230ef81f5a5','f0aa1321b1351c3c57e31becdaa38ab6bfcf8ec25bc885cd793477a0ce946b42','2dae4c13-38b3-49a4-9089-60c9f3fabcb3','2026-12-16 18:42:17','2026-12-23 18:27:17','2026-12-16 13:12:18','2026-12-16 13:12:09','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 12:57:17','2026-12-16 13:12:18'),('01a28025-bc0f-7764-866d-bfb76d280aef','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','6a92df36c3ffbcffe8de03f8b4751fca8828eda9c8018960931239d72b878551','902967afffd0ec8f68787912b0066f5f188dcf0415144bb8e3456b8160d849dd','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 18:53:06','2026-12-23 18:38:06','2026-12-16 13:23:17','2026-12-16 13:22:59','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 13:08:06','2026-12-16 13:23:17'),('01a28029-95ba-7564-894c-b90d63219631','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','725e78f2b38e3cbe89bdfcaf23a31fa1e8f4fa6c050ca68b1ecfc3f2d309a28b','f3b83a05633fa9836c2d8f9106f456b2e4acca2a851b5ebfda335a4bde5cb903','2dae4c13-38b3-49a4-9089-60c9f3fabcb3','2026-12-16 18:57:18','2026-12-23 18:42:18','2026-12-16 13:32:35','2026-12-16 13:25:53','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 13:12:18','2026-12-16 13:32:35'),('01a28033-a2ff-7768-ac11-2f68c18de6fa','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','f77c084fd3d89cd957648d12a968e0e00582a0a0744cfd970c9dce8df31485d1','7111b596fedf7256ba84d9cda203dbbd95ed192376b4bccde5565058f31a3010','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 19:08:17','2026-12-23 18:53:17','2026-12-16 13:38:21','2026-12-16 13:38:07','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 13:23:17','2026-12-16 13:38:21'),('01a2803c-2841-7872-a829-7303223237d3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','b9469497a79a098569eb4024afc7c2021bafa0db7eb7b631f5a66358b3689673','5beccfad3ad1c0770a957672b7acaaf7235affd826e974b65120ace172576527','2dae4c13-38b3-49a4-9089-60c9f3fabcb3','2026-12-16 19:17:35','2026-12-23 19:02:35','2026-12-16 13:37:46','2026-12-16 13:37:23','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 13:32:35','2026-12-16 13:37:46'),('01a28041-1e6b-747e-aa7e-5dad3b0b4d65','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','a914c00074e644c0d04b44324a644dacede4a6d27731e52a2881dede8c924081','f8cbcacda6fcd569ba9be74d1fec4d4f37e93d979355c72a65aea032682f8934','9318ae35-892e-4ff3-9e11-ef54ec2331f3','2026-12-16 19:23:01','2026-12-23 19:08:01',NULL,'2026-12-16 13:41:53','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 13:38:01','2026-12-16 13:41:53'),('01a28041-6d8e-70f9-bd87-0148a95188b1','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','6385325ec326980c7a076e11b981c42fedb467e6e304dec1b4d2bdd794b95a01','98f90112530502147b6ac80f2e05d5deb08084fd1bb6cb594c72cee75e90fb12','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 19:23:21','2026-12-23 19:08:21','2026-12-16 13:56:40','2026-12-16 13:44:02','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 13:38:21','2026-12-16 13:56:40'),('01a28042-2f4f-713f-b6e9-ebb1de351fe4','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','6cc74ae66beb424b90e59f67e6fcddc131d9d50c76fa2c67df1e69367ccac6c7','515a43d47572bd894bcd549174e113cf6e404479d637228b0356d95253237405','0716dbef-27dc-415c-aca1-3785ffec4752','2026-12-16 19:24:10','2026-12-23 19:09:10',NULL,'2026-12-16 13:39:51','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 13:39:10','2026-12-16 13:39:51'),('01a28050-f408-7143-ade5-2e0f8291b0ed','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','72a7a6ab8e70303c9664ec4b021ce0549f2376b5767faa1dee7330f2e2b57e89','5e13a911ee2c95b21c1a58e55264dfc35ac963b532b99bd0fdc155164df7f400','6bb250e6-b792-4ac6-b527-6933e43f4731','2026-12-16 19:40:18','2026-12-23 19:25:18','2026-12-16 14:15:10','2026-12-16 14:06:58','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 13:55:18','2026-12-16 14:15:10'),('01a28052-3516-7866-9300-c3fcd5a1eff3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','fdec5da153506031a2073165a6043146a15c5cf2175afdd34d1e194dd25198f1','dbcfd579bcee1ef117bd296cf85b11857c0b4f976996f5281e866fcd2a5b916d','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 19:41:40','2026-12-23 19:26:40','2026-12-16 14:11:58','2026-12-16 14:11:16','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 13:56:40','2026-12-16 14:11:58'),('01a28060-337d-7dbe-a0a4-0b2c1d866ab8','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2a65c95512d7bf4e45c49e0d79ec59edb438f7a0c42ced761fca9a4365c9f367','cabdaef7ae27f56ec839f18e1ac1bf7de0e5c1fa2d45f6b1181db43490ba4858','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 19:56:58','2026-12-23 19:41:58','2026-12-16 14:28:04','2026-12-16 14:18:58','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 14:11:58','2026-12-16 14:28:04'),('01a28063-243e-7cb0-919f-f8e197427ae7','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','3e1f0c1ad61cfb787aa2d9551b9f5e2684a55b1f15a10ac99d03334622da587e','5b22448ae61ad6754d1ac30c33417c67f1b01c9a781d8430dd030d0fda316bfe','6bb250e6-b792-4ac6-b527-6933e43f4731','2026-12-16 20:00:10','2026-12-23 19:45:10','2026-12-16 14:30:13','2026-12-16 14:30:08','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 14:15:10','2026-12-16 14:30:13'),('01a28067-7475-78c0-8b20-c019b00a58b2','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','69c84acb6471d85086b259a560c0ac4a5161c2a5835806ee9201066a1163cf41','3cf20c279f1454594a20888140e0ed3b21dcb1dfb943074e063a480b0471b915','60420e8b-2eb4-469b-9146-f19d7ab8163b','2026-12-16 20:04:53','2026-12-23 19:49:53',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:19:53','2026-12-16 14:19:53'),('01a28067-a6c4-77be-a9e7-1cdd12414005','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','27178020b0d5d41b2c4d68cacab733b1cbfb5f26d745f6fee43a7467e884cd42','ade69ae0235d6af769507abe00d694dc60bfde9bbf0db8fe953aa3c56e0d21fb','24ea066d-d665-4fa6-9de9-711bf1a63d50','2026-12-16 20:05:06','2026-12-23 19:50:06',NULL,'2026-12-16 14:20:08','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:20:06','2026-12-16 14:20:08'),('01a2806a-4431-7e3d-8d08-4ae26ce432e2','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','1fc81d7d72f8ede90841a8e795aaf30a26fc684faa148c7f7b2e9014d19ccafb','4e682d28b8fa7618cf574b7c641cecfbf8666aa1e7d4f941317f889a7bca6746','bd94098d-69f4-4e90-9858-4d6fef653315','2026-12-16 20:07:57','2026-12-23 19:52:57',NULL,'2026-12-16 14:23:00','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:22:57','2026-12-16 14:23:00'),('01a2806c-e483-7a93-838c-e0c334a0c545','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','890caaf659a321c621ab36a53080bd7361b12dc6fe37a40661fbba2d7d46b701','c5a19410d689814e54443e943904a756c3e68388ef59b6f04d98917ae61a1911','436c3507-a6e1-4ed9-b279-2dbe7535247f','2026-12-16 20:10:49','2026-12-23 19:55:49',NULL,'2026-12-16 14:25:51','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:25:49','2026-12-16 14:25:51'),('01a2806e-f350-7fd7-9785-f7efd8e46216','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','f6f305009b3d11e32fa6bfd006d7a3ef49545a8486dc200c36792c2931f1e353','ab34f6ae2aa4ef5e40af0838ebc3cdbe3f3655a9883f18823ab28c0f4b5865ba','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 20:13:04','2026-12-23 19:58:04','2026-12-16 14:44:52','2026-12-16 14:40:32','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 14:28:04','2026-12-16 14:44:52'),('01a2806f-3592-76d4-a7d2-b7a7c2980d47','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','cfd06d7a784d0994ca4e456673abba024dafa28190bbdc8efa5cf2f408b9912b','83eaabb92c57e320612298a33fd8bdf7de621a2002f919faf070fd0de2a22df4','baf2702e-d3fc-481a-93cf-b079af08be4a','2026-12-16 20:13:21','2026-12-23 19:58:21',NULL,'2026-12-16 14:28:22','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:28:21','2026-12-16 14:28:22'),('01a28070-ea96-7f3f-9512-60f52e9ba38b','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','9eb6595154ee803c9fe7a8e36e75f951a9d970c174ebbd73cd72903ee9e71f2a','808880ca00edb7666830d484da5427599da0e84076534e42441d8a366d2fb4a9','6bb250e6-b792-4ac6-b527-6933e43f4731','2026-12-16 20:15:13','2026-12-23 20:00:13','2026-12-16 14:46:07','2026-12-16 14:42:59','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 14:30:13','2026-12-16 14:46:07'),('01a28071-1c5a-7974-b56a-e2676eadda7c','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','63cd02a52ba0811495f8542783ad233f992fdf716ede417bb66a47406ceb0ea0','decbbf96eca8d322073583b028854685f40fd37f4b871a842a415f70a8ba483a','39f2c212-fd75-48f5-95e3-0bcdd8a84250','2026-12-16 20:15:26','2026-12-23 20:00:26',NULL,'2026-12-16 14:30:29','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:30:26','2026-12-16 14:30:29'),('01a28072-bc78-74f9-b370-6b38868855dd','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','0b4410bf6e4d4c40cfa381ef60f30b698a2eea33ee0f6a8da7d0139b5971a73b','a8cb2d3049c3dcbb12d54c371cb9ecf059d5fc304d4fad65bb017548f8432d1d','1e47eb7a-d4ed-49cf-8a2f-68b4390e9901','2026-12-16 20:17:12','2026-12-23 20:02:12',NULL,'2026-12-16 14:32:15','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:32:12','2026-12-16 14:32:15'),('01a28076-0bb6-7400-97c1-33005c3bed84','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','b63a3ccc079b8e33e17f9097e54feef6f3e34e56eef9069c7eddfa4abae89eea','41d9f344ef7d5ea261a1fb0431aca249b8fa44e49dcdaf8d26d6e60190e1b4e8','30b834c5-bbe4-472a-bf8d-773110a53204','2026-12-16 20:20:49','2026-12-23 20:05:49',NULL,'2026-12-16 14:35:51','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:35:49','2026-12-16 14:35:51'),('01a28076-62ab-7b33-9f16-024cc054b4e3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','d024a861759ec77d3f2d55ea27efa27fb3fac82981a7549a29b81ef4aa4c6589','664cb1609b8e175b45c44b9d0b2e459de1deb345f640db4f968790f64885f01b','77525df3-a9bd-49af-ad5c-2a4c06fbf1cd','2026-12-16 20:21:11','2026-12-23 20:06:11',NULL,'2026-12-16 14:36:12','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:36:11','2026-12-16 14:36:12'),('01a28078-2955-7b81-8f10-f0647108124b','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','7c167a24e5b57af6ba9b77433721ee2725e5e42df022a5ac7c2da2cb57c7ee94','d0e90a2bee6285cd1f837960cbfd88a5c348b40da034dce318b447949d370c6b','b2211170-eebc-4c6b-aaee-7f416910f55b','2026-12-16 20:23:08','2026-12-23 20:08:08',NULL,'2026-12-16 14:38:09','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:38:08','2026-12-16 14:38:09'),('01a28078-db7b-7056-ad68-1f9486c8f2d8','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','69ab29b129a1354486fc9dba89b9f3a97d0604db56a11e2d3ecc7e44df02620f','cb31606ca16d73adc49924c5249d36599f86c2a0fdbb1df88810982fa3ade640','144dc102-d993-4c5e-ad71-f3ca32a80769','2026-12-16 20:23:53','2026-12-23 20:08:53',NULL,'2026-12-16 14:38:54','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:38:53','2026-12-16 14:38:54'),('01a2807a-ea0a-771e-925a-5b70ab484764','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','515e4ab4fa8d10d7978345e8cc48d585b99c50ce97c3af3a1390d92c0776031c','3e00d1c41c2618bc372757e2e50f833badb4ad48764367a25ee254e0711f648b','0d6fee96-4669-4701-b93f-c171f246707a','2026-12-16 20:26:08','2026-12-23 20:11:08',NULL,'2026-12-16 14:41:09','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:41:08','2026-12-16 14:41:09'),('01a2807c-0ecb-7e51-b02f-5b357eea186b','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','fb689293e0bd92233ca00ddd9f86e81cc6aa20faa6bb54b4185cff3d5cd193ff','b684bd0a3de22bab3808c19cc6d4a11b768428667c74e1a6c5f1b5df7ed61e28','4ccb73e0-b5e8-4d42-b880-bbbc83dde620','2026-12-16 20:27:23','2026-12-23 20:12:23',NULL,'2026-12-16 14:42:25','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:42:23','2026-12-16 14:42:25'),('01a2807d-4fd6-70e1-9079-442abaa80349','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','75861f160bec8e2c2111fe163f5b49998470725e0e0122d2d9d42188bc8e1730','f7dc817504a2aed712dcc4f0db25c3d2815c9471fb92472823c6864e15bba463','c848456e-4ad5-4068-9c69-c4658a15c109','2026-12-16 20:28:45','2026-12-23 20:13:45',NULL,'2026-12-16 14:43:46','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:43:45','2026-12-16 14:43:46'),('01a2807e-5359-74b4-984c-7eeafe5324b3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','a800a2416950805fc3a899667c24442fd0e07ec1e1b33bd053c7eda1986f0bac','ff21e9020acf88ce81d7587d7cfdb2684c9f12dd3192534a5f5aee0a0f7ed1fa','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 20:29:52','2026-12-23 20:14:52','2026-12-16 15:00:14','2026-12-16 14:59:43','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 14:44:52','2026-12-16 15:00:14'),('01a2807e-9ebd-781c-a3d4-69baa52b8b35','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','29b74d4da7382cf1fe5826f8888f83e0e29e136fa0ad65ff140d69eda834b825','f2c3c05a2fc43468ea11418f810ca779f78c9cad092c34ceeb7b94d908218fa1','97eb05c8-668f-4799-92c1-08e17db67c6c','2026-12-16 20:30:11','2026-12-23 20:15:11',NULL,'2026-12-16 14:45:14','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:45:11','2026-12-16 14:45:14'),('01a2807f-7b1e-7f78-9996-02e9ade56c4d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2a55c248b745a74d0bdac58d954def3aefa64d1ac20dfcdca1157756efbab922','a323bce60cb2585bc6d45c69a1056f4a1961219df52f357ab687a914316357f2','6bb250e6-b792-4ac6-b527-6933e43f4731','2026-12-16 20:31:07','2026-12-23 20:16:07','2026-12-16 14:46:08',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 14:46:07','2026-12-16 14:46:08'),('01a2807f-f15c-7316-bcb7-49e8e75c8922','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','a2c623d322e153a9b7c39476c7a78607285c9d26d3efbdde0da3483518619deb','4d0e947c37553b2474c0eeff2239b7b6954b5a9384d99f8483ecfc39adac14b6','86fe5f41-8daa-4de7-bacd-4d272580d439','2026-12-16 20:31:38','2026-12-23 20:16:38',NULL,'2026-12-16 14:46:38','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:46:38','2026-12-16 14:46:38'),('01a28081-3f69-767a-939e-c261303f01a3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','4f1c04d0f6c3a97e01ec63ae894ebe6fed3c2695db71bd84b1953babcdfc4f4b','0a5cacfe39ae969e908326a0756400e115d9f003832d18cd8150ddf5459e534b','2257f3ad-7e84-4b70-80eb-51cf4842a0fe','2026-12-16 20:33:03','2026-12-23 20:18:03',NULL,'2026-12-16 14:48:04','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:48:03','2026-12-16 14:48:04'),('01a28081-c86d-7553-847e-73bc3e36d487','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','05e311773d91ef7e1ce322e43a49982cd37ec81bb781bc8430a11de14c5756c7','20f675a6caf57a1e0cf88998cbef482aa7a73b949e09dfcf4bed3df93c5df41b','dcb5a9e9-dc56-4b5e-94b6-d396a5dcd428','2026-12-16 20:33:38','2026-12-23 20:18:38',NULL,'2026-12-16 14:48:39','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:48:38','2026-12-16 14:48:39'),('01a28082-8077-7b06-ab09-3b212fd76355','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','a86e20d50a69e131e74bb5c9cbd6321585df9ae99fc91215d7e2008ee41b7c3c','1182d9708bd7351bbcbbcd7d3fa0f0428fbbb88800b6dbf579fd66f34f2845cd','7620788a-e705-43f1-9d78-357ea70202bf','2026-12-16 20:34:25','2026-12-23 20:19:25',NULL,'2026-12-16 14:49:27','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:49:25','2026-12-16 14:49:27'),('01a28084-348d-7795-9e0b-53ac36321519','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','367e71c3dfa063686335eebe6785254b7dd29d2451a063efb7fbb087f9e68066','042be994636e92a8c8ca0a6acb12852ae1dc71d9882ecab048a4112f10b62e84','7c48106d-739d-491f-b78f-98a49fc3bea1','2026-12-16 20:36:17','2026-12-23 20:21:17',NULL,'2026-12-16 14:51:18','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:51:17','2026-12-16 14:51:18'),('01a28086-5704-78ed-acd1-4b884431498c','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','f0203c2fcd1f3dbea21f5a5218478760b1ea7235cbdd1410d9aabae5210af6fb','29ff2433f7ef9a07c26371738dbff6d9907f46bd60e0aba5f3c41d1fa6dc661d','b64001bf-f9d6-4deb-afab-f0f7c936d42c','2026-12-16 20:38:37','2026-12-23 20:23:37',NULL,'2026-12-16 14:53:37','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:53:37','2026-12-16 14:53:37'),('01a28087-80af-77ca-8d1c-b762265e32b3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','e6589fc5969dd4294843bc5480dfba04349b90b7b2da2bca0109e74b23c3cc4f','9cb3cfc92295132659f59ffc02bf6a54c121897e2804c6a4ea2740a6923be1da','d9c8a9d5-bf17-4603-8a14-066e49022fbb','2026-12-16 20:39:53','2026-12-23 20:24:53','2026-12-16 15:11:09','2026-12-16 15:08:56','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 14:54:53','2026-12-16 15:11:09'),('01a28087-8dac-769f-9c4e-21cae505333f','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','38f1aec5879b9cb77746d948e35102545f94bcce3f6380c5e822d0b28c9b97e6','727f3e592a04d9c676cdb8a2076919097cd8edfbd655c6ae0f5a352d5b0c58b8','b73a3105-224a-4d86-b954-90e88cf030df','2026-12-16 20:39:57','2026-12-23 20:24:57',NULL,'2026-12-16 14:54:57','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:54:57','2026-12-16 14:54:57'),('01a2808c-1b90-7f1a-a69a-130fae5b321e','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','148c6ea4a67535963e25789600d5bedd2ab96aab0be70ad9f1af976441f5f60a','6b9a1e07f48ff57c952d895a02a2cc7a5d3e20255f5fa0510878a31c02103406','b57fedd6-2995-41be-8ec4-321bf4ef827a','2026-12-16 20:44:55','2026-12-23 20:29:55',NULL,'2026-12-16 14:59:56','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 14:59:55','2026-12-16 14:59:56'),('01a2808c-678e-773b-9353-cef289b2daeb','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','28c14d2f228065aac72d605b60af249f8059d8a2a571d69f7ff907f41ed56c26','326ccbb3359a7d32c18523e8d6e7c593ecc20ea7f9ba13de801a03842c199a0e','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 20:45:14','2026-12-23 20:30:14','2026-12-16 15:15:31','2026-12-16 15:15:01','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 15:00:14','2026-12-16 15:15:31'),('01a28090-5ea4-704d-8e0d-37ece4512861','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','5141a0b13711df82258d1db8840da17422745b8eb1ab044af7cf4ae9c40db86a','53724f079ad944696ef7614b5ac4f3c9650e0a5b812b01a0b63e19b0970f9b48','896fe36b-6e03-4871-b361-8f51a2cd7e77','2026-12-16 20:49:34','2026-12-23 20:34:34',NULL,'2026-12-16 15:04:35','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:04:34','2026-12-16 15:04:35'),('01a28090-d07a-7e9f-ba1f-d82872aedd5e','01a27fe9-a386-7045-8e99-750f02bf370c','6c39e96dbdf60fdd37474e9b495974f1b559ab7b828e0092128dd36eb68e93ed','ba84a2b2aa69edf8a24c3b0ff024b52d550a50fa25e1933c5e08525ef21973dd','7ca23432-a0ab-4a83-8198-a3643d782a0a','2026-12-16 20:50:03','2026-12-23 20:35:03',NULL,'2026-12-16 15:05:05','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:05:03','2026-12-16 15:05:05'),('01a28090-d9f2-74f1-9a15-a9aec408aab5','01a27fe9-a531-761c-a1a9-89886e7790ab','4f3678e693cc96363923da38a67de4299e8797fadc9c5d1a20dfea77ac6f16b8','a7246dd734546d7ab4125669a8efc8fc703a6c4fc10f97db5c9339f6e0fcf420','1cf40922-9089-4d09-a1ca-9ec61374ec4b','2026-12-16 20:50:06','2026-12-23 20:35:06',NULL,'2026-12-16 15:05:07','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:05:06','2026-12-16 15:05:07'),('01a28090-e18c-7d8d-bc95-5acd3075edb7','01a27fe9-a466-7049-a2bf-46afc2d492fb','ea961044e05f70065f31f809c7bbeabba7577b1821b780aa425bfd20c4a8b213','61ff79a369c606f21e8a4af76bbfcb05a90a1a12d0f4d062a71280b9cf422e0d','1b6defb2-0648-4749-93f0-51663beab178','2026-12-16 20:50:08','2026-12-23 20:35:08',NULL,'2026-12-16 15:05:09','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:05:08','2026-12-16 15:05:09'),('01a28096-6674-7b06-bf38-3f55d11218bc','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','0de1a633c96c446dc23cba70eb10234c25be369d9c0fc889664e6c7c1809e3dd','bc036663e6e84676d517a4d01440775881badd84a6f87dd2df23972d665de7cd','d9c8a9d5-bf17-4603-8a14-066e49022fbb','2026-12-16 20:56:10','2026-12-23 20:41:10','2026-12-16 15:11:19','2026-12-16 15:11:18','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 15:11:10','2026-12-16 15:11:19'),('01a28096-8a1e-7cd9-8401-b387fd706d84','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','1186dbf9739b772fee6283c458e20ef118e94c1f5967dadec4957118999daf70','e674201b15a2255144244f464b93f7c49e659ff3a6f08ab34502e1fa8623392c','d9c8a9d5-bf17-4603-8a14-066e49022fbb','2026-12-16 20:56:19','2026-12-23 20:41:19','2026-12-16 15:11:23','2026-12-16 15:11:23','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 15:11:19','2026-12-16 15:11:23'),('01a28097-4efe-7902-8990-aa2149456862','01a27fe9-a386-7045-8e99-750f02bf370c','ff8facafb875f0cd5b1d850009d8066a4a0855e276fb13d42fcb8515626ca64a','816a206a2b30e485fce4e73ad7af1fdb4786dc539263430eeea2afbb414e5ce4','f432ddc9-94e9-46d9-aaea-7bc5ff7f136b','2026-12-16 20:57:09','2026-12-23 20:42:09','2026-12-16 15:27:10','2026-12-16 15:27:06','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 15:12:09','2026-12-16 15:27:10'),('01a28098-9c1f-7072-af6c-7b3b769a9105','01a27fe9-a386-7045-8e99-750f02bf370c','3b0d1109754f3c1c3868dc36315a1c7e663e1603af2e53df41802e076b391902','056b700c661acf2a60c610d612ad0f21f1bddd5ed1f6043a1691f05117ab2671','6b5a9232-64a2-4d7d-be9c-d99d67707b35','2026-12-16 20:58:34','2026-12-23 20:43:34',NULL,'2026-12-16 15:13:35','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:13:34','2026-12-16 15:13:35'),('01a28098-a39b-78dd-bcfb-a7b3c1d09dbe','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','ef98541d52b09e45cc4e1323a08aa7f5496027f638dddc14125ae9aebe842935','ce5029b697e35689bb44789fb99120abb8ae95f3a37b285bbc1778a2c7cf28dc','28dead93-aa68-4f0b-aa60-ca5434beff95','2026-12-16 20:58:36','2026-12-23 20:43:36',NULL,'2026-12-16 15:13:37','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:13:36','2026-12-16 15:13:37'),('01a28099-89c3-778d-bfe5-942356e14748','01a27fe9-a386-7045-8e99-750f02bf370c','bbaa3ac711f346e82377a4a4906cffc72b4a2605cff0ad41c5c3547f6a5fd172','3ce497342bbd107bc1ecd2e1d1d2327022351e985d2b75488d9d70ebf5d18445','68fc64fd-f217-4546-ae15-745eb52ce9d5','2026-12-16 20:59:35','2026-12-23 20:44:35',NULL,'2026-12-16 15:14:37','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:14:35','2026-12-16 15:14:37'),('01a2809a-65e8-73b2-9239-41d8992a3570','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','53995f7b1ab7e0f6a534e3175dc3d0b13b6aa34e0e320a0fd6b8fc202a7dd2a0','e9ee45de2741c16ad541192292207765d11190089751f1e0f1f86839b5654116','9a154f3b-9496-47b1-8a90-8916f49d0029','2026-12-16 21:00:32','2026-12-23 20:45:32','2026-12-16 15:19:21','2026-12-16 15:19:21','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 15:15:32','2026-12-16 15:19:21'),('01a2809e-0480-72e5-a162-696a293d925e','01a27fe9-a386-7045-8e99-750f02bf370c','85d63550273d81bcb740213bf271e8030dd0e26b86366133a246de0353958e6a','90ab956592aa4c99ef195a77cc4dcb92b733434bdef8351de3dc86bdeab00ddd','f9c9f690-041c-497d-85b3-6a97aa39205a','2026-12-16 21:04:29','2026-12-23 20:49:29',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 15:19:29','2026-12-16 15:19:29'),('01a2809e-2017-772f-a057-de1cf56a47a6','01a27fe9-a386-7045-8e99-750f02bf370c','b196520a7f8c7426eb16b0863187e42ee265c544a45443071537a76de28e0fea','3b4cb970bd948e985d98705b7ebd2a77e3e72b89f0bd5e30e0b7d03e00be5f9c','d8d6fa00-eaa4-4066-a856-a3b745b87369','2026-12-16 21:04:36','2026-12-23 20:49:36','2026-12-16 15:34:57','2026-12-16 15:34:26','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 15:19:36','2026-12-16 15:34:57'),('01a2809e-4443-7c04-837a-95fb055e68dd','01a27fe9-a386-7045-8e99-750f02bf370c','96e4428163a4a44430719d7cbb3faa9245a019b2e6471b8fde89a997d73798bf','72f95bba1fe4cca0f92efae5e8dad0d54d0e8309dfa86b7ecf0b25e71aa6769c','6f6d9412-e535-46e2-bb00-c980ac2ac516','2026-12-16 21:04:45','2026-12-23 20:49:45','2026-12-16 15:35:02','2026-12-16 15:34:31','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 15:19:45','2026-12-16 15:35:02'),('01a280a1-16aa-7547-ad7f-a3a5a9dbef26','01a27fe9-a386-7045-8e99-750f02bf370c','d6478a18f8dbbcc158bf5fb4c3947d6e6c796d1eead7a82480bf91234d8decb5','cb5a37172961321daf7a63bf163f67116c8ea13c894e4ec696fffaa03aeff6d4','7d1548a6-2ef5-4146-9cee-d056d9bac3f0','2026-12-16 21:07:50','2026-12-23 20:52:50',NULL,'2026-12-16 15:22:53','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:22:50','2026-12-16 15:22:53'),('01a280a1-2ad6-7ab0-86b4-dc1a1ccd253e','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','b3deb2f29bc8d06198c764357c7d2d10934b0db66eb37ed4d7444d33c2fdad47','b01e60c4cc22a9fbb6ad882c2bfb3edb8895e666ceb231e986765e88ce714cfe','7633b2f5-a9db-47db-8bdb-70634fde94dc','2026-12-16 21:07:55','2026-12-23 20:52:55',NULL,'2026-12-16 15:23:05','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:22:55','2026-12-16 15:23:05'),('01a280a4-49d1-7cbc-95c7-a30570c74fc8','01a27fe9-a386-7045-8e99-750f02bf370c','21d0b84c28cb8f8007cbf0e0f0357e96f0f9d9b9d0cc7ae95f49c48e3db618e5','4670b0a698b5698762ee8bcf28b1c02d1cc2b5d3b6d8e3e0af0e51e20ed311ea','624728c3-e34b-4cfe-b06d-2231b030a3d7','2026-12-16 21:11:20','2026-12-23 20:56:20',NULL,'2026-12-16 15:26:27','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:26:20','2026-12-16 15:26:27'),('01a280a4-4dc5-73a1-8338-01f2e395fbda','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','32864ed03d7c6a23fc17be3087e3f695e735b747debd4eb936a6bd71c02a972b','952e91ac4606b4a9d7b130b3d862f57902b0e033f3040ed79284267d0e48c4b4','0ea66479-4dfc-4bbb-9e44-b317b509193f','2026-12-16 21:11:21','2026-12-23 20:56:21',NULL,'2026-12-16 15:26:26','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:26:21','2026-12-16 15:26:26'),('01a280a5-0283-7e97-b8cd-43733ce44411','01a27fe9-a386-7045-8e99-750f02bf370c','795586b1f1e9a6e04f4daf3703bc4a0556d95272e03a54a7c7cc2f0b0ed58bba','e36922341265d7df0c76ae15264315f9012f2292f34e02bf1c786d95b04ef027','46efdc00-ea7d-4fa1-8949-f1d7c1cc248d','2026-12-16 21:12:07','2026-12-23 20:57:07',NULL,'2026-12-16 15:27:16','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:27:07','2026-12-16 15:27:16'),('01a280a5-0654-7824-b1b1-d94747996861','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','14329c77d6c46facdea693ee3d9f50450cabd74bb20bff7908d4101cafad0f8e','56c58969302b3f26791731cbf3defcad0a225db5cfbd47cfcc1de3caa31baa8c','12147ce8-0e5d-4721-b50e-737238ee3f36','2026-12-16 21:12:08','2026-12-23 20:57:08',NULL,'2026-12-16 15:27:14','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:27:08','2026-12-16 15:27:14'),('01a280a5-0e46-7595-9692-62dc913b9058','01a27fe9-a386-7045-8e99-750f02bf370c','7d422ad9a34c0cbad9341d58124737d36448babf020df7320f94c46993bfde99','73a1e01d59f7b56971b2875e84573bae02ed03f3b1394f0716ff425ceaa8225a','f432ddc9-94e9-46d9-aaea-7bc5ff7f136b','2026-12-16 21:12:10','2026-12-23 20:57:10','2026-12-16 15:41:12','2026-12-16 15:41:12','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 15:27:10','2026-12-16 15:41:12'),('01a280a6-a452-7702-94a8-883782df5f66','01a27fe9-a386-7045-8e99-750f02bf370c','b74c91cc339e410c4d20d6c098d6d2a6c4867977f061d4052bd5b07d7f5fe0ab','290293b1e5e318ce04818abc8fba5a1dba7fcdc2268ac48779b8ffd40aef3945','d1938596-5b11-49ab-b84d-ad72e94e3d01','2026-12-16 21:13:54','2026-12-23 20:58:54',NULL,'2026-12-16 15:28:55','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:28:54','2026-12-16 15:28:55'),('01a280a6-a80b-73ba-aa5a-551d8284a95c','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','7036166ec43fbef0147263466b23269910c988bb03dd9ff09a404a5f22e3155c','511d01a3d73baa367c0324859ec7bdf59ba984981ff22b38d9d2bae1e4d74ae3','2fecf664-14f1-4dea-937b-a4f1fcd3c831','2026-12-16 21:13:55','2026-12-23 20:58:55',NULL,'2026-12-16 15:28:57','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:28:55','2026-12-16 15:28:57'),('01a280a8-f13c-7bb6-8685-6a9b7168f909','01a27fe9-a386-7045-8e99-750f02bf370c','8e881a624f1e4996c8810c96930e4c69f60eaf12b36f5695de6f975da640ef97','5b3340b78d04988fe794dc1e327ede4177cb39f99053263b93a77a06f6abef9b','71b800d3-afbb-4861-90b1-0766122e1099','2026-12-16 21:16:25','2026-12-23 21:01:25',NULL,'2026-12-16 15:31:36','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:31:25','2026-12-16 15:31:36'),('01a280a8-f547-7395-8766-36fac760febe','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','98cd89b57867a97d6a00603b76293cbf9cb1ce6012e9f04ad360fa0c1bb512e5','7fdbe6a92a98c3e71181bfa71de4a5ed80c92a9efa40201948aa4e216e74809e','9a86bed3-46e8-4984-b74d-d598ead193c7','2026-12-16 21:16:26','2026-12-23 21:01:26',NULL,'2026-12-16 15:31:37','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:31:26','2026-12-16 15:31:37'),('01a280a9-5be1-7326-b77b-7f3cff1b6073','01a27fe9-a386-7045-8e99-750f02bf370c','c90affe51ae937dbfc77708778681ccaf3f6f8efbc3d307cbfb9bc82cc8fd6f2','df57433dac9b606a49a9d7c14600ab32106eb6668a3ec9a1748bf7ca3a7fe2bc','2000ec07-3559-444a-8d8b-3e9905fea3fb','2026-12-16 21:16:52','2026-12-23 21:01:52',NULL,'2026-12-16 15:31:53','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:31:52','2026-12-16 15:31:53'),('01a280ab-c0c9-787e-9bca-e63af8a88945','01a27fe9-a386-7045-8e99-750f02bf370c','803f2cc58578a79022ed76292308e5b1a73d3525409be32e730bc8f64ee8ad78','cbbbcb5943cd7c4f5e9fe5bb1015c5c6678a120b352cd0cd3fab938f6e907372','0602f234-0878-4dce-bcd9-dbadb4417b6c','2026-12-16 21:19:29','2026-12-23 21:04:29',NULL,'2026-12-16 15:34:31','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:34:29','2026-12-16 15:34:31'),('01a280ab-c619-7bc2-b1a0-d31bc1934672','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','af48798224461da5d8460ca5026ffb4c4e4d7356c59ac6780012fc0cad1bd78a','6df6c9dae4f9f8935ba85fa2d51761ca0cf266a26e1f868ea9989ac57a96a587','8ccdfb70-2fbb-4c24-8630-4d662f7eaee0','2026-12-16 21:19:30','2026-12-23 21:04:30',NULL,'2026-12-16 15:34:32','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:34:30','2026-12-16 15:34:32'),('01a280ac-2d1d-77df-9ad4-c4bf571ed41a','01a27fe9-a386-7045-8e99-750f02bf370c','bf68ddf4bc2ce23342342c7a7cdc1b69610cd27815eb9875347d9720e99debcc','485bac2aca8301f8db06112068f7f8b06f3ed33271191ea4ea863724ba684feb','d8d6fa00-eaa4-4066-a856-a3b745b87369','2026-12-16 21:19:57','2026-12-23 21:04:57','2026-12-16 16:01:56','2026-12-16 15:41:32','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 15:34:57','2026-12-16 16:01:56'),('01a280ac-408a-7810-98a9-3bbe133fea9b','01a27fe9-a386-7045-8e99-750f02bf370c','678b7fd6788cb483a2cfc27e5edac89188706cbca5f2381e89b663c746a2bff6','7e2cd18ec62ebf8323c29f9f0749e51973402ed070bea6ec40f8b693b4a2ac8b','6f6d9412-e535-46e2-bb00-c980ac2ac516','2026-12-16 21:20:02','2026-12-23 21:05:02','2026-12-16 16:01:55','2026-12-16 15:41:36','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 15:35:02','2026-12-16 16:01:55'),('01a280b1-0ee4-71b6-b899-86bb7f0d453f','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','615e8497eba6844dd9c2a1b3d58a217c9536d7e74fdc76f90b964399baa09948','f19aa991e9f569977539efe875706be32432c025a38097f5c38f51136a702d03','0dd913ec-ce8e-4a44-b8b6-7f44b43c2640','2026-12-16 21:25:17','2026-12-23 21:10:17',NULL,'2026-12-16 15:40:24','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 15:40:17','2026-12-16 15:40:24'),('01a280b2-20eb-7dfb-9d31-2b3f50cc7ce9','01a27fe9-a466-7049-a2bf-46afc2d492fb','6b8760e813e4b8e13782bfd860dd62a264ae87e82d02fcba5bc1eb153520818a','b5a2787dc76726f3db57d1ff9ce03938b244cd6b39d851deaf0bc9a765474599','e10a3667-3dc3-451d-bf07-d6921fe6fa2b','2026-12-16 21:26:27','2026-12-23 21:11:27','2026-12-16 16:04:50','2026-12-16 15:41:48','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 15:41:27','2026-12-16 16:04:50'),('01a280c4-df3f-72c0-ab51-cfb2a145982a','01a27fe9-a386-7045-8e99-750f02bf370c','b136693fb21b07f365669e1ada2209653cdeb804963bfccc17081a8676113d4b','9f223382f7a567edde16594f8d08b14782a50351a7b627001f71f47283f31450','6f6d9412-e535-46e2-bb00-c980ac2ac516','2026-12-16 21:46:55','2026-12-23 21:31:55',NULL,'2026-12-16 16:05:46','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 16:01:55','2026-12-16 16:05:46'),('01a280c4-e191-7283-ae1b-e4c06c34cd36','01a27fe9-a386-7045-8e99-750f02bf370c','7083f88a5c1b7e4d41df654bb28226a7a7a67e537696457defc5488371778073','e7f7b9f89625826e0d3e5b1aab990cccd99af9f22d2bae7847480fa059bfff5c','d8d6fa00-eaa4-4066-a856-a3b745b87369','2026-12-16 21:46:56','2026-12-23 21:31:56',NULL,'2026-12-16 16:09:33','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 16:01:56','2026-12-16 16:09:33'),('01a280c4-ef1a-75db-b51f-dc738d28d3a1','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','d139cf83bcd34171375860e07174f90af94caafe664fd844d6d9211625a0d1fb','4e6812ada2a475128b152f46cb696681f8b5df765b9568087a10760d8c919fac','2c9f108a-2e6c-4dec-b39d-16c3172a0917','2026-12-16 21:46:59','2026-12-23 21:31:59',NULL,'2026-12-16 16:02:01','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 16:01:59','2026-12-16 16:02:01'),('01a280c7-8a4e-70a3-adfe-c460a8c30b01','01a27fe9-a466-7049-a2bf-46afc2d492fb','8166350a59fff75ace62e7351c30333b5549257868296e82b85a3688e4074f29','f64644df8f39c32b8193ff33f98bfbcec8926f597d3ed15cef29dc796fbfc304','e10a3667-3dc3-451d-bf07-d6921fe6fa2b','2026-12-16 21:49:50','2026-12-23 21:34:50','2026-12-16 17:36:05','2026-12-16 16:05:04','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 16:04:50','2026-12-16 17:36:05'),('01a280c8-36c6-7272-bc6e-3a94c04f3afc','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','35dd13e9a741f666225aa973acaa2c00e02974918d9ec3205890cdb8a7add67e','41fe5f0c4c52577f06491dd77c252eba6ce98f9a3a6fcb5124aade628dc7ec5f','b4d8a701-f675-413a-a8af-ee3cd9cdbaaf','2026-12-16 21:50:34','2026-12-23 21:35:34',NULL,'2026-12-16 16:05:39','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 16:05:34','2026-12-16 16:05:39'),('01a280c8-8d06-780c-9f56-08d01cc6d472','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','a27ca70a15fc3beabb8933dc2c9603619f63b8325fe334dc0b1da7a259589dfd','4a845558423d56218f0a92b800169268e9d6b12eff85a6f3a200f7222c395784','8bd0def9-bbd2-4967-a6d2-d24d0ec77391','2026-12-16 21:50:56','2026-12-23 21:35:56','2026-12-16 17:37:31','2026-12-16 16:06:30','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 16:05:56','2026-12-16 17:37:31'),('01a280c8-eaba-7cf5-bf38-7a161eac0797','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','52624591a14b7f2d7bd30d46718b7020faaa6cefd691e456da3086be1ac5f0a4','c4998972a875f98464518dbdeebda3c5bf5121a9c59a45890c9d0de4c590ae3a','f3305651-42e6-4e38-9371-68a8ede7b92f','2026-12-16 21:51:20','2026-12-23 21:36:20',NULL,'2026-12-16 16:06:20','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 16:06:20','2026-12-16 16:06:20'),('01a2811b-1446-79ae-a178-7fd7e46f25b4','01a27fe9-a466-7049-a2bf-46afc2d492fb','a35f424e6ae4587b4d19d248860681da79a28cfad22a64699f2cf8739e9a2c0b','4ba43fe97e25326cf429a92648578ab315bb4426a5598bd78d7874a68fcd1b61','e10a3667-3dc3-451d-bf07-d6921fe6fa2b','2026-12-16 23:21:05','2026-12-23 23:06:05','2026-12-16 17:36:08','2026-12-16 17:36:08','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 17:36:05','2026-12-16 17:36:08'),('01a2811b-219a-7333-9abd-e440df4a1f42','01a27fe9-a466-7049-a2bf-46afc2d492fb','2628e6a5808e30812fe9db14f708ea0af0ae000700b88f98b3927f4c5209de4d','f3be815491da7131ab31b28bb2a1aca41f160f30855f1ecc5d607913d84db079','e10a3667-3dc3-451d-bf07-d6921fe6fa2b','2026-12-16 23:21:08','2026-12-23 23:06:08','2026-12-16 17:36:13','2026-12-16 17:36:12','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 17:36:08','2026-12-16 17:36:13'),('01a2811b-32ae-738d-a4a3-75db28d04c6f','01a27fe9-a466-7049-a2bf-46afc2d492fb','5450db6e7c564bc2ba8d567ac1c57201c4c3b1b6789067c416d966e6b3f45482','0718ef7f3250cca14c842e222ebe1f3d3edc77f8fdc5519c37f322a47fb5899c','e10a3667-3dc3-451d-bf07-d6921fe6fa2b','2026-12-16 23:21:13','2026-12-23 23:06:13','2026-12-16 17:37:10','2026-12-16 17:37:10','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 17:36:13','2026-12-16 17:37:10'),('01a2811c-1094-73ce-af3d-eae0daa19caa','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','65c84e4437e57c24298dc5aed36aa433dbb600c25388b1d8d8cd5381444934df','d96d6024a0447282562a4c66bc8207f0b955afef54e20f5f8cfbb814594b445e','57d472c1-84c2-4dcf-8969-92334b04c8ce','2026-12-16 23:22:09','2026-12-23 23:07:09',NULL,'2026-12-16 17:37:11','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 17:37:09','2026-12-16 17:37:11'),('01a2811c-3e9b-792f-96cf-721d2caf39c4','01a27fe9-a531-761c-a1a9-89886e7790ab','13e436b03773edd4b682253ea6b8eea370e080946b2b4cc4a01a9f0d3905579d','be84c04c8426ec1283cc2d3b23b1fc084999692f4e2235c3e8b9fcd529e70fc1','4301215a-7b66-49b4-9a88-8ad24b5e051d','2026-12-16 23:22:21','2026-12-23 23:07:21','2026-12-16 17:44:10','2026-12-16 17:44:10','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 17:37:21','2026-12-16 17:44:10'),('01a2811c-6471-7b37-b3bf-3ac03bbe807e','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','64374a3ac3799eeaa9a2529e752241589b6267ad88b8295c388e2554cb07a6ae','ed044c34ceae643ebd6331b25f9bd109f66c535e616eb23c0fe02d5a74bbf0db','8bd0def9-bbd2-4967-a6d2-d24d0ec77391','2026-12-16 23:22:31','2026-12-23 23:07:31','2026-12-16 17:37:31',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 17:37:31','2026-12-16 17:37:31'),('01a2811c-71d8-7ea3-a4b8-3b335e5bf0c5','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','a99068838bb232511e20a7c8b96f8c2b3cf4ed13970ca09edf82f218db380757','1fd371e64090e63fcdb2513cfff07b8311913b9058cd26bdd03ec6bcb5de4f6e','3ef3492d-a800-4e09-9b70-43ed00448bf7','2026-12-16 23:22:34','2026-12-23 23:07:34',NULL,'2026-12-16 17:37:36','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 17:37:34','2026-12-16 17:37:36'),('01a2811c-934f-77f3-b059-0b2524494e72','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','36036715a5247936aa2f1202ce2fa7db2596891f5b3411c189f2ee9a36d6fda7','751c072b2ac947c4033acfb2defb7efd8c5260c27e814f7e7d816377423f6507','aeb8f845-5c76-4821-8d9f-8c59d6033abf','2026-12-16 23:22:43','2026-12-23 23:07:43','2026-12-16 17:52:48','2026-12-16 17:52:41','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 17:37:43','2026-12-16 17:52:48'),('01a2811c-b0a5-733f-8949-774cf5c8b076','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','11c0cd93d9d6e6833889099731704186507099bc567b2e022d4fc84d84b38018','6aed628aa90e3c0060d788ee2944a6acc62064670c06056fed1fd84f137e5d32','eb0e7bde-eba6-42f9-85d5-320871f5f7c7','2026-12-16 23:22:50','2026-12-23 23:07:50','2026-12-16 17:52:53','2026-12-16 17:52:20','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 17:37:50','2026-12-16 17:52:53'),('01a2811c-b5ee-7245-bf73-081b54fbfb62','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','d329fa4a534059f45d6b7e33339d39a748679c43ec299e6215e2a0180405b003','ae229978eb96fe3d3aa40c6639f78c7916af47bfc79309721a1a2ee3bdbf1887','2458a162-8880-4379-933a-d8737d2cbf87','2026-12-16 23:22:52','2026-12-23 23:07:52',NULL,'2026-12-16 17:37:59','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 17:37:52','2026-12-16 17:37:59'),('01a2811f-a5a5-7ae9-b5a4-bc03d0258c73','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','f9be48b6d2bdcaefd9f31281108628df5226a3b2c24682c7ef96ff5e8d7ad58c','dda63422569fcb1918a5c8b76a28ffa46718d54e266f698fe119bff7994c9ddb','fc669395-760a-49d4-8cef-d0f4c9d05111','2026-12-16 23:26:04','2026-12-23 23:11:04',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 17:41:04','2026-12-16 17:41:04'),('01a28120-0cf1-74a3-8cfb-96157a65f469','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','8e97f2efe8c94fa33b277081a334a4c349f61fdb060cf2b27c23224b8a3f9783','59033a80ca6906bb2d1a384cd35304d12f0402840d0af11ca322b29d839d0b9f','42855111-7c3d-43a5-83bc-739f268d892a','2026-12-16 23:26:31','2026-12-23 23:11:31',NULL,'2026-12-16 17:41:31','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-16 17:41:31','2026-12-16 17:41:31'),('01a28122-bfb6-7eb4-b8a8-db547009f14d','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','3e60b8e5bcc569f7e34bfd17a857ffbfed585712d14ced9b812965a5533d1e5a','58c58c27750d19f7f9b672a3fdcac7c6816c2c9c7a3833e0d2eef5c81869dcb0','c94eba2b-a405-4c70-9018-322a8620da1d','2026-12-16 23:29:27','2026-12-23 23:14:27','2026-12-16 17:44:47','2026-12-16 17:44:47','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 17:44:27','2026-12-16 17:44:47'),('01a28123-4e0a-7326-87bb-59e2ed901f39','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','90599a00952c0e8a894d705ce12d84a475a3697ea575b8e619b3c095b9323d8a','c4829e9d4e058b8dc3850f76b91e5f7dd6bc381900c2748053009cc6d0e0016c','0d3210d8-0218-4c81-9dd3-75f0de9ed290','2026-12-16 23:30:04','2026-12-23 23:15:04','2026-12-16 17:45:12','2026-12-16 17:45:12','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 17:45:04','2026-12-16 17:45:12'),('01a2812a-634b-7126-b2c4-398f644516a2','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','7bca5cacfbcb05073a8555b72d022d6bb793ba1005d7b14c2f8b0f50b87b13d9','6eb753dcc45c32a80c1ae9275130b025b6622e187f3b8495ca409ba14843505e','aeb8f845-5c76-4821-8d9f-8c59d6033abf','2026-12-16 23:37:48','2026-12-23 23:22:48','2026-12-16 17:52:51','2026-12-16 17:52:51','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 17:52:48','2026-12-16 17:52:51'),('01a2812a-704d-732f-9172-680b51dfbfe1','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','689585a3c36e47c30106b79c838d9b2cd58491c881e71b5f59d287daf52cbf35','1b16aad3b33dff88802478934a021eee3cfad403ab09bb6f2177fc02af82d621','aeb8f845-5c76-4821-8d9f-8c59d6033abf','2026-12-16 23:37:51','2026-12-23 23:22:51','2026-12-16 17:52:53','2026-12-16 17:52:52','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 17:52:51','2026-12-16 17:52:53'),('01a2812a-755d-707e-829c-037e58528047','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','f4503af087952fd111450996d3acc00fe7364a5f5e8c79b1cc4278cbc1b76ae2','f7e92e7ef3fae0acc9f46f2b54ed1e321d311812d0801220739e5b5e6c2cd8d0','aeb8f845-5c76-4821-8d9f-8c59d6033abf','2026-12-16 23:37:53','2026-12-23 23:22:53','2026-12-16 18:08:05','2026-12-16 18:06:21','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 17:52:53','2026-12-16 18:08:05'),('01a2812a-76bb-713f-9298-57eca626b957','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','521ed5a9f65066a02c746bfa609fb2b48e4d9f7cd6b0841eb86c438daa94106e','4db63405d65ab28fc551cf00260bf0b9395edb24725090783d48c01b54226488','eb0e7bde-eba6-42f9-85d5-320871f5f7c7','2026-12-16 23:37:53','2026-12-23 23:22:53','2026-12-16 18:08:22','2026-12-16 18:07:51','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 17:52:53','2026-12-16 18:08:22'),('01a28138-61ba-7414-b30c-fed255d81d84','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','63a781807310bb3de62f497343ae0f99d2115f5577f3a9dd8e319bb92b679934','6859c91475904261a9fb3f67e7b2bf716193f8e663f2ad5985379b35c1d96969','aeb8f845-5c76-4821-8d9f-8c59d6033abf','2026-12-16 23:53:05','2026-12-23 23:38:05','2026-12-16 18:08:09','2026-12-16 18:08:09','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 18:08:05','2026-12-16 18:08:09'),('01a28138-720c-7efd-98df-0221f5de7bf2','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','ce4054675aaa986664894d8a15520f11fc543951668b32b96f22f798ff898e51','e3b78bb04e7142ccfefe6c8ec19ffe4b66012b84034237f4ea08306893a0d2e6','aeb8f845-5c76-4821-8d9f-8c59d6033abf','2026-12-16 23:53:09','2026-12-23 23:38:09','2026-12-16 18:08:14','2026-12-16 18:08:14','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 18:08:09','2026-12-16 18:08:14'),('01a28138-84b1-7d12-ac2a-fbcb7dae5fba','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','33186d0b92da426536a8094edef7ab281136a5a8988472820383915184445ef9','b9fd2a3bfef9919d5f02a4b076ae4d246e34ec9d027c66bfe5cefb7850ce7c03','aeb8f845-5c76-4821-8d9f-8c59d6033abf','2026-12-16 23:53:14','2026-12-23 23:38:14','2026-12-16 18:26:07','2026-12-16 18:19:43','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 18:08:14','2026-12-16 18:26:07'),('01a28138-a3cf-7533-9c30-4a18ef49b648','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','a1e3a16597acd67baa1b9d722ecf2f4ef585f83e876a382de17d3954405c8d17','b85cb01bc44a32dbdd551ee45d59cb3c3940cd0156177238710eda229ffd2b87','eb0e7bde-eba6-42f9-85d5-320871f5f7c7','2026-12-16 23:53:22','2026-12-23 23:38:22','2026-12-16 18:23:28','2026-12-16 18:23:20','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 18:08:22','2026-12-16 18:23:28'),('01a2813d-7148-7a04-a9b3-d8cc6d8a179e','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','e5b33cd1a96c11edfe579d239d18d988ff6e8e720a979bb9537fa253c9b64f67','740f238e20ec44efed7751c4667ccec3a0415e22b001b4fb11e3b92a914bb337','25d8fc37-6495-4a30-8bfa-ed4587954177','2026-12-16 23:58:37','2026-12-23 23:43:37','2026-12-16 18:34:06','2026-12-16 18:26:08','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 18:13:37','2026-12-16 18:34:06'),('01a28146-7520-713f-aabd-e71455ac7559','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','44a657563ae717def145b3a1fd82193f88196e99baa99ae3b1295272b2f70f1e','d864058aa9d99f136e83bb8edd4f183aad101aa1a427b3efa1f22566647f0ac9','eb0e7bde-eba6-42f9-85d5-320871f5f7c7','2026-12-17 00:08:28','2026-12-23 23:53:28','2026-12-16 18:23:51','2026-12-16 18:23:28','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 18:23:28','2026-12-16 18:23:51'),('01a28148-e4aa-7e51-a1e1-4b08496c7551','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','481d7211d5a8bc4c0b2d973c7e3c999d8d02703899a3b30e5c98d828bbe2c71b','f50ec0001c38be7abd0c4a7c98d32dc348da33b76a0500881683c73876e61895','aeb8f845-5c76-4821-8d9f-8c59d6033abf','2026-12-17 00:11:07','2026-12-23 23:56:07','2026-12-16 18:32:17','2026-12-16 18:32:12','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 18:26:07','2026-12-16 18:32:17'),('01a2814c-978f-7ab0-8b00-8bfdf0dbef4c','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','981b2c03569300a496d03cf262a4ac0ece037dcd3049fbce36f7404d2ad6ec1a','c4326fe5b8383ca4bc5165e048b251c1aedf6fcf5fea96e482e0e7f6ccc4d8d2','961f2fb1-e1b9-49f5-8070-5999129836f6','2026-12-17 00:15:10','2026-12-24 00:00:10',NULL,'2026-12-16 18:35:12','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 18:30:10','2026-12-16 18:35:12'),('01a2814e-ba99-7624-a609-73fdd98f6876','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','01f9cfdc8504bef193bf851e7e84d0111132df4c7e412055e2e9e0a447990be5','2c3473cf533635d3012bdf83296ea209aa927d6aff421f14bb386bcf54beba74','e66ac7b1-e97d-489f-8d63-2dc24ce8c999','2026-12-17 00:17:30','2026-12-24 00:02:30',NULL,'2026-12-16 18:32:36','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 18:32:30','2026-12-16 18:32:36'),('01a28150-32ad-747a-ae59-a057586d60f8','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','17e70214507f51b1e11950fed98548a0eaf6ccef22f25a3ffce1b94f351b2381','162329a74102c63b3bdcdbc074f5d56f25698400efe4841eb0431afa19b973fc','25d8fc37-6495-4a30-8bfa-ed4587954177','2026-12-17 00:19:06','2026-12-24 00:04:06','2026-12-16 19:06:00','2026-12-16 18:44:58','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 18:34:06','2026-12-16 19:06:00'),('01a28150-68e3-734b-b174-cf25fe6fb0c6','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','1101285c119c7facffce34584f90956e63768e671b14099862dd8dd4e93e4893','2e0083c954271ae3070b75f3ba1fc13dfd97045b905808626c9ced08995d367d','58a22ec3-1fbd-451f-bd8e-84c9f66f8bfb','2026-12-17 00:19:20','2026-12-24 00:04:20','2026-12-16 19:06:34','2026-12-16 18:44:59','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 18:34:20','2026-12-16 19:06:34'),('01a28154-06d0-7bbe-97c1-80c6cca3c101','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','5e5d2a8e4fae097778f110a3cfeb6150c981bb29a52527b2f99a12c986c887af','783447c16934382e157102a4fc96757325ff6ab386847cd21494b64c4832944b','4c76b22f-761b-4756-928c-512c10289eaf','2026-12-17 00:23:17','2026-12-24 00:08:17','2026-12-16 18:53:31','2026-12-16 18:53:05','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 18:38:17','2026-12-16 18:53:31'),('01a28161-faa9-7bbe-8323-523bde08d74e','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2fe04caa1ae6bb1eb72c0ebdd77391996d8cb737520088fda6af90d9826c7bb3','5c406074f6eb1d1dd2b51119318633862602fbd85436a88b88a970f8aa545bf9','4c76b22f-761b-4756-928c-512c10289eaf','2026-12-17 00:38:31','2026-12-24 00:23:31','2026-12-16 18:53:35','2026-12-16 18:53:32','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.41.1','2026-12-16 18:53:31','2026-12-16 18:53:35'),('01a2816d-6968-7160-9f0c-ec2cf30b14df','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','9726ca35f39e1965de66374ecb2d2f07a8fe621641b97e3cbafabc89a2441ce0','590aa7858237825e9f450f22d8a39eadec6cc840e66358d3632ca5902838798e','25d8fc37-6495-4a30-8bfa-ed4587954177','2026-12-17 00:51:00','2026-12-24 00:36:00','2026-12-16 19:22:55','2026-12-16 19:15:13','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 19:06:01','2026-12-16 19:22:55'),('01a2816d-edfb-7872-b6f5-61fbd231ddd6','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2aeda178ba349a73ed548d3c7a43d4e79c3cceeb99c21ab672a66c624f42622e','4969061b0c76fd2982ade5accda93ad0293917ed8f45c6190f0d27ac00fa6c42','58a22ec3-1fbd-451f-bd8e-84c9f66f8bfb','2026-12-17 00:51:34','2026-12-24 00:36:34',NULL,'2026-12-16 19:15:41','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 19:06:34','2026-12-16 19:15:41'),('01a28174-6f33-7995-9cf6-06d54bd0ecad','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','b21b69836ffd193fb6fd28940324b2cbab9abac911784cffd134b087d2de5155','a6a1c2081c82682435a66eaae3003a375c2a589ef1f0317b49036e8c6b1b83b7','5ecab344-8e53-4a00-8fd4-351051b5d14c','2026-12-17 00:58:41','2026-12-24 00:43:41','2026-12-16 19:13:42','2026-12-16 19:13:42','127.0.0.1','Symfony','2026-12-16 19:13:41','2026-12-16 19:13:42'),('01a28175-cf5f-7eb0-8c6b-8ad026291241','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','4c06c21d202f59597e040cd9e20a5ce72a2a53066a6868302d312b2d3cc60bb4','f1a6562a87e8ebc5991f5d485deb867e059253120ea89f3727e7fa8737b79e8d','fdacd553-6a05-40eb-9efe-86ee59094ebb','2026-12-17 01:00:11','2026-12-24 00:45:11','2026-12-16 19:15:13','2026-12-16 19:15:13','127.0.0.1','Symfony','2026-12-16 19:15:11','2026-12-16 19:15:13'),('01a2817c-e3d6-76fd-9e90-0f5203cd469b','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','f23b7596f8e7a004d4235ff8f070b5fa8c954fc6bcce4392a7a92a9ff6227e25','663edf2014d6f564e55d53b367b113ad2156e6e61eb0318b99a76b953343e8bb','25d8fc37-6495-4a30-8bfa-ed4587954177','2026-12-17 01:07:55','2026-12-24 00:52:55','2026-12-17 13:44:54','2026-12-16 19:34:41','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-16 19:22:55','2026-12-17 13:44:54'),('01a2856d-0429-7676-918f-7cf564ab904a','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','827f5b5f57aa992621fb48f230f89233808aaf436642fc6dc50e44bc9b7decd6','ab642e7b4fdde1cf691c41c4973fd4145d96fdb90b1369cab61c37dbe2cb3252','cd62d5cd-3468-41c3-ab8f-27e3d23c29b1','2026-12-17 19:29:03','2026-12-24 19:14:03',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-17 13:44:03','2026-12-17 13:44:03'),('01a2856d-ca55-7916-a85c-bb84e7ae58ca','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','7d507212be144103a2ac7d09673ea47decb4f5f34887b4535a2d29517df9ccda','2c590c803ecd276ba5d66cf257b5269fc09caa23b943a7a86cde8b17bc2b48e9','25d8fc37-6495-4a30-8bfa-ed4587954177','2026-12-17 19:29:54','2026-12-24 19:14:54','2026-12-17 14:01:48','2026-12-17 13:57:28','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-17 13:44:54','2026-12-17 14:01:48'),('01a2857a-9e38-7326-8063-c6df4a89070d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','c79a55dcc6b0bcbedb49d2051e402367a394043aee9ba078b0caa44ddeaaca3a','2cb682a2bf7ab86a1ebe24bef009eb65736c72fdcdd29e45a1d787c98f126d2d','e250e7b8-b4c6-450a-a753-8c1a54fe684e','2026-12-17 19:43:55','2026-12-24 19:28:55',NULL,NULL,'127.0.0.1','node','2026-12-17 13:58:55','2026-12-17 13:58:55'),('01a2857a-bba1-7f2f-993a-593ed8e69817','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','55cd839fe823a77145a889baa9e526a58cdad03f83e9eca0ee6aa8e7225719d1','0db058eaa383995a1aace6f7f94555b78cb863376d7442533b5aaf261b253dfe','44dd338c-0413-466f-be9d-9197df6e12ba','2026-12-17 19:44:02','2026-12-24 19:29:02',NULL,'2026-12-17 13:59:03','127.0.0.1','node','2026-12-17 13:59:02','2026-12-17 13:59:03'),('01a2857d-40f6-7a66-8bf2-3a62a75418e6','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','49961d1b40bfe33ca05cf34b1bef48a484b5e294c1f65122dc483ad067562190','90824bb9377293885d3ea8d6cba4f1913027a92286525e5880ae4db45b6d12d5','25d8fc37-6495-4a30-8bfa-ed4587954177','2026-12-17 19:46:48','2026-12-24 19:31:48','2026-12-17 14:21:13','2026-12-17 14:13:59','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-17 14:01:48','2026-12-17 14:21:13'),('01a28585-a4b1-7a28-94db-d8dd1f8488e9','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','ba55d115d7f333ab54e7e488b98e1254f6cacbeea1f38ee1afbbe8323fab230f','1778ac442563f0d6c4205deb4c143919ae053a3a1c69f3033a8d3b63e4365eb5','1db452e6-509a-4430-b631-5ab19383dec9','2026-12-17 19:55:57','2026-12-24 19:40:57',NULL,'2026-12-17 14:10:59','127.0.0.1','node','2026-12-17 14:10:57','2026-12-17 14:10:59'),('01a2858f-08ef-7493-8a05-b32866472a2b','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','c383bdff503b69e08389a8c1c3504958b33abd518d2b63b2bf246f0c5bddf84b','2980b0b55e4917b1e58285be593bd9796ec314103682b3482bc42287bc386f79','25d8fc37-6495-4a30-8bfa-ed4587954177','2026-12-17 20:06:13','2026-12-24 19:51:13','2026-12-17 14:44:20','2026-12-17 14:34:21','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-17 14:21:13','2026-12-17 14:44:20'),('01a285a4-3442-7056-adc7-4a94ad06ca03','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','77ead0d47582b7c6d0e7afc4aa40e9dc8691fd853adc6c0fc320e08ebb4900f5','128b25e67e24e97fa9df17f00c219f78f9e615f4530fcc65feb513117cbe3d99','25d8fc37-6495-4a30-8bfa-ed4587954177','2026-12-17 20:29:20','2026-12-24 20:14:20',NULL,NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-17 14:44:20','2026-12-17 14:44:20'),('01a285a4-776f-71df-ad3e-66852ae72d78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','c1db92b49e73ca05818b846a61291bccb89a6b5bd9228a0ed54cb22f26142d99','b5c4f1a0707fa7e62e0df220a495e1b3cdcc76cb9c478a9c39706407b369c8b7','f7a55fe4-200a-4370-98b4-228aff218454','2026-12-17 20:29:37','2026-12-24 20:14:37','2026-12-17 15:00:30','2026-12-17 14:58:21','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-17 14:44:37','2026-12-17 15:00:30'),('01a285b3-01b8-7045-923d-5b07df72a0a8','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','9dfd12279da02ff7bd4d7f163e8039617a00f29f0977071616da7f810187f606','4d45514d8cdad71928589da5bf692455d08f2a1deef2e2eec325e8290871b919','f7a55fe4-200a-4370-98b4-228aff218454','2026-12-17 20:45:30','2026-12-24 20:30:30','2026-12-19 18:28:09','2026-12-17 15:06:08','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-17 15:00:30','2026-12-19 18:28:09'),('01a290bd-554c-79fb-8c53-b725ffa2b388','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','3d90d822b1bc4b52b8c41cf67bce2fc54e892264a06084b925861e8f45044645','1bad47792b3c22c17ac5f80ec994447ad914a14ec66de71d8c99687db5cf40f1','cf1bc558-36c9-4b21-aca9-c75630c14da7','2026-12-20 00:12:36','2026-12-26 23:57:36',NULL,NULL,'127.0.0.1','node','2026-12-19 18:27:36','2026-12-19 18:27:36'),('01a290bd-d4c7-7683-812b-1b5600ee7d8c','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','de4795764b8d8eb56318a69f52020718b2b658ae922d82994b3f94deb5d15c51','d0603efc73f9809961c0bde742cb438b4a9cf922683467a994d951a313ad3e78','f7a55fe4-200a-4370-98b4-228aff218454','2026-12-20 00:13:09','2026-12-26 23:58:09','2026-12-19 18:43:51','2026-12-19 18:39:59','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-19 18:28:09','2026-12-19 18:43:51'),('01a290c3-2dbc-7181-ad60-ba29071f7e49','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','338598a75d0274057371776bd5941d9eb7951654f0bd80733465e3394c6d0fd2','b7a4c349ab8144b0b6a7ededefd85b7342221db88e26daa4729672fe6b1f712b','bb2ba67a-340f-4898-938a-9ed3fc3168c6','2026-12-20 00:19:00','2026-12-27 00:04:00',NULL,'2026-12-19 18:34:00','127.0.0.1','node','2026-12-19 18:34:00','2026-12-19 18:34:00'),('01a290cc-324a-71b6-8010-a38d93bbaf5e','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','f63ea21a872010e5b789e87a4b7b9deeee1d414d8aa26b3fcf215ec7cbec2ae2','73bbd5e85d5357a1bdb4d784617385c5685eaf89b9b0e69463f2eb72eb852171','f7a55fe4-200a-4370-98b4-228aff218454','2026-12-20 00:28:51','2026-12-27 00:13:51','2026-12-19 19:01:50','2026-12-19 18:55:10','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-19 18:43:51','2026-12-19 19:01:50'),('01a290d3-4f21-74e9-8438-77df2a68ea49','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','98ad3887747e7670809529e05ae254f387e65e5072cd9aa14b02b3abf85d9f06','b97c9946e408625d3cb2a122f830efa5d4f80a7fdbf3a1ee75dfd79919d95375','420e1713-dc4f-45b5-a506-85413494f827','2026-12-20 00:36:37','2026-12-27 00:21:37',NULL,'2026-12-19 18:51:38','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-19 18:51:37','2026-12-19 18:51:38'),('01a290dc-aa75-74a3-a1de-f793f6941554','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','d5971a00485df4741ed062311b36018abe61f89cab8e52aa8e226fe46c1c0389','10dbed3ab59fb123c480a8c2a0bb6bf39e218e8e38f1e5dddab6734ea54c722a','f7a55fe4-200a-4370-98b4-228aff218454','2026-12-20 00:46:50','2026-12-27 00:31:50','2026-12-21 15:32:04','2026-12-19 19:01:53','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-19 19:01:50','2026-12-21 15:32:04'),('01a29a69-5553-7045-bd86-573728486533','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','096d87605c5becddf40ee675803a36b2e677c5338d72d91b31c8b88e7859ebd5','db963850dd77d74cc54d31f1de7cf89eaa4dc9ce64241111afc90bce51cdcbcc','f7a55fe4-200a-4370-98b4-228aff218454','2026-12-21 21:17:04','2026-12-28 21:02:04','2026-12-21 15:52:36','2026-12-21 15:43:24','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-21 15:32:04','2026-12-21 15:52:36'),('01a29a75-1e2f-752b-9f00-5bdd100796e2','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','90798da03017c55be67f9580fba5565ffba45beb95beccbfe758cf85c1d3b32b','71fd337e3d3c6790f2f34027191d403039d62e46272ea94b8295d6984914daaa','a7c27a83-c8cd-4ab6-9819-14da58c08f7f','2026-12-21 21:29:56','2026-12-28 21:14:56',NULL,'2026-12-21 15:44:57','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 15:44:56','2026-12-21 15:44:57'),('01a29a7c-21ad-7c8f-bdd4-23962d273aef','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','6efd5d395f3f96f9f30830275d4d00c5ead2bcf349ebeb8ede81080ee16718b3','166f89a27cd4ea9e783762fd60ca2fe6d733ca893a25b074fc06498b847695db','f7a55fe4-200a-4370-98b4-228aff218454','2026-12-21 21:37:36','2026-12-28 21:22:36','2026-12-21 16:09:27','2026-12-21 16:07:27','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-21 15:52:36','2026-12-21 16:09:27'),('01a29a85-9f7e-790a-a509-09e73c777157','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','c191461b482d6b959e2545d0d36e7cc19cb0ae6ac3fc3c309033f77aaf94fc45','4885b7fef4b7974260de259fa7cbd0368bfac74fef7feae0f3abca398bd5dbbd','14e95cb1-a836-4d96-8288-429b39b74421','2026-12-21 21:47:58','2026-12-28 21:32:58',NULL,'2026-12-21 16:02:58','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:02:58','2026-12-21 16:02:58'),('01a29a87-ed63-77ce-98ad-8b2e085fcd4a','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','af30d45f79e431ef8971070a611b4296547a9ae5fab3af011be3dc508148554c','eb4c191b500e95749ca9b89e11895f43b33dda565133975739ad14820530010b','04c290e8-f687-4111-b982-c22f505a4db0','2026-12-21 21:50:29','2026-12-28 21:35:29','2026-12-21 16:05:30','2026-12-21 16:05:30','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:05:29','2026-12-21 16:05:30'),('01a29a87-f674-7e5e-b42c-d6d7c61e2702','01a27fe9-a386-7045-8e99-750f02bf370c','a012214e95a3b5ab504cdc109b44a55937569193837c5c35de363358661433d5','8e1b371f1c7c48d31fd08e680af3bfeb4df9de84e879cfa0c27f36a67905413e','13a1bf3d-b087-4010-93a5-0472ad252180','2026-12-21 21:50:31','2026-12-28 21:35:31','2026-12-21 16:05:33','2026-12-21 16:05:33','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:05:31','2026-12-21 16:05:33'),('01a29a89-4bf7-7093-a52b-3971143c9b27','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','ac439ba048c61914436efaf565866ca49ddbdbef9ee53899e0abdd0827002e76','c609d2046a1e29924dd556216ba5cec427504be6384314e7510c9fedf9d59a66','42b1ce39-7a45-4564-a201-8cf67ca08cd3','2026-12-21 21:51:58','2026-12-28 21:36:58','2026-12-21 16:07:04','2026-12-21 16:07:04','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:06:58','2026-12-21 16:07:04'),('01a29a89-b4e4-7dfb-bb77-7300c5e1ffb9','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','28d1448be7378dcd6c1551764353a665cced583e8944c2e25fa0efdca280283f','ba3a56afe41eb829925d847f3c9c4f20cc59bfb86eafc05b77e970d476007da7','9b7e1578-19b5-4e52-8627-73acff3af333','2026-12-21 21:52:25','2026-12-28 21:37:25','2026-12-21 16:07:38','2026-12-21 16:07:38','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:07:25','2026-12-21 16:07:38'),('01a29a8a-2269-714b-8178-9252e6d3805d','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','aa122acc415ed3ae68b67a02c30d3b305df2887ca7a56e430170854c37de9f3d','807cba5f0fe38c7c1fd62bcaea3745a3a74bf39b4e428626c8b3d7c8c90c0eca','2a290b3a-fd8b-428c-9845-2a122982a103','2026-12-21 21:52:53','2026-12-28 21:37:53','2026-12-21 16:07:56','2026-12-21 16:07:56','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:07:53','2026-12-21 16:07:56'),('01a29a8a-3090-7774-a61b-2afebdf15ef0','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','7020e4905dbc1d55f43e66c0a17790ff77369390a02cd24d64bf3e33a923ea16','2d1d04af5af63b0f1ef5cb91e8b4454889a870f47ceb27891549e9122799d192','83005b75-deec-4d0a-8d03-b7fec4cf2bfb','2026-12-21 21:52:57','2026-12-28 21:37:57','2026-12-21 16:08:00','2026-12-21 16:08:00','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:07:57','2026-12-21 16:08:00'),('01a29a8a-7517-78c0-aa01-094059e2c5b6','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','e92e00f779d2a96271a6306f31f10e982517bb77544483ecdd41c0545ff09801','c1c4427245906ea3a9877254ef2136ada9d3725306ecb6c41a10502957aefdbb','06bda949-28ef-48d2-80a1-e4b1b2a66f8e','2026-12-21 21:53:14','2026-12-28 21:38:14','2026-12-21 16:10:18','2026-12-21 16:10:18','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.42.0','2026-12-21 16:08:14','2026-12-21 16:10:18'),('01a29a8a-9b73-7db2-8756-8ac6890dbb00','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','cd76997e0b8ca123c526ba7d3776342a952e28662279891a49ef651f0470c8b5','e0521970fe47ca917fa2fdf24b292e1cb310da51fb1940bc519b93228b775f0e','d5c03359-e18c-4c58-8cef-a7684e431e22','2026-12-21 21:53:24','2026-12-28 21:38:24','2026-12-21 16:08:28','2026-12-21 16:08:28','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:08:24','2026-12-21 16:08:28'),('01a29a8b-44b2-7245-bd9f-8c97afd6024f','01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','9984705ca8a859daadba79c28844cedb615d4df38009a7c115406d33a021d0bf','048d44b6b1db2d3bcd24329ea9b143fb62a74e27b84e495dc22a52a4dfb25e6b','4cbaa99f-b59e-4917-8e06-203f8d4f0a75','2026-12-21 21:54:08','2026-12-28 21:39:08','2026-12-21 16:09:09','2026-12-21 16:09:09','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:09:08','2026-12-21 16:09:09'),('01a29a8b-4c1d-7568-bb07-531d6e0755e0','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','9f3c4dd995e13bfbc3f0afb30675004b370396fffdd24e2689071d07af6f9b6f','c073eefe6563f020edb7bdb00a52b2f2a728866c9fe162f9dc8cd138c5046634','fe3c9d8e-f395-4011-860b-442f54eefcbd','2026-12-21 21:54:09','2026-12-28 21:39:09','2026-12-21 16:09:11','2026-12-21 16:09:11','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:09:09','2026-12-21 16:09:11'),('01a29a8b-5247-72b4-ac23-4e9b8480fa7c','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','296e361b84fbf4958bc517cbfb98c08919d585d209d660cdd3f45dcb0ca786b1','4606c305240a7def5bada9e25dda1175f848e40a13c5f253e9619ae975978758','f29d8494-e62d-49ce-aea1-367b7ce633a7','2026-12-21 21:54:11','2026-12-28 21:39:11','2026-12-21 16:09:12','2026-12-21 16:09:12','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:09:11','2026-12-21 16:09:12'),('01a29a8b-57e3-74d9-8a87-9cf08a9c5c46','01a27fe9-a386-7045-8e99-750f02bf370c','742c1a596014321bff7d4c4f26506bb2a50ca6107666f3f9bfa509f27854200d','51810b6e3aecb8807cc999f42e98419881192ab0749caf5e74913b7144119f9e','23daf2bd-c063-477c-bb6a-00912006b04a','2026-12-21 21:54:12','2026-12-28 21:39:12','2026-12-21 16:09:14','2026-12-21 16:09:14','127.0.0.1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.10068','2026-12-21 16:09:12','2026-12-21 16:09:14'),('01a29a8b-9240-7087-80ac-4244806ee5ef','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','45e0d858c2beaffe8184f6e67818211099791be27745b4316321a3698bfa7b40','af373cbe260e062963b2ec4ba3d20c1f7623cba1619c6cb24f2c6e7fb9e6ddaa','f7a55fe4-200a-4370-98b4-228aff218454','2026-12-21 21:54:27','2026-12-28 21:39:27',NULL,'2026-12-21 16:13:09','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','2026-12-21 16:09:27','2026-12-21 16:13:09'),('01a29a8d-2215-7137-b2f5-0d194b122059','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','f758f7551914021e57da8ddbba2a61681e2fc6be84badb1f50e9191612579c26','3fe7dbaec2f5fdba32ef343a7bf1a338c7519aeafbb1821823a678074540cecf','8bef956e-585d-423f-9bb1-d05d758bb5c0','2026-12-21 21:56:10','2026-12-28 21:41:10','2026-12-21 16:12:00','2026-12-21 16:12:00','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.42.0','2026-12-21 16:11:10','2026-12-21 16:12:00');
/*!40000 ALTER TABLE `auth_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bank_accounts`
--

DROP TABLE IF EXISTS `bank_accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `bank_accounts` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `account_id` char(36) DEFAULT NULL,
  `bank_name` varchar(120) NOT NULL,
  `account_name` varchar(120) NOT NULL,
  `account_number` text NOT NULL,
  `account_number_last4` varchar(4) NOT NULL,
  `ifsc` varchar(20) NOT NULL,
  `branch` varchar(120) DEFAULT NULL,
  `opening_balance` decimal(14,2) NOT NULL DEFAULT 0.00,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bank_accounts_company_id_index` (`company_id`),
  KEY `bank_accounts_account_id_index` (`account_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bank_accounts`
--

LOCK TABLES `bank_accounts` WRITE;
/*!40000 ALTER TABLE `bank_accounts` DISABLE KEYS */;
INSERT INTO `bank_accounts` VALUES ('01a27fe9-abcb-7add-9f13-12fece18f033','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9ef2-7a87-a5c5-6dba961850b5','HDFC Bank Ltd','JUST Tours Current A/C','eyJpdiI6Ikhiam9obHFaMFIvTEtVV2ZJM2pkdEE9PSIsInZhbHVlIjoibzd5UG1WSmJBZjlYOGZhdWZia2ZVQT09IiwibWFjIjoiM2YzYTY5NjQ5Yzc1NDQwNTMzMTc5MzhhYzhmNzg2NjM4MGJhMmMxYjQ3YTBhNTYzOWVhZDcwMTI5OGNhZDA0MyIsInRhZyI6IiJ9','3344','HDFC0001024','Connaught Place, New Delhi',250000.00,'active','2026-12-16 12:02:30','2026-12-16 12:02:30');
/*!40000 ALTER TABLE `bank_accounts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bank_matches`
--

DROP TABLE IF EXISTS `bank_matches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `bank_matches` (
  `id` char(36) NOT NULL,
  `bank_transaction_id` char(36) NOT NULL,
  `journal_line_id` char(36) NOT NULL,
  `matched_amount` decimal(14,2) NOT NULL,
  `matched_by` char(36) NOT NULL,
  `matched_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bank_matches_bank_transaction_id_index` (`bank_transaction_id`),
  KEY `bank_matches_journal_line_id_index` (`journal_line_id`),
  CONSTRAINT `bank_matches_bank_transaction_id_foreign` FOREIGN KEY (`bank_transaction_id`) REFERENCES `bank_transactions` (`id`),
  CONSTRAINT `bank_matches_journal_line_id_foreign` FOREIGN KEY (`journal_line_id`) REFERENCES `journal_lines` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bank_matches`
--

LOCK TABLES `bank_matches` WRITE;
/*!40000 ALTER TABLE `bank_matches` DISABLE KEYS */;
/*!40000 ALTER TABLE `bank_matches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bank_transactions`
--

DROP TABLE IF EXISTS `bank_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `bank_transactions` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `bank_account_id` char(36) NOT NULL,
  `txn_date` date NOT NULL,
  `narration` varchar(255) NOT NULL,
  `amount` decimal(14,2) NOT NULL,
  `direction` varchar(10) NOT NULL,
  `bank_ref` varchar(100) DEFAULT NULL,
  `match_status` varchar(25) NOT NULL DEFAULT 'unmatched',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bank_transactions_company_id_index` (`company_id`),
  KEY `bank_transactions_bank_account_id_index` (`bank_account_id`),
  KEY `bank_transactions_txn_date_index` (`txn_date`),
  CONSTRAINT `bank_transactions_bank_account_id_foreign` FOREIGN KEY (`bank_account_id`) REFERENCES `bank_accounts` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bank_transactions`
--

LOCK TABLES `bank_transactions` WRITE;
/*!40000 ALTER TABLE `bank_transactions` DISABLE KEYS */;
/*!40000 ALTER TABLE `bank_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_amendments`
--

DROP TABLE IF EXISTS `booking_amendments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `booking_amendments` (
  `id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `amendment_no` smallint(5) unsigned NOT NULL,
  `reason` text NOT NULL,
  `old_values` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`old_values`)),
  `new_values` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`new_values`)),
  `amount_delta` decimal(14,2) NOT NULL DEFAULT 0.00,
  `approval_status` varchar(20) NOT NULL DEFAULT 'pending',
  `requested_by` char(36) NOT NULL,
  `approved_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_amendments_booking_id_amendment_no_unique` (`booking_id`,`amendment_no`),
  KEY `booking_amendments_requested_by_foreign` (`requested_by`),
  KEY `booking_amendments_approved_by_foreign` (`approved_by`),
  CONSTRAINT `booking_amendments_approved_by_foreign` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `booking_amendments_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `booking_amendments_requested_by_foreign` FOREIGN KEY (`requested_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_amendments`
--

LOCK TABLES `booking_amendments` WRITE;
/*!40000 ALTER TABLE `booking_amendments` DISABLE KEYS */;
INSERT INTO `booking_amendments` VALUES ('01a28019-9357-7dca-b6bc-30d7727fdd1f','01a2800e-b102-71c2-b8d7-4a7af83c1ab4',1,'QA Amendment: Add extra breakfast','{\"travel_start\":\"2026-12-28\",\"travel_end\":\"2026-12-30\",\"total\":\"5000.00\",\"special_instructions\":null}','{\"special_instructions\":null}',500.00,'approved','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:54:49','2026-12-16 12:54:59'),('01a2801d-c6fc-788f-8a43-4e399b5b2d0d','01a27fe9-a628-78e5-a578-7f95a8d9800e',1,'QA Upgrade Test','{\"travel_start\":\"2026-12-28\",\"travel_end\":\"2027-01-02\",\"total\":\"126000.00\",\"special_instructions\":null}','{\"special_instructions\":\"Temporary QA amendment to reject\"}',1000.00,'rejected','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:59:24','2026-12-16 12:59:26');
/*!40000 ALTER TABLE `booking_amendments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_cancellations`
--

DROP TABLE IF EXISTS `booking_cancellations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `booking_cancellations` (
  `id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `reason` text NOT NULL,
  `cancelled_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `charges` decimal(14,2) NOT NULL DEFAULT 0.00,
  `refund_due` decimal(14,2) NOT NULL DEFAULT 0.00,
  `status` varchar(20) NOT NULL DEFAULT 'processed',
  `cancelled_by` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_cancellations_booking_id_unique` (`booking_id`),
  KEY `booking_cancellations_cancelled_by_foreign` (`cancelled_by`),
  CONSTRAINT `booking_cancellations_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`),
  CONSTRAINT `booking_cancellations_cancelled_by_foreign` FOREIGN KEY (`cancelled_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_cancellations`
--

LOCK TABLES `booking_cancellations` WRITE;
/*!40000 ALTER TABLE `booking_cancellations` DISABLE KEYS */;
INSERT INTO `booking_cancellations` VALUES ('01a28019-edf0-774b-9b20-fb751bc46293','01a2800e-b102-71c2-b8d7-4a7af83c1ab4','QA test cancellation','2026-12-16 12:55:12',0.00,0.00,'processed','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:55:12','2026-12-16 12:55:12');
/*!40000 ALTER TABLE `booking_cancellations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_expenses`
--

DROP TABLE IF EXISTS `booking_expenses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `booking_expenses` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `booking_id` char(36) DEFAULT NULL,
  `overhead_account` varchar(80) DEFAULT NULL,
  `vendor_id` char(36) DEFAULT NULL,
  `expense_type` varchar(80) NOT NULL,
  `amount` decimal(14,2) NOT NULL,
  `tax_code_id` char(36) DEFAULT NULL,
  `attachment_id` char(36) DEFAULT NULL,
  `itc_review_status` varchar(20) NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `booking_expenses_company_id_foreign` (`company_id`),
  KEY `booking_expenses_booking_id_foreign` (`booking_id`),
  KEY `booking_expenses_vendor_id_foreign` (`vendor_id`),
  KEY `booking_expenses_attachment_id_foreign` (`attachment_id`),
  CONSTRAINT `booking_expenses_attachment_id_foreign` FOREIGN KEY (`attachment_id`) REFERENCES `files` (`id`) ON DELETE SET NULL,
  CONSTRAINT `booking_expenses_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`),
  CONSTRAINT `booking_expenses_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `booking_expenses_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_expenses`
--

LOCK TABLES `booking_expenses` WRITE;
/*!40000 ALTER TABLE `booking_expenses` DISABLE KEYS */;
INSERT INTO `booking_expenses` VALUES ('01a27fe9-abc3-706a-b932-a6998a55b7e9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','fuel_toll',1850.00,NULL,NULL,'approved','2026-12-16 12:02:30','2026-12-16 12:02:30'),('01a28022-0d24-79ae-9c54-693d37bfa661','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a628-78e5-a578-7f95a8d9800e',NULL,NULL,'airport_parking',450.00,NULL,NULL,'pending','2026-12-16 13:04:04','2026-12-16 13:04:04'),('01a28022-8fa8-73ce-90ca-1e7164839184','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a628-78e5-a578-7f95a8d9800e',NULL,NULL,'receipt_upload_qa',120.00,NULL,NULL,'pending','2026-12-16 13:04:38','2026-12-16 13:04:38'),('01a28027-633d-714b-a91e-a61c98c61bea','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','qa_toll_bill',750.00,NULL,'01a28027-5dd7-78d4-bea6-8b7f85f50a82','pending','2026-12-16 13:09:54','2026-12-16 13:09:54');
/*!40000 ALTER TABLE `booking_expenses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_payment_schedules`
--

DROP TABLE IF EXISTS `booking_payment_schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `booking_payment_schedules` (
  `id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `due_date` date NOT NULL,
  `amount` decimal(14,2) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `booking_payment_schedules_booking_id_foreign` (`booking_id`),
  CONSTRAINT `booking_payment_schedules_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_payment_schedules`
--

LOCK TABLES `booking_payment_schedules` WRITE;
/*!40000 ALTER TABLE `booking_payment_schedules` DISABLE KEYS */;
INSERT INTO `booking_payment_schedules` VALUES ('01a28018-fa03-7687-9def-6f357d002ffc','01a2800e-b102-71c2-b8d7-4a7af83c1ab4','2026-12-20',2500.00,'pending','2026-12-16 12:54:10','2026-12-16 12:54:10');
/*!40000 ALTER TABLE `booking_payment_schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_services`
--

DROP TABLE IF EXISTS `booking_services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `booking_services` (
  `id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `supplier_id` char(36) DEFAULT NULL,
  `service_type` varchar(60) NOT NULL,
  `description` varchar(255) NOT NULL,
  `service_date` date DEFAULT NULL,
  `cost` decimal(14,2) NOT NULL DEFAULT 0.00,
  `selling_value` decimal(14,2) NOT NULL DEFAULT 0.00,
  `tax_code_id` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `booking_services_booking_id_foreign` (`booking_id`),
  KEY `booking_services_supplier_id_foreign` (`supplier_id`),
  CONSTRAINT `booking_services_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `booking_services_supplier_id_foreign` FOREIGN KEY (`supplier_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_services`
--

LOCK TABLES `booking_services` WRITE;
/*!40000 ALTER TABLE `booking_services` DISABLE KEYS */;
INSERT INTO `booking_services` VALUES ('01a27fe9-a630-73a9-be00-204cb757f673','01a27fe9-a628-78e5-a578-7f95a8d9800e',NULL,'package','Kashmir Srinagar-Gulmarg-Pahalgam 5N/6D (6 Pax)',NULL,98000.00,126000.00,NULL,'2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a27fe9-aaa0-7dca-9569-11326f2b8dca','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'hotel','Pahalgam Retreat + Elaf Residency Srinagar (4 Nights)',NULL,17500.00,21500.00,NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aaa2-792f-837e-5dc1e937437b','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'transport','Sedan Private Cab (5 Days)',NULL,4500.00,6825.00,NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a2800e-b108-7d2b-8d18-32aa04ba8e42','01a2800e-b102-71c2-b8d7-4a7af83c1ab4',NULL,'hotel','New Service',NULL,0.00,5000.00,NULL,'2026-12-16 12:42:56','2026-12-16 12:42:56');
/*!40000 ALTER TABLE `booking_services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_status_history`
--

DROP TABLE IF EXISTS `booking_status_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `booking_status_history` (
  `id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `status_type` varchar(20) NOT NULL,
  `from_status` varchar(30) DEFAULT NULL,
  `to_status` varchar(30) NOT NULL,
  `actor_id` char(36) DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `occurred_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `booking_status_history_booking_id_foreign` (`booking_id`),
  KEY `booking_status_history_actor_id_foreign` (`actor_id`),
  CONSTRAINT `booking_status_history_actor_id_foreign` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `booking_status_history_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_status_history`
--

LOCK TABLES `booking_status_history` WRITE;
/*!40000 ALTER TABLE `booking_status_history` DISABLE KEYS */;
INSERT INTO `booking_status_history` VALUES ('01a2800e-b10f-7a8b-87fa-cf820b759314','01a2800e-b102-71c2-b8d7-4a7af83c1ab4','operations',NULL,'pending','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','Booking created','2026-12-16 12:42:56'),('01a28018-cb3e-72bc-94d4-8a62c279d7b7','01a2800e-b102-71c2-b8d7-4a7af83c1ab4','operations','pending','confirmed','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','Booking confirmed','2026-12-16 12:53:58'),('01a28019-edf8-75d7-b8b2-4d1d983cf1d5','01a2800e-b102-71c2-b8d7-4a7af83c1ab4','operations','confirmed','cancelled','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','QA test cancellation','2026-12-16 12:55:12'),('01a28021-5eaa-72f1-8cde-9514c7ed1cca','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9','operations','confirmed','in_operations','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','Reservation QA-CONF-101 confirmed','2026-12-16 13:03:20'),('01a28022-2017-74a3-a7f5-915c241cedab','01a27fe9-a628-78e5-a578-7f95a8d9800e','operations','confirmed','in_operations','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','Reservation QA-B2B-202 confirmed','2026-12-16 13:04:09'),('01a28023-3342-7533-a582-f2b04b5b2bce','01a27fe9-a628-78e5-a578-7f95a8d9800e','operations','in_operations','completed','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','All services delivered','2026-12-16 13:05:20');
/*!40000 ALTER TABLE `booking_status_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_travellers`
--

DROP TABLE IF EXISTS `booking_travellers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `booking_travellers` (
  `id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `traveller_id` char(36) DEFAULT NULL,
  `full_name` varchar(180) NOT NULL,
  `dob` date DEFAULT NULL,
  `nationality` varchar(80) NOT NULL DEFAULT 'Indian',
  `document_ref_masked` varchar(60) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `booking_travellers_booking_id_foreign` (`booking_id`),
  KEY `booking_travellers_traveller_id_foreign` (`traveller_id`),
  CONSTRAINT `booking_travellers_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `booking_travellers_traveller_id_foreign` FOREIGN KEY (`traveller_id`) REFERENCES `travellers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_travellers`
--

LOCK TABLES `booking_travellers` WRITE;
/*!40000 ALTER TABLE `booking_travellers` DISABLE KEYS */;
INSERT INTO `booking_travellers` VALUES ('01a27fe9-aaa7-77d2-bef2-a13a8c431ec9','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'Mr. Mahesh Kumar Raghava',NULL,'Indian','XXXX-XXXX-4564','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aaa9-76c8-8195-b771f44363b9','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'Mrs. Sunita Raghava',NULL,'Indian','XXXX-XXXX-7890','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a2801d-4602-781c-b0c7-ebe585b5920e','01a27fe9-a628-78e5-a578-7f95a8d9800e',NULL,'QA Traveller',NULL,'Indian','PASS-1234','2026-12-16 12:58:51','2026-12-16 12:58:51');
/*!40000 ALTER TABLE `booking_travellers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `bookings` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `booking_no` varchar(40) NOT NULL,
  `booking_type` varchar(10) NOT NULL DEFAULT 'B2C',
  `lead_id` char(36) DEFAULT NULL,
  `quotation_id` char(36) DEFAULT NULL,
  `accepted_revision` smallint(5) unsigned DEFAULT NULL,
  `customer_id` char(36) DEFAULT NULL,
  `agent_id` char(36) DEFAULT NULL,
  `booking_date` date NOT NULL,
  `travel_start` date DEFAULT NULL,
  `travel_end` date DEFAULT NULL,
  `pax` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`pax`)),
  `selling_value` decimal(14,2) NOT NULL DEFAULT 0.00,
  `discount` decimal(14,2) NOT NULL DEFAULT 0.00,
  `tax` decimal(14,2) NOT NULL DEFAULT 0.00,
  `total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `advance_required` decimal(14,2) NOT NULL DEFAULT 0.00,
  `advance_received` decimal(14,2) NOT NULL DEFAULT 0.00,
  `balance` decimal(14,2) NOT NULL DEFAULT 0.00,
  `credit_approved_by` char(36) DEFAULT NULL,
  `financial_status` varchar(30) NOT NULL DEFAULT 'awaiting_advance',
  `operations_status` varchar(30) NOT NULL DEFAULT 'pending',
  `special_instructions` text DEFAULT NULL,
  `version` int(10) unsigned NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `bookings_company_id_booking_no_unique` (`company_id`,`booking_no`),
  UNIQUE KEY `booking_quote_rev_unique` (`quotation_id`,`accepted_revision`),
  KEY `bookings_lead_id_foreign` (`lead_id`),
  KEY `bookings_customer_id_foreign` (`customer_id`),
  KEY `bookings_agent_id_foreign` (`agent_id`),
  KEY `bookings_credit_approved_by_foreign` (`credit_approved_by`),
  KEY `bookings_company_id_financial_status_operations_status_index` (`company_id`,`financial_status`,`operations_status`),
  KEY `idx_bookings_date_ops` (`booking_date`,`operations_status`),
  KEY `idx_bookings_travel_ops` (`travel_start`,`operations_status`),
  CONSTRAINT `bookings_agent_id_foreign` FOREIGN KEY (`agent_id`) REFERENCES `agents` (`id`),
  CONSTRAINT `bookings_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `bookings_credit_approved_by_foreign` FOREIGN KEY (`credit_approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `bookings_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  CONSTRAINT `bookings_lead_id_foreign` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`),
  CONSTRAINT `bookings_quotation_id_foreign` FOREIGN KEY (`quotation_id`) REFERENCES `quotations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES ('01a27fe9-a628-78e5-a578-7f95a8d9800e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/BK/B2B/0001','b2b',NULL,NULL,NULL,NULL,'01a27fe9-a53b-7c35-a528-e849a82a390e','2026-12-13','2026-12-28','2027-01-02',NULL,120000.00,0.00,6000.00,126000.00,40000.00,40000.00,86000.00,NULL,'partially_paid','completed',NULL,2,'2026-12-16 12:02:28','2026-12-16 13:05:20',NULL),('01a27fe9-a73b-7641-a4e0-27cee23a9470','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/BK/DEMO/0001','b2c',NULL,NULL,NULL,'01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,'2026-12-16','2027-01-05','2027-01-09',NULL,30000.00,0.00,1500.00,31500.00,10000.00,10000.00,21500.00,NULL,'partially_paid','confirmed',NULL,1,'2026-12-16 12:02:28','2026-12-16 12:02:28',NULL),('01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/BK/QRY/105394','B2B','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',1,NULL,'01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','2026-12-14','2026-12-26','2026-12-30',NULL,26976.19,0.00,1348.81,28325.00,15000.00,15000.00,13325.00,NULL,'partially_paid','in_operations',NULL,1,'2026-12-16 12:02:29','2026-12-16 13:03:20',NULL),('01a2800e-b102-71c2-b8d7-4a7af83c1ab4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/BK/26-27/0001','B2C','01a27fe9-ab8f-724d-b095-bba458561d89','01a2800e-616e-7cb8-8e1b-afb540c8dd02',5,NULL,NULL,'2026-12-16','2026-12-28','2026-12-30','{\"adults\":1,\"children\":0,\"infants\":0}',5000.00,0.00,0.00,5500.00,0.00,0.00,5500.00,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','awaiting_advance','cancelled',NULL,5,'2026-12-16 12:42:56','2026-12-16 12:55:12',NULL);
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `client_group_contacts`
--

DROP TABLE IF EXISTS `client_group_contacts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `client_group_contacts` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `client_group_id` char(36) NOT NULL,
  `customer_id` char(36) DEFAULT NULL,
  `name` varchar(180) NOT NULL,
  `email` varchar(191) DEFAULT NULL,
  `mobile` varchar(25) DEFAULT NULL,
  `dob` date DEFAULT NULL,
  `marriage_anniversary` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `client_group_contacts_company_id_foreign` (`company_id`),
  KEY `client_group_contacts_customer_id_foreign` (`customer_id`),
  KEY `client_group_contacts_client_group_id_index` (`client_group_id`),
  CONSTRAINT `client_group_contacts_client_group_id_foreign` FOREIGN KEY (`client_group_id`) REFERENCES `client_groups` (`id`) ON DELETE CASCADE,
  CONSTRAINT `client_group_contacts_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `client_group_contacts_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `client_group_contacts`
--

LOCK TABLES `client_group_contacts` WRITE;
/*!40000 ALTER TABLE `client_group_contacts` DISABLE KEYS */;
/*!40000 ALTER TABLE `client_group_contacts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `client_groups`
--

DROP TABLE IF EXISTS `client_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `client_groups` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(160) NOT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `client_groups_created_by_foreign` (`created_by`),
  KEY `client_groups_company_id_status_index` (`company_id`,`status`),
  CONSTRAINT `client_groups_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `client_groups_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `client_groups`
--

LOCK TABLES `client_groups` WRITE;
/*!40000 ALTER TABLE `client_groups` DISABLE KEYS */;
/*!40000 ALTER TABLE `client_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `companies`
--

DROP TABLE IF EXISTS `companies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `companies` (
  `id` char(36) NOT NULL,
  `legal_name` varchar(200) NOT NULL,
  `trade_name` varchar(200) NOT NULL,
  `pan` varchar(10) DEFAULT NULL,
  `gstin` varchar(15) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `state_code` varchar(2) DEFAULT NULL,
  `currency_code` varchar(3) NOT NULL DEFAULT 'INR',
  `bank_details` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`bank_details`)),
  `logo_file_id` char(36) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `subscription_status` varchar(30) NOT NULL DEFAULT 'active',
  `trial_ends_at` timestamp NULL DEFAULT NULL,
  `active_slot` tinyint(3) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `companies_active_slot_unique` (`active_slot`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `companies`
--

LOCK TABLES `companies` WRITE;
/*!40000 ALTER TABLE `companies` DISABLE KEYS */;
INSERT INTO `companies` VALUES ('01a27fe9-9079-7bc2-8dec-dc66361d4a78','JUST Tours & Travels Private Limited','JUST Tours','AABCJ1234K','27AABCJ1234K1Z5','401, Corporate Hub, Andheri East, Mumbai, Maharashtra 400069','27','INR','{\"bank_name\":\"HDFC Bank\",\"account_name\":\"JUST Tours & Travels Pvt Ltd\",\"account_number\":\"50200012345678\",\"ifsc\":\"HDFC0000145\",\"branch\":\"Andheri East, Mumbai\"}',NULL,1,'active',NULL,1,'2026-12-16 12:02:23','2026-12-16 12:02:23');
/*!40000 ALTER TABLE `companies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `company_subscriptions`
--

DROP TABLE IF EXISTS `company_subscriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `company_subscriptions` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `plan_id` char(36) NOT NULL,
  `billing_cycle` varchar(20) NOT NULL DEFAULT 'monthly',
  `status` varchar(30) NOT NULL DEFAULT 'active',
  `starts_at` timestamp NULL DEFAULT NULL,
  `ends_at` timestamp NULL DEFAULT NULL,
  `auto_renew` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `company_subscriptions_plan_id_foreign` (`plan_id`),
  KEY `company_subscriptions_company_id_status_index` (`company_id`,`status`),
  CONSTRAINT `company_subscriptions_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `company_subscriptions_plan_id_foreign` FOREIGN KEY (`plan_id`) REFERENCES `subscription_plans` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `company_subscriptions`
--

LOCK TABLES `company_subscriptions` WRITE;
/*!40000 ALTER TABLE `company_subscriptions` DISABLE KEYS */;
INSERT INTO `company_subscriptions` VALUES ('01a2814c-15b2-7599-993c-6197c59e5c04','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a2814c-15ac-7dd7-abec-bad8b6f82283','yearly','active','2026-12-16 18:29:36','2027-12-16 18:29:36',1,'2026-12-16 18:29:36','2026-12-16 18:29:36');
/*!40000 ALTER TABLE `company_subscriptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `consents`
--

DROP TABLE IF EXISTS `consents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `consents` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `subject_type` varchar(40) NOT NULL,
  `subject_id` char(36) NOT NULL,
  `channel` varchar(40) NOT NULL,
  `purpose` varchar(100) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'granted',
  `opt_in` tinyint(1) NOT NULL DEFAULT 1,
  `channel_preference` varchar(30) DEFAULT NULL,
  `source` varchar(80) NOT NULL,
  `captured_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `consents_company_id_foreign` (`company_id`),
  KEY `consents_subject_type_subject_id_index` (`subject_type`,`subject_id`),
  CONSTRAINT `consents_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `consents`
--

LOCK TABLES `consents` WRITE;
/*!40000 ALTER TABLE `consents` DISABLE KEYS */;
INSERT INTO `consents` VALUES ('01a28041-dd9d-78c8-bd94-76bf09aacfc8','01a27fe9-9079-7bc2-8dec-dc66361d4a78','customer','01a28040-fcdb-7210-917b-2b61e4a535b8','whatsapp','transactional','granted',1,NULL,'crm_agent','2026-12-16 13:38:49','2026-12-16 13:38:49','2026-12-16 13:38:49');
/*!40000 ALTER TABLE `consents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `credit_debit_notes`
--

DROP TABLE IF EXISTS `credit_debit_notes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `credit_debit_notes` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `note_no` varchar(50) NOT NULL,
  `note_type` varchar(20) NOT NULL,
  `note_date` date NOT NULL,
  `party_type` varchar(20) NOT NULL,
  `party_id` char(36) NOT NULL,
  `original_invoice_id` char(36) DEFAULT NULL,
  `original_purchase_invoice_id` char(36) DEFAULT NULL,
  `reason` varchar(500) NOT NULL,
  `tax_code_id` char(36) DEFAULT NULL,
  `taxable_value` decimal(14,2) NOT NULL,
  `tax_amount` decimal(14,2) NOT NULL DEFAULT 0.00,
  `cgst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `sgst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `igst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `total` decimal(14,2) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'posted',
  `journal_entry_id` char(36) DEFAULT NULL,
  `created_by` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `credit_debit_notes_company_id_note_no_unique` (`company_id`,`note_no`),
  KEY `credit_debit_notes_company_id_index` (`company_id`),
  KEY `credit_debit_notes_note_date_index` (`note_date`),
  KEY `credit_debit_notes_party_id_index` (`party_id`),
  KEY `credit_debit_notes_original_invoice_id_index` (`original_invoice_id`),
  KEY `credit_debit_notes_original_purchase_invoice_id_index` (`original_purchase_invoice_id`),
  KEY `credit_debit_notes_tax_code_id_index` (`tax_code_id`),
  KEY `credit_debit_notes_journal_entry_id_index` (`journal_entry_id`),
  KEY `credit_debit_notes_created_by_index` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `credit_debit_notes`
--

LOCK TABLES `credit_debit_notes` WRITE;
/*!40000 ALTER TABLE `credit_debit_notes` DISABLE KEYS */;
INSERT INTO `credit_debit_notes` VALUES ('01a27fe9-abe3-746a-bba3-a7e81153bf66','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/CN/QRY/001','credit','2026-12-16','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','01a27fe9-aaad-7178-84b9-80f1c525b845',NULL,'Complimentary Shikara promotion adjustment',NULL,476.19,23.81,0.00,0.00,23.81,500.00,'posted',NULL,'01a27fe9-a466-7049-a2bf-46afc2d492fb','2026-12-16 12:02:30','2026-12-16 12:02:30');
/*!40000 ALTER TABLE `credit_debit_notes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_documents`
--

DROP TABLE IF EXISTS `customer_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `customer_documents` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `customer_id` char(36) NOT NULL,
  `file_id` char(36) NOT NULL,
  `type` varchar(60) NOT NULL,
  `expiry` date DEFAULT NULL,
  `access_metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`access_metadata`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `customer_documents_company_id_foreign` (`company_id`),
  KEY `customer_documents_customer_id_foreign` (`customer_id`),
  KEY `customer_documents_file_id_foreign` (`file_id`),
  CONSTRAINT `customer_documents_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `customer_documents_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `customer_documents_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `files` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_documents`
--

LOCK TABLES `customer_documents` WRITE;
/*!40000 ALTER TABLE `customer_documents` DISABLE KEYS */;
INSERT INTO `customer_documents` VALUES ('01a28041-a9a6-718d-8cc9-8520ecb65b26','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a28040-fcdb-7210-917b-2b61e4a535b8','01a28041-a81a-79eb-9f85-6c390f15c881','passport',NULL,NULL,'2026-12-16 13:38:36','2026-12-16 13:38:36');
/*!40000 ALTER TABLE `customer_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_user_links`
--

DROP TABLE IF EXISTS `customer_user_links`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `customer_user_links` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `customer_id` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `customer_user_links_user_id_unique` (`user_id`),
  KEY `customer_user_links_company_id_index` (`company_id`),
  KEY `customer_user_links_customer_id_index` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_user_links`
--

LOCK TABLES `customer_user_links` WRITE;
/*!40000 ALTER TABLE `customer_user_links` DISABLE KEYS */;
INSERT INTO `customer_user_links` VALUES ('01a27fe9-a720-78b4-8e9d-4e2ae8c68859','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','01a27fe9-a717-7b33-8055-04b90cd412c5','2026-12-16 12:02:28','2026-12-16 12:02:28');
/*!40000 ALTER TABLE `customer_user_links` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `customers` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `customer_code` varchar(40) NOT NULL,
  `name` varchar(180) NOT NULL,
  `mobile` varchar(20) NOT NULL,
  `email` varchar(191) DEFAULT NULL,
  `dob` date DEFAULT NULL,
  `marriage_anniversary` date DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `pin` varchar(10) DEFAULT NULL,
  `gstin` varchar(15) DEFAULT NULL,
  `pan` varchar(10) DEFAULT NULL,
  `communication_channel` varchar(30) NOT NULL DEFAULT 'whatsapp',
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `notes` text DEFAULT NULL,
  `user_id` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `customers_company_id_customer_code_unique` (`company_id`,`customer_code`),
  KEY `customers_user_id_foreign` (`user_id`),
  KEY `customers_company_id_status_index` (`company_id`,`status`),
  KEY `customers_mobile_index` (`mobile`),
  CONSTRAINT `customers_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `customers_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES ('01a27fe9-a717-7b33-8055-04b90cd412c5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','CUST-DEMO-01','Riya Sharma','9876543215','customer@justtours.in',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'whatsapp','active',NULL,'01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','2026-12-16 12:02:28','2026-12-16 12:02:28',NULL),('01a28040-fcdb-7210-917b-2b61e4a535b8','01a27fe9-9079-7bc2-8dec-dc66361d4a78','CUST-QA-01','Aarav QA Customer Updated','+919876509876','aarav.qa@example.com',NULL,NULL,NULL,'Mumbai','Maharashtra',NULL,NULL,'ABCDE9876K','email','active',NULL,NULL,'2026-12-16 13:37:52','2026-12-16 13:44:02','2026-12-16 13:44:02');
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `destinations`
--

DROP TABLE IF EXISTS `destinations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `destinations` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `parent_destination_id` char(36) DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `state_country_label` varchar(120) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `dest_scope_name_unique` (`company_id`,`parent_destination_id`,`name`),
  KEY `destinations_parent_destination_id_index` (`parent_destination_id`),
  CONSTRAINT `destinations_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `destinations`
--

LOCK TABLES `destinations` WRITE;
/*!40000 ALTER TABLE `destinations` DISABLE KEYS */;
INSERT INTO `destinations` VALUES ('01a27fe9-a988-71fb-b2a9-483b1cf6c841','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'Jammu and Kashmir','Jammu & Kashmir, India',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a98d-7dae-95b3-e98b2843e76d','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'Kerala','Kerala, India',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a991-7960-9cc7-b200bb4db544','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'Goa','Goa, India',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a993-739d-a45f-35800470a97a','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'Himachal Pradesh','Himachal Pradesh, India',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a995-7093-ab56-48584490c0d2','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'Rajasthan','Rajasthan, India',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a997-7293-a56b-eb76d5b4200b','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'Dubai','UAE',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a999-70b8-8a15-afed56a40a32','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'Bali','Indonesia',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a99a-7c28-9156-143317c1fe4d','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'Thailand','Thailand',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a28036-daea-7451-a492-d3a83d8c3578','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'Manali','Himachal Pradesh, India',1,'2026-12-16 13:26:48','2026-12-16 13:26:48',NULL),('01a28038-4b55-7da1-9f96-a8656cea0cdb','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'uttrakhand','india',1,'2026-12-16 13:28:22','2026-12-16 13:28:22',NULL);
/*!40000 ALTER TABLE `destinations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `drivers`
--

DROP TABLE IF EXISTS `drivers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `drivers` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vendor_id` char(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `mobile` varchar(20) NOT NULL,
  `licence_ref` text NOT NULL,
  `licence_expiry` date NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `drivers_company_id_foreign` (`company_id`),
  KEY `drivers_vendor_id_foreign` (`vendor_id`),
  CONSTRAINT `drivers_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `drivers_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `drivers`
--

LOCK TABLES `drivers` WRITE;
/*!40000 ALTER TABLE `drivers` DISABLE KEYS */;
INSERT INTO `drivers` VALUES ('01a27fe9-abab-7c51-a76b-96de303e9104','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','Bilal Ahmad Sheikh','+919419011111','eyJpdiI6Ik1IY3YxY0s4eWRPZGIxcmE4dVhKbUE9PSIsInZhbHVlIjoiMzk0YWFML1ZQSW9md1hkVWRta2lLSWZScW0vYmhsbklqVGdiMnQyNXl4TT0iLCJtYWMiOiI4Nzg5NmI3ZDkxMmI3OGZiOTBkNTVlMzI2YTc0OTBjZmU5ZDI1NGM1Mzg0MDc0YTQ0MjYyNDIyNzBjMTYyNzUzIiwidGFnIjoiIn0=','2030-12-16','active','2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-abae-7800-8758-945750ada59d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','Rameshwar Singh','+919419022222','eyJpdiI6Ik4rQ1BtdWpZSVZtSEgyVmRrU0dDNlE9PSIsInZhbHVlIjoiWmcvZVlGSjRxUUpLWlJ6cnBVSWpCRWp3dlhvWW9la0QrZWNhZ1VHbU83QT0iLCJtYWMiOiIxZmMyNTdjODcwNzkxNGI3Nzg3NmZlOTUyODU0YjFjMmJiNzY1OGMxZGJlZjQ2MTMyODI0ZGMwZWY5ZDZlMzRmIiwidGFnIjoiIn0=','2029-12-16','active','2026-12-16 12:02:29','2026-12-16 12:02:29',NULL);
/*!40000 ALTER TABLE `drivers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `employees` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `employee_code` varchar(40) NOT NULL,
  `name` varchar(120) DEFAULT NULL,
  `mobile` varchar(30) DEFAULT NULL,
  `email` varchar(160) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `designation` varchar(100) DEFAULT NULL,
  `manager_id` char(36) DEFAULT NULL,
  `team` varchar(80) DEFAULT NULL,
  `joining_date` date DEFAULT NULL,
  `crm_role` varchar(60) DEFAULT NULL,
  `restricted_personal_notes` text DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employees_user_id_unique` (`user_id`),
  UNIQUE KEY `employees_company_id_employee_code_unique` (`company_id`,`employee_code`),
  KEY `employees_manager_id_index` (`manager_id`),
  CONSTRAINT `employees_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `employees_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES ('01a27fe9-9aaa-73df-8f4a-1b170197eb86','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','JT-0001',NULL,NULL,NULL,'Administration','System Administrator',NULL,NULL,NULL,NULL,NULL,'active','2026-12-16 12:02:25','2026-12-16 12:02:25',NULL),('01a27fe9-a3a1-7014-9577-2b7077bf27ed','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a386-7045-8e99-750f02bf370c','JT-0002','Arjun Mehta (Sales)','9876543211','sales@justtours.in','Sales','Sales Executive',NULL,NULL,NULL,'sales_executive',NULL,'active','2026-12-16 12:02:27','2026-12-16 12:02:27',NULL),('01a27fe9-a46f-7558-82a8-9b063740e15f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a466-7049-a2bf-46afc2d492fb','JT-0003','Sneha Iyer (Accounts)','9876543212','accounts@justtours.in','Finance','Accounts Manager',NULL,NULL,NULL,'accounts_manager',NULL,'active','2026-12-16 12:02:28','2026-12-16 12:02:28',NULL),('01a27fe9-a537-73eb-a245-1e0295c08c58','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a531-761c-a1a9-89886e7790ab','JT-0004','Kavita Rao (HR)','9876543213','hr@justtours.in','HR','HR Manager',NULL,NULL,NULL,'hr_admin',NULL,'active','2026-12-16 12:02:28','2026-12-16 12:02:28',NULL);
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `failed_jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feedback`
--

DROP TABLE IF EXISTS `feedback`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `feedback` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `customer_id` char(36) NOT NULL,
  `rating` int(11) NOT NULL,
  `comment` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `feedback_company_id_index` (`company_id`),
  KEY `feedback_booking_id_index` (`booking_id`),
  KEY `feedback_customer_id_index` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feedback`
--

LOCK TABLES `feedback` WRITE;
/*!40000 ALTER TABLE `feedback` DISABLE KEYS */;
/*!40000 ALTER TABLE `feedback` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `files`
--

DROP TABLE IF EXISTS `files`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `files` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `storage_key` varchar(255) NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `mime_type` varchar(120) NOT NULL,
  `size` bigint(20) unsigned NOT NULL,
  `checksum` varchar(64) NOT NULL,
  `uploaded_by` char(36) NOT NULL,
  `access_class` varchar(20) NOT NULL DEFAULT 'private',
  `scan_status` varchar(20) NOT NULL DEFAULT 'clean',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `files_storage_key_unique` (`storage_key`),
  KEY `files_company_id_foreign` (`company_id`),
  KEY `files_uploaded_by_foreign` (`uploaded_by`),
  CONSTRAINT `files_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `files_uploaded_by_foreign` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `files`
--

LOCK TABLES `files` WRITE;
/*!40000 ALTER TABLE `files` DISABLE KEYS */;
INSERT INTO `files` VALUES ('01a28027-5dd7-78d4-bea6-8b7f85f50a82','01a27fe9-9079-7bc2-8dec-dc66361d4a78','private/2026/12/d71900b7-9c9b-4e02-9bf2-63858f3ea271.png','qa-bill.png','image/png',67,'ebf4f635a17d10d6eb46ba680b70142419aa3220f228001a036d311a22ee9d2a','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','private','clean','2026-12-16 13:09:53','2026-12-16 13:09:53',NULL),('01a2803a-3375-77a5-823f-5838046fe3d8','01a27fe9-9079-7bc2-8dec-dc66361d4a78','private/2026/12/a6512e69-95cc-459e-ba54-1cebd2d79cbc.png','qa-kyc-pan.png','image/png',67,'ebf4f635a17d10d6eb46ba680b70142419aa3220f228001a036d311a22ee9d2a','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','private','clean','2026-12-16 13:30:27','2026-12-16 13:30:27',NULL),('01a28041-a81a-79eb-9f85-6c390f15c881','01a27fe9-9079-7bc2-8dec-dc66361d4a78','private/2026/12/d09df5f6-55b0-4378-a9cf-ee52f6249a86.png','cust-qa-passport.png','image/png',68,'e3649e9f23810b33224da0eacc2be28cca6cb0262520d8ed3ca57ec15ab14a59','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','private','clean','2026-12-16 13:38:36','2026-12-16 13:38:36',NULL);
/*!40000 ALTER TABLE `files` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `financial_years`
--

DROP TABLE IF EXISTS `financial_years`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `financial_years` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `code` varchar(12) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'open',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `financial_years_company_id_code_unique` (`company_id`,`code`),
  CONSTRAINT `financial_years_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `financial_years`
--

LOCK TABLES `financial_years` WRITE;
/*!40000 ALTER TABLE `financial_years` DISABLE KEYS */;
INSERT INTO `financial_years` VALUES ('01a27fe9-9e9f-72b8-99d0-265f331a9b17','01a27fe9-9079-7bc2-8dec-dc66361d4a78','2026-27','2026-04-01','2027-03-31','open','2026-12-16 12:02:26','2026-12-16 12:02:26');
/*!40000 ALTER TABLE `financial_years` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `followups`
--

DROP TABLE IF EXISTS `followups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `followups` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `lead_id` char(36) NOT NULL,
  `owner_id` char(36) NOT NULL,
  `due_at` timestamp NULL DEFAULT NULL,
  `channel` varchar(40) NOT NULL DEFAULT 'phone',
  `notes` text DEFAULT NULL,
  `outcome` text DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `followups_company_id_foreign` (`company_id`),
  KEY `followups_owner_id_foreign` (`owner_id`),
  KEY `followups_lead_id_due_at_completed_at_index` (`lead_id`,`due_at`,`completed_at`),
  CONSTRAINT `followups_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `followups_lead_id_foreign` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE,
  CONSTRAINT `followups_owner_id_foreign` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `followups`
--

LOCK TABLES `followups` WRITE;
/*!40000 ALTER TABLE `followups` DISABLE KEYS */;
INSERT INTO `followups` VALUES ('01a27fe9-aacd-7d37-886d-092b8be424e4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aac1-7651-b54d-70952eee1819','01a27fe9-a386-7045-8e99-750f02bf370c','2026-12-17 12:02:29','phone','Follow up on itinerary & advance payment',NULL,NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab07-788f-8012-2c68449d3d4c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc','01a27fe9-a386-7045-8e99-750f02bf370c','2026-12-17 12:02:29','whatsapp','Follow up on itinerary & advance payment',NULL,NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab54-71b2-a7b0-e2b97aeab91e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-ab49-78b8-a5bc-3688e124de21','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-17 12:02:29','whatsapp','Follow up on itinerary & advance payment',NULL,NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab6a-7e04-8189-756fe14f95e5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-ab63-7c31-9e7b-e859040f9c93','01a27fe9-a386-7045-8e99-750f02bf370c','2026-12-17 12:02:29','whatsapp','Follow up on itinerary & advance payment',NULL,NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29');
/*!40000 ALTER TABLE `followups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hotels`
--

DROP TABLE IF EXISTS `hotels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `hotels` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vendor_id` char(36) NOT NULL,
  `destination_id` char(36) DEFAULT NULL,
  `name` varchar(180) NOT NULL,
  `category` varchar(40) NOT NULL DEFAULT '4_star',
  `address` text DEFAULT NULL,
  `contact` varchar(150) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `hotels_company_id_foreign` (`company_id`),
  KEY `hotels_vendor_id_foreign` (`vendor_id`),
  KEY `hotels_destination_id_foreign` (`destination_id`),
  CONSTRAINT `hotels_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `hotels_destination_id_foreign` FOREIGN KEY (`destination_id`) REFERENCES `destinations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `hotels_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hotels`
--

LOCK TABLES `hotels` WRITE;
/*!40000 ALTER TABLE `hotels` DISABLE KEYS */;
INSERT INTO `hotels` VALUES ('01a27fe9-a9ad-70b0-b550-9aa8e0711c1d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a6-7400-9278-e61e5d545b87','01a27fe9-a988-71fb-b2a9-483b1cf6c841','Pahalgam Retreat','3 Star','Liddar River Bank, Pahalgam, J&K','01936-243100',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a9af-756c-a18f-b8a05d634c3d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a6-7400-9278-e61e5d545b87','01a27fe9-a988-71fb-b2a9-483b1cf6c841','Elaf Residency','3 Star','Boulevard Road, Dal Lake, Srinagar, J&K','0194-2451120',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a9b2-7f1e-bd9a-4788c26e1038','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a6-7400-9278-e61e5d545b87','01a27fe9-a988-71fb-b2a9-483b1cf6c841','Pineview Heritage Resort','4 Star','Chandanwari Road, Pahalgam, J&K','01936-243555',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a9b4-7f4f-bc7c-fa8a7a3d97c6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a6-7400-9278-e61e5d545b87','01a27fe9-a988-71fb-b2a9-483b1cf6c841','Dal Lake Deluxe Houseboat','4 Star','Nehru Park Jetty, Dal Lake, Srinagar','9419077889',1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL);
/*!40000 ALTER TABLE `hotels` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `idempotency_keys`
--

DROP TABLE IF EXISTS `idempotency_keys`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `idempotency_keys` (
  `id` char(36) NOT NULL,
  `key` varchar(128) NOT NULL,
  `user_id` char(36) DEFAULT NULL,
  `method` varchar(10) NOT NULL,
  `path` varchar(255) NOT NULL,
  `request_hash` varchar(64) NOT NULL,
  `response_status` smallint(5) unsigned NOT NULL,
  `response_body` longtext NOT NULL,
  `expires_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idempotency_keys_key_user_id_path_unique` (`key`,`user_id`,`path`),
  KEY `idempotency_keys_expires_at_index` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `idempotency_keys`
--

LOCK TABLES `idempotency_keys` WRITE;
/*!40000 ALTER TABLE `idempotency_keys` DISABLE KEYS */;
INSERT INTO `idempotency_keys` VALUES ('01a27ff3-8d12-7e5e-adda-e082f1de40a3','pkg-d32fb8a1-0a06-4181-8858-e051853305cb','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/packages','c608740391a1278f7263994f72648c1cef955fa61677ca8f37e1470f58b6195b',201,'{\"data\":{\"id\":\"01a27ff3-8cf8-7d37-a1ad-a96ad70ff6ef\",\"package_code\":\"PKG-TEST-99\",\"name\":\"QA Test Package 3N\\/4D\",\"category\":\"domestic\",\"duration_days\":4,\"duration_nights\":3,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"draft\",\"discount\":null,\"selling_price\":null,\"approval_status\":\"pending\",\"created_at\":\"2026-12-16T17:43:17+00:00\",\"markup\":null,\"commission\":null}}','2026-12-17 12:13:17','2026-12-16 12:13:17','2026-12-16 12:13:17'),('01a27ff8-4158-7516-a115-fa5c0ac740af','pkg-b7e23279-4050-4894-8cf8-ee1c2a669552','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/packages','fb6e9246fa83bddff7abe9c8a9058c11a3d08faaa45af7e2b3e4179a28c1b7fd',201,'{\"data\":{\"id\":\"01a27ff8-4141-7a72-8290-7ed561f52f4d\",\"package_code\":\"PKG-QA-TEMP\",\"name\":\"QA Temp Package\",\"category\":\"domestic\",\"duration_days\":3,\"duration_nights\":2,\"hotel_category\":\"4_star\",\"meal_plan\":\"MAP\",\"status\":\"draft\",\"discount\":null,\"selling_price\":null,\"approval_status\":\"pending\",\"created_at\":\"2026-12-16T17:48:25+00:00\",\"markup\":null,\"commission\":null}}','2026-12-17 12:18:25','2026-12-16 12:18:25','2026-12-16 12:18:25'),('01a27ff9-e238-79c2-afe1-996fcfff24cf','pkg-8faa5322-0ee0-4c03-930d-bb27f835ca8c','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/packages','27a806843203fa80dd3232c87f223293719d1bc9e1abea10cf68881ad1668ed0',201,'{\"data\":{\"id\":\"01a27ff9-e223-7b8d-a31b-9e9d79eacd83\",\"package_code\":\"PKG-GOA\",\"name\":\"goa-loyal\",\"category\":\"domestic\",\"duration_days\":4,\"duration_nights\":3,\"hotel_category\":\"3_star\",\"meal_plan\":\"EP\",\"status\":\"draft\",\"discount\":null,\"selling_price\":null,\"approval_status\":\"pending\",\"created_at\":\"2026-12-16T17:50:12+00:00\",\"markup\":null,\"commission\":null}}','2026-12-17 12:20:12','2026-12-16 12:20:12','2026-12-16 12:20:12'),('01a27fff-b013-7a08-a279-42665e5e8959','q-send-aa13ffe5-f9c6-4ed2-bf48-e572dce2cf23','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-aad0-7bf3-a688-2cc992a4f41f/send','75ebc28d7e876709d8e8277b1dcd9336801c6dcb0331535d6b546d4ddd02aab5',200,'{\"data\":{\"id\":\"01a27fe9-aad0-7bf3-a688-2cc992a4f41f\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105393\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aac1-7651-b54d-70952eee1819\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a9a3-7097-8834-4c92b1a71db0\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2026-12-31T00:00:00.000000Z\",\"travel_end\":\"2027-01-05T00:00:00.000000Z\",\"pax_snapshot\":\"6A\\/0C\\/0I\",\"subtotal\":\"40950.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"40950.00\",\"tax_total\":\"0.00\",\"grand_total\":\"40950.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"3500.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-a386-7045-8e99-750f02bf370c\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:56:24.000000Z\",\"deleted_at\":null}}','2026-12-17 12:26:32','2026-12-16 12:26:32','2026-12-16 12:26:32'),('01a27fff-b50c-7cf1-a1fb-b5b845246d52','q-send-9fa8ba79-7881-45d7-84c1-815d4f0f4905','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-aad0-7bf3-a688-2cc992a4f41f/send','e72e11cf1625596da72e24224849d346bd9873a80e994116773423f063617d84',200,'{\"data\":{\"id\":\"01a27fe9-aad0-7bf3-a688-2cc992a4f41f\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105393\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aac1-7651-b54d-70952eee1819\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a9a3-7097-8834-4c92b1a71db0\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2026-12-31T00:00:00.000000Z\",\"travel_end\":\"2027-01-05T00:00:00.000000Z\",\"pax_snapshot\":\"6A\\/0C\\/0I\",\"subtotal\":\"40950.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"40950.00\",\"tax_total\":\"0.00\",\"grand_total\":\"40950.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"3500.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-a386-7045-8e99-750f02bf370c\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:56:24.000000Z\",\"deleted_at\":null}}','2026-12-17 12:26:34','2026-12-16 12:26:34','2026-12-16 12:26:34'),('01a28000-6693-7eed-9a3f-48f580db654a','quote-69d35364-819a-45b2-b183-1727be1bef38','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations','c2503659da79994d315858bf228a55de2ef015bfeda089558daccb8b9ea8917e',201,'{\"data\":{\"id\":\"01a28000-6660-7410-b24b-d992dd888692\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":1,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"0.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"0.00\",\"tax_total\":\"0.00\",\"grand_total\":\"0.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:57:19.000000Z\",\"updated_at\":\"2026-12-16T17:57:19.000000Z\",\"deleted_at\":null,\"items\":[],\"lead\":{\"id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"lead_no\":\"JT\\/LD\\/QRY\\/105385\",\"lead_type\":\"B2C\",\"agent_id\":null,\"customer_id\":null,\"source_id\":\"01a27fe9-9acf-7e1c-9fae-db9466b97a6e\",\"campaign\":null,\"salutation\":\"Mr.\",\"contact_name\":\"Test Invalid Lead\",\"mobile\":\"+919999900000\",\"email\":null,\"destination_name\":\"Goa\",\"travel_month\":\"December\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"adults\":1,\"children\":0,\"infants\":0,\"rooms\":null,\"hotel_category\":null,\"transport\":null,\"service_type\":\"Flight Booking\",\"budget\":\"5000.00\",\"special_requirements\":\"Spam \\/ unreachable number.\",\"priority\":\"low\",\"status\":\"invalid\",\"owner_user_id\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"team\":null,\"next_followup_at\":null,\"lost_reason\":\"Wrong number entered on ad form.\",\"version\":1,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\",\"deleted_at\":null},\"customer\":null,\"agent\":null}}','2026-12-17 12:27:19','2026-12-16 12:27:19','2026-12-16 12:27:19'),('01a28000-a162-7fe3-9d40-c75a4d7edf60','q-revise-d401346d-3db2-4d7b-9ea4-d61fd4f9ae81','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28000-6660-7410-b24b-d992dd888692/revise','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',201,'{\"data\":{\"id\":\"01a28000-a138-79eb-9970-6c771747bfa2\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":2,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"5000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"5000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"5000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:57:34.000000Z\",\"updated_at\":\"2026-12-16T17:57:34.000000Z\",\"deleted_at\":null,\"items\":[{\"id\":\"01a28000-a145-700c-b890-0a3170f30164\",\"quotation_id\":\"01a28000-a138-79eb-9970-6c771747bfa2\",\"day_no\":null,\"event_date\":null,\"hotel_option\":0,\"service_type\":\"hotel\",\"description\":\"New Service\",\"qty\":\"1.00\",\"unit_rate\":\"5000.00\",\"net_cost\":\"0.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":null,\"end_time\":null,\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"5000.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"5000.00\",\"cost_snapshot\":\"0.00\",\"created_at\":\"2026-12-16T17:57:34.000000Z\",\"updated_at\":\"2026-12-16T17:57:34.000000Z\"}]}}','2026-12-17 12:27:34','2026-12-16 12:27:34','2026-12-16 12:27:34'),('01a28000-a8af-7be7-8391-a48006dd4385','q-accept-683986a8-6c6a-4176-ab8e-63a27265d289','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28000-a138-79eb-9970-6c771747bfa2/accept','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',200,'{\"data\":{\"id\":\"01a28000-a138-79eb-9970-6c771747bfa2\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":2,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"accepted\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"5000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"5000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"5000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":\"2026-12-16T17:57:36.000000Z\",\"accepted_revision\":2,\"created_at\":\"2026-12-16T17:57:34.000000Z\",\"updated_at\":\"2026-12-16T17:57:36.000000Z\",\"deleted_at\":null}}','2026-12-17 12:27:36','2026-12-16 12:27:36','2026-12-16 12:27:36'),('01a28002-2795-7b5c-ab84-3d5cb592e9cd','q-send-f3ff1d39-3d04-4e50-9360-079a6e267299','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-aa6b-76e5-b9f8-0654121e9f8f/send','75ebc28d7e876709d8e8277b1dcd9336801c6dcb0331535d6b546d4ddd02aab5',200,'{\"data\":{\"id\":\"01a27fe9-aa6b-76e5-b9f8-0654121e9f8f\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105394\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/0C\\/0I\",\"subtotal\":\"26976.19\",\"discount_total\":\"0.00\",\"taxable_total\":\"26976.19\",\"tax_total\":\"1348.81\",\"grand_total\":\"28325.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"5026.19\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-a386-7045-8e99-750f02bf370c\",\"approver_id\":null,\"accepted_at\":\"2026-12-16T17:32:29.000000Z\",\"accepted_revision\":1,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:59:14.000000Z\",\"deleted_at\":null}}','2026-12-17 12:29:14','2026-12-16 12:29:14','2026-12-16 12:29:14'),('01a28002-2e0e-7ad4-b98b-ef194000eb04','q-send-9ac59713-7ecb-4b31-94bb-cc6653c44a21','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-aa6b-76e5-b9f8-0654121e9f8f/send','e72e11cf1625596da72e24224849d346bd9873a80e994116773423f063617d84',200,'{\"data\":{\"id\":\"01a27fe9-aa6b-76e5-b9f8-0654121e9f8f\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105394\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/0C\\/0I\",\"subtotal\":\"26976.19\",\"discount_total\":\"0.00\",\"taxable_total\":\"26976.19\",\"tax_total\":\"1348.81\",\"grand_total\":\"28325.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"5026.19\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-a386-7045-8e99-750f02bf370c\",\"approver_id\":null,\"accepted_at\":\"2026-12-16T17:32:29.000000Z\",\"accepted_revision\":1,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:59:14.000000Z\",\"deleted_at\":null}}','2026-12-17 12:29:16','2026-12-16 12:29:16','2026-12-16 12:29:16'),('01a28002-3136-7641-a8df-63a5a2e436c6','q-send-8ef6847d-4a27-4f2d-ad3e-5905c00a77a1','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-aa6b-76e5-b9f8-0654121e9f8f/send','e72e11cf1625596da72e24224849d346bd9873a80e994116773423f063617d84',200,'{\"data\":{\"id\":\"01a27fe9-aa6b-76e5-b9f8-0654121e9f8f\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105394\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/0C\\/0I\",\"subtotal\":\"26976.19\",\"discount_total\":\"0.00\",\"taxable_total\":\"26976.19\",\"tax_total\":\"1348.81\",\"grand_total\":\"28325.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"5026.19\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-a386-7045-8e99-750f02bf370c\",\"approver_id\":null,\"accepted_at\":\"2026-12-16T17:32:29.000000Z\",\"accepted_revision\":1,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:59:14.000000Z\",\"deleted_at\":null}}','2026-12-17 12:29:17','2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-32e3-7808-b79b-7dd987f8fad2','q-revise-c9e1ea62-c4a3-4d0b-96bf-dc2ab7553c8d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-aa6b-76e5-b9f8-0654121e9f8f/revise','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',201,'{\"data\":{\"id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105394\",\"revision_no\":2,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/0C\\/0I\",\"subtotal\":\"26976.19\",\"discount_total\":\"0.00\",\"taxable_total\":\"26976.19\",\"tax_total\":\"1348.81\",\"grand_total\":\"28325.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"5026.19\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\",\"deleted_at\":null,\"items\":[{\"id\":\"01a28002-32b5-7c62-b913-36c72d187238\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":1,\"event_date\":\"2026-12-26T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"DayItinerary\",\"description\":\"Srinagar - Pahalgam Transfer\",\"qty\":\"1.00\",\"unit_rate\":\"0.00\",\"net_cost\":\"0.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":\"Arrive at Srinagar Airport, transfer to Pahalgam via Saffron fields, Cricket Bat Factory & Apple Garden.\",\"discount\":\"0.00\",\"taxable_value\":\"0.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"0.00\",\"cost_snapshot\":\"0.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32b7-723d-880a-d042ee4f128c\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":1,\"event_date\":\"2026-12-26T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32b8-73a5-9486-8c89fc7e96d2\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":1,\"event_date\":\"2026-12-26T00:00:00.000000Z\",\"hotel_option\":1,\"service_type\":\"Accommodation\",\"description\":\"Pahalgam Retreat\",\"qty\":\"1.00\",\"unit_rate\":\"3200.00\",\"net_cost\":\"3200.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"DELUXE (1 Double)\",\"star_rating\":3,\"check_in\":\"2026-12-26T00:00:00.000000Z\",\"check_out\":\"2026-12-27T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"3200.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"3200.00\",\"cost_snapshot\":\"3200.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32b9-743d-9cbc-398ce22e0e74\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":1,\"event_date\":\"2026-12-26T00:00:00.000000Z\",\"hotel_option\":2,\"service_type\":\"Accommodation\",\"description\":\"Pineview Heritage Resort\",\"qty\":\"1.00\",\"unit_rate\":\"5400.00\",\"net_cost\":\"5400.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"SUPER DELUXE (1 Double)\",\"star_rating\":4,\"check_in\":\"2026-12-26T00:00:00.000000Z\",\"check_out\":\"2026-12-27T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"5400.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"5400.00\",\"cost_snapshot\":\"5400.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32ba-723d-aa42-c5cd84d661fd\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":2,\"event_date\":\"2026-12-27T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Activity\",\"description\":\"ABC Pahalgam Sightseeing\",\"qty\":\"1.00\",\"unit_rate\":\"2350.00\",\"net_cost\":\"2350.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":\"Aru, Betaab Valley & Chandanwari Sightseeing by Local Private Union Cab.\",\"discount\":\"0.00\",\"taxable_value\":\"2350.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"2350.00\",\"cost_snapshot\":\"2350.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32ba-7f78-aa42-c5cd8545f5fc\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":2,\"event_date\":\"2026-12-27T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32bc-7635-8c61-49b2774fc3cc\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":2,\"event_date\":\"2026-12-27T00:00:00.000000Z\",\"hotel_option\":1,\"service_type\":\"Accommodation\",\"description\":\"Elaf Residency\",\"qty\":\"1.00\",\"unit_rate\":\"8400.00\",\"net_cost\":\"8400.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"DELUXE (1 Double)\",\"star_rating\":3,\"check_in\":\"2026-12-27T00:00:00.000000Z\",\"check_out\":\"2026-12-30T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"8400.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"8400.00\",\"cost_snapshot\":\"8400.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32bf-7e87-ab9d-bc79e97e3a91\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":2,\"event_date\":\"2026-12-27T00:00:00.000000Z\",\"hotel_option\":2,\"service_type\":\"Accommodation\",\"description\":\"Dal Lake Deluxe Houseboat + Hotel\",\"qty\":\"1.00\",\"unit_rate\":\"12600.00\",\"net_cost\":\"12600.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"PREMIUM SUITE (1 Double)\",\"star_rating\":4,\"check_in\":\"2026-12-27T00:00:00.000000Z\",\"check_out\":\"2026-12-30T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"12600.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"12600.00\",\"cost_snapshot\":\"12600.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32c0-7feb-a7d0-f9f62de90f53\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":3,\"event_date\":\"2026-12-28T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Activity\",\"description\":\"1 Hr. Shikara Ride (1 Boat)\",\"qty\":\"1.00\",\"unit_rate\":\"500.00\",\"net_cost\":\"500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":\"Dal Lake Evening Sunset Shikara Ride.\",\"discount\":\"0.00\",\"taxable_value\":\"500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"500.00\",\"cost_snapshot\":\"500.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32c1-7d91-8760-51eb9c0c3fb1\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":3,\"event_date\":\"2026-12-28T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32c2-7fef-9c24-f9b23fc6f0bd\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":4,\"event_date\":\"2026-12-29T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"},{\"id\":\"01a28002-32c4-70f5-9e42-d8088a68d7cc\",\"quotation_id\":\"01a28002-32ad-7753-bd3f-26f2f2fba2fb\",\"day_no\":5,\"event_date\":\"2026-12-30T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T17:59:17.000000Z\",\"updated_at\":\"2026-12-16T17:59:17.000000Z\"}]}}','2026-12-17 12:29:17','2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-3931-7fdf-90eb-cf0f1246682e','q-accept-f76b988d-5339-436f-9a5d-9ed7e238c9e6','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-aa6b-76e5-b9f8-0654121e9f8f/accept','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',200,'{\"data\":{\"id\":\"01a27fe9-aa6b-76e5-b9f8-0654121e9f8f\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105394\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"accepted\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/0C\\/0I\",\"subtotal\":\"26976.19\",\"discount_total\":\"0.00\",\"taxable_total\":\"26976.19\",\"tax_total\":\"1348.81\",\"grand_total\":\"28325.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"5026.19\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-a386-7045-8e99-750f02bf370c\",\"approver_id\":null,\"accepted_at\":\"2026-12-16T17:59:19.000000Z\",\"accepted_revision\":1,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:59:19.000000Z\",\"deleted_at\":null}}','2026-12-17 12:29:19','2026-12-16 12:29:19','2026-12-16 12:29:19'),('01a28002-683e-7f58-9c15-9cbc3c780d05','q-revise-847d002b-4158-4c28-9da1-7de2e56f5fef','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28002-32ad-7753-bd3f-26f2f2fba2fb/revise','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',201,'{\"data\":{\"id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105394\",\"revision_no\":3,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/0C\\/0I\",\"subtotal\":\"26976.19\",\"discount_total\":\"0.00\",\"taxable_total\":\"26976.19\",\"tax_total\":\"1348.81\",\"grand_total\":\"28325.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"5026.19\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\",\"deleted_at\":null,\"items\":[{\"id\":\"01a28002-680e-7f4f-849d-f27c33544d58\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":1,\"event_date\":\"2026-12-26T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"DayItinerary\",\"description\":\"Srinagar - Pahalgam Transfer\",\"qty\":\"1.00\",\"unit_rate\":\"0.00\",\"net_cost\":\"0.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":\"Arrive at Srinagar Airport, transfer to Pahalgam via Saffron fields, Cricket Bat Factory & Apple Garden.\",\"discount\":\"0.00\",\"taxable_value\":\"0.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"0.00\",\"cost_snapshot\":\"0.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-6810-717c-8313-325a2e701560\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":1,\"event_date\":\"2026-12-26T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-6811-7133-a2ce-ecdfd08c4de2\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":1,\"event_date\":\"2026-12-26T00:00:00.000000Z\",\"hotel_option\":1,\"service_type\":\"Accommodation\",\"description\":\"Pahalgam Retreat\",\"qty\":\"1.00\",\"unit_rate\":\"3200.00\",\"net_cost\":\"3200.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"DELUXE (1 Double)\",\"star_rating\":3,\"check_in\":\"2026-12-26T00:00:00.000000Z\",\"check_out\":\"2026-12-27T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"3200.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"3200.00\",\"cost_snapshot\":\"3200.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-6812-7228-b114-2d9b67d2f42e\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":1,\"event_date\":\"2026-12-26T00:00:00.000000Z\",\"hotel_option\":2,\"service_type\":\"Accommodation\",\"description\":\"Pineview Heritage Resort\",\"qty\":\"1.00\",\"unit_rate\":\"5400.00\",\"net_cost\":\"5400.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"SUPER DELUXE (1 Double)\",\"star_rating\":4,\"check_in\":\"2026-12-26T00:00:00.000000Z\",\"check_out\":\"2026-12-27T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"5400.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"5400.00\",\"cost_snapshot\":\"5400.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-6813-7408-a67d-a9323ea8044d\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":2,\"event_date\":\"2026-12-27T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Activity\",\"description\":\"ABC Pahalgam Sightseeing\",\"qty\":\"1.00\",\"unit_rate\":\"2350.00\",\"net_cost\":\"2350.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":\"Aru, Betaab Valley & Chandanwari Sightseeing by Local Private Union Cab.\",\"discount\":\"0.00\",\"taxable_value\":\"2350.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"2350.00\",\"cost_snapshot\":\"2350.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-6814-739d-85e6-12b162716f0e\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":2,\"event_date\":\"2026-12-27T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-6815-7106-aafb-9d3251a02f0c\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":2,\"event_date\":\"2026-12-27T00:00:00.000000Z\",\"hotel_option\":1,\"service_type\":\"Accommodation\",\"description\":\"Elaf Residency\",\"qty\":\"1.00\",\"unit_rate\":\"8400.00\",\"net_cost\":\"8400.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"DELUXE (1 Double)\",\"star_rating\":3,\"check_in\":\"2026-12-27T00:00:00.000000Z\",\"check_out\":\"2026-12-30T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"8400.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"8400.00\",\"cost_snapshot\":\"8400.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-6815-7e04-aafb-9d3252713d6d\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":2,\"event_date\":\"2026-12-27T00:00:00.000000Z\",\"hotel_option\":2,\"service_type\":\"Accommodation\",\"description\":\"Dal Lake Deluxe Houseboat + Hotel\",\"qty\":\"1.00\",\"unit_rate\":\"12600.00\",\"net_cost\":\"12600.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"PREMIUM SUITE (1 Double)\",\"star_rating\":4,\"check_in\":\"2026-12-27T00:00:00.000000Z\",\"check_out\":\"2026-12-30T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"12600.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"12600.00\",\"cost_snapshot\":\"12600.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-6816-7db6-a3c6-84661d0a748e\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":3,\"event_date\":\"2026-12-28T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Activity\",\"description\":\"1 Hr. Shikara Ride (1 Boat)\",\"qty\":\"1.00\",\"unit_rate\":\"500.00\",\"net_cost\":\"500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":\"Dal Lake Evening Sunset Shikara Ride.\",\"discount\":\"0.00\",\"taxable_value\":\"500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"500.00\",\"cost_snapshot\":\"500.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-6817-7fae-815e-401faa2e1ace\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":3,\"event_date\":\"2026-12-28T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-681a-7a6a-8204-2d89d140298e\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":4,\"event_date\":\"2026-12-29T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"},{\"id\":\"01a28002-681b-7b7c-9725-e107470b458c\",\"quotation_id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"day_no\":5,\"event_date\":\"2026-12-30T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:31.000000Z\"}]}}','2026-12-17 12:29:31','2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-9e10-7d9d-bb26-61b3ed364a7f','q-send-584bc940-a428-4792-8dd8-6fe07427ef11','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28002-6807-7ab8-b09d-a5fc5b05d741/send','75ebc28d7e876709d8e8277b1dcd9336801c6dcb0331535d6b546d4ddd02aab5',200,'{\"data\":{\"id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105394\",\"revision_no\":3,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/0C\\/0I\",\"subtotal\":\"26976.19\",\"discount_total\":\"0.00\",\"taxable_total\":\"26976.19\",\"tax_total\":\"1348.81\",\"grand_total\":\"28325.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"5026.19\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:44.000000Z\",\"deleted_at\":null}}','2026-12-17 12:29:44','2026-12-16 12:29:44','2026-12-16 12:29:44'),('01a28002-a46a-7389-9dfa-b344f7936fab','q-send-b8b6f5c1-d82c-4ffd-bafa-da38140d4786','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28002-6807-7ab8-b09d-a5fc5b05d741/send','e72e11cf1625596da72e24224849d346bd9873a80e994116773423f063617d84',200,'{\"data\":{\"id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105394\",\"revision_no\":3,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/0C\\/0I\",\"subtotal\":\"26976.19\",\"discount_total\":\"0.00\",\"taxable_total\":\"26976.19\",\"tax_total\":\"1348.81\",\"grand_total\":\"28325.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"5026.19\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T17:59:44.000000Z\",\"deleted_at\":null}}','2026-12-17 12:29:46','2026-12-16 12:29:46','2026-12-16 12:29:46'),('01a28003-db52-7f0a-9037-c7c0c52c9f7f','q-send-9b17d363-d914-459d-bf73-9286813d3b09','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-a730-73e3-927a-da79e1aa6b39/send','75ebc28d7e876709d8e8277b1dcd9336801c6dcb0331535d6b546d4ddd02aab5',200,'{\"data\":{\"id\":\"01a27fe9-a730-73e3-927a-da79e1aa6b39\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/DEMO\\/0001\",\"revision_no\":1,\"lead_id\":\"01a27fe9-a72a-7ecc-9ad6-725aa81556e7\",\"customer_id\":\"01a27fe9-a717-7b33-8055-04b90cd412c5\",\"agent_id\":null,\"package_id\":null,\"title\":null,\"destinations_route\":null,\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-30T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":null,\"travel_end\":null,\"pax_snapshot\":null,\"subtotal\":\"25000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"25000.00\",\"tax_total\":\"1250.00\",\"grand_total\":\"26250.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":null,\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:32:28.000000Z\",\"updated_at\":\"2026-12-16T17:32:28.000000Z\",\"deleted_at\":null}}','2026-12-17 12:31:06','2026-12-16 12:31:06','2026-12-16 12:31:06'),('01a28003-dfad-74b4-b394-2ae18fb97f5e','q-send-3c10bd9a-5e47-4ec6-a51f-9bd3bbab2071','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-a730-73e3-927a-da79e1aa6b39/send','e72e11cf1625596da72e24224849d346bd9873a80e994116773423f063617d84',200,'{\"data\":{\"id\":\"01a27fe9-a730-73e3-927a-da79e1aa6b39\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/DEMO\\/0001\",\"revision_no\":1,\"lead_id\":\"01a27fe9-a72a-7ecc-9ad6-725aa81556e7\",\"customer_id\":\"01a27fe9-a717-7b33-8055-04b90cd412c5\",\"agent_id\":null,\"package_id\":null,\"title\":null,\"destinations_route\":null,\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-30T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":null,\"travel_end\":null,\"pax_snapshot\":null,\"subtotal\":\"25000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"25000.00\",\"tax_total\":\"1250.00\",\"grand_total\":\"26250.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":null,\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:32:28.000000Z\",\"updated_at\":\"2026-12-16T17:32:28.000000Z\",\"deleted_at\":null}}','2026-12-17 12:31:07','2026-12-16 12:31:07','2026-12-16 12:31:07'),('01a28003-e077-72ac-99b9-7b979cc25631','q-revise-37d6d07e-34ec-4e4d-9cbd-852cf72401ee','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-a730-73e3-927a-da79e1aa6b39/revise','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',201,'{\"data\":{\"id\":\"01a28003-e060-76e9-bdc2-78335fa46ff0\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/DEMO\\/0001\",\"revision_no\":2,\"lead_id\":\"01a27fe9-a72a-7ecc-9ad6-725aa81556e7\",\"customer_id\":\"01a27fe9-a717-7b33-8055-04b90cd412c5\",\"agent_id\":null,\"package_id\":null,\"title\":null,\"destinations_route\":null,\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-30T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":null,\"travel_end\":null,\"pax_snapshot\":null,\"subtotal\":\"25000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"25000.00\",\"tax_total\":\"1250.00\",\"grand_total\":\"26250.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":null,\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T18:01:07.000000Z\",\"updated_at\":\"2026-12-16T18:01:07.000000Z\",\"deleted_at\":null,\"items\":[{\"id\":\"01a28003-e067-7585-abdc-a19d91f96123\",\"quotation_id\":\"01a28003-e060-76e9-bdc2-78335fa46ff0\",\"day_no\":null,\"event_date\":null,\"hotel_option\":0,\"service_type\":\"hotel\",\"description\":\"Goa 4-Star Beach Resort (4 Nights)\",\"qty\":\"1.00\",\"unit_rate\":\"25000.00\",\"net_cost\":\"0.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":null,\"end_time\":null,\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"25000.00\",\"tax_code_id\":null,\"tax_amount\":\"1250.00\",\"total\":\"26250.00\",\"cost_snapshot\":\"20000.00\",\"created_at\":\"2026-12-16T18:01:07.000000Z\",\"updated_at\":\"2026-12-16T18:01:07.000000Z\"}]}}','2026-12-17 12:31:07','2026-12-16 12:31:07','2026-12-16 12:31:07'),('01a28004-0549-74e5-8627-63475adb61a6','q-send-dcd92d97-6218-41c9-84a0-5d71b93eae48','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28003-e060-76e9-bdc2-78335fa46ff0/send','75ebc28d7e876709d8e8277b1dcd9336801c6dcb0331535d6b546d4ddd02aab5',200,'{\"data\":{\"id\":\"01a28003-e060-76e9-bdc2-78335fa46ff0\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/DEMO\\/0001\",\"revision_no\":2,\"lead_id\":\"01a27fe9-a72a-7ecc-9ad6-725aa81556e7\",\"customer_id\":\"01a27fe9-a717-7b33-8055-04b90cd412c5\",\"agent_id\":null,\"package_id\":null,\"title\":null,\"destinations_route\":null,\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-30T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":null,\"travel_end\":null,\"pax_snapshot\":null,\"subtotal\":\"25000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"25000.00\",\"tax_total\":\"1250.00\",\"grand_total\":\"26250.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":null,\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T18:01:07.000000Z\",\"updated_at\":\"2026-12-16T18:01:16.000000Z\",\"deleted_at\":null}}','2026-12-17 12:31:16','2026-12-16 12:31:16','2026-12-16 12:31:16'),('01a28005-27ad-7143-b789-da8cda75f3db','q-send-6a3eb1a7-7dba-4f63-9382-bd4fb2f78c53','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-ab0a-7a1c-8515-48b1ef384267/send','75ebc28d7e876709d8e8277b1dcd9336801c6dcb0331535d6b546d4ddd02aab5',200,'{\"data\":{\"id\":\"01a27fe9-ab0a-7a1c-8515-48b1ef384267\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105392\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc\",\"customer_id\":\"01a27fe9-a717-7b33-8055-04b90cd412c5\",\"agent_id\":null,\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2027-01-07T00:00:00.000000Z\",\"travel_end\":\"2027-01-12T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/1C\\/0I\",\"subtotal\":\"25450.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"25450.00\",\"tax_total\":\"1272.50\",\"grand_total\":\"26722.50\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"3500.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Free Upgrade to Houseboat on Early Confirmation\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-a386-7045-8e99-750f02bf370c\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\",\"deleted_at\":null}}','2026-12-17 12:32:31','2026-12-16 12:32:31','2026-12-16 12:32:31'),('01a28005-2d76-7ba9-9d31-76cbdd22bcb5','q-send-54cdb903-2f56-464c-8665-5e0473e67a1a','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-ab0a-7a1c-8515-48b1ef384267/send','e72e11cf1625596da72e24224849d346bd9873a80e994116773423f063617d84',200,'{\"data\":{\"id\":\"01a27fe9-ab0a-7a1c-8515-48b1ef384267\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105392\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc\",\"customer_id\":\"01a27fe9-a717-7b33-8055-04b90cd412c5\",\"agent_id\":null,\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2027-01-07T00:00:00.000000Z\",\"travel_end\":\"2027-01-12T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/1C\\/0I\",\"subtotal\":\"25450.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"25450.00\",\"tax_total\":\"1272.50\",\"grand_total\":\"26722.50\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"3500.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Free Upgrade to Houseboat on Early Confirmation\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-a386-7045-8e99-750f02bf370c\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T17:32:29.000000Z\",\"deleted_at\":null}}','2026-12-17 12:32:32','2026-12-16 12:32:32','2026-12-16 12:32:32'),('01a28005-34da-75ef-a944-4e8d3ca35346','q-revise-67d8cef8-67ae-4444-9ab4-6f5b9cf47bb5','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-ab0a-7a1c-8515-48b1ef384267/revise','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',201,'{\"data\":{\"id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105392\",\"revision_no\":2,\"lead_id\":\"01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc\",\"customer_id\":\"01a27fe9-a717-7b33-8055-04b90cd412c5\",\"agent_id\":null,\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2027-01-07T00:00:00.000000Z\",\"travel_end\":\"2027-01-12T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/1C\\/0I\",\"subtotal\":\"25450.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"25450.00\",\"tax_total\":\"1272.50\",\"grand_total\":\"26722.50\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"3500.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Free Upgrade to Houseboat on Early Confirmation\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\",\"deleted_at\":null,\"items\":[{\"id\":\"01a28005-34af-70c4-8819-5a2a93fd2396\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":1,\"event_date\":\"2027-01-07T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"DayItinerary\",\"description\":\"Srinagar - Pahalgam Transfer\",\"qty\":\"1.00\",\"unit_rate\":\"0.00\",\"net_cost\":\"0.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":\"Arrive at Srinagar Airport, transfer to Pahalgam via Saffron fields, Cricket Bat Factory & Apple Garden.\",\"discount\":\"0.00\",\"taxable_value\":\"0.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"0.00\",\"cost_snapshot\":\"0.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34b0-72b4-baef-b787c14e3b54\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":1,\"event_date\":\"2027-01-07T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34b1-730a-bc97-26fe90614b86\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":1,\"event_date\":\"2027-01-07T00:00:00.000000Z\",\"hotel_option\":1,\"service_type\":\"Accommodation\",\"description\":\"Pahalgam Retreat\",\"qty\":\"1.00\",\"unit_rate\":\"3200.00\",\"net_cost\":\"3200.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"DELUXE (1 Double)\",\"star_rating\":3,\"check_in\":\"2027-01-07T00:00:00.000000Z\",\"check_out\":\"2027-01-08T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"3200.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"3200.00\",\"cost_snapshot\":\"3200.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34b2-74a7-9592-5efe0a07ffda\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":1,\"event_date\":\"2027-01-07T00:00:00.000000Z\",\"hotel_option\":2,\"service_type\":\"Accommodation\",\"description\":\"Pineview Heritage Resort\",\"qty\":\"1.00\",\"unit_rate\":\"5400.00\",\"net_cost\":\"5400.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"SUPER DELUXE (1 Double)\",\"star_rating\":4,\"check_in\":\"2027-01-07T00:00:00.000000Z\",\"check_out\":\"2027-01-08T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"5400.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"5400.00\",\"cost_snapshot\":\"5400.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34b3-7168-a1be-9d8067441b9a\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":2,\"event_date\":\"2027-01-08T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Activity\",\"description\":\"ABC Pahalgam Sightseeing\",\"qty\":\"1.00\",\"unit_rate\":\"2350.00\",\"net_cost\":\"2350.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":\"Aru, Betaab Valley & Chandanwari Sightseeing by Local Private Union Cab.\",\"discount\":\"0.00\",\"taxable_value\":\"2350.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"2350.00\",\"cost_snapshot\":\"2350.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34b3-7ed0-a1be-9d806842ba5d\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":2,\"event_date\":\"2027-01-08T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34b4-7de3-a6b8-5acd72e9ecbd\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":2,\"event_date\":\"2027-01-08T00:00:00.000000Z\",\"hotel_option\":1,\"service_type\":\"Accommodation\",\"description\":\"Elaf Residency\",\"qty\":\"1.00\",\"unit_rate\":\"8400.00\",\"net_cost\":\"8400.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"DELUXE (1 Double)\",\"star_rating\":3,\"check_in\":\"2027-01-08T00:00:00.000000Z\",\"check_out\":\"2027-01-11T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"8400.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"8400.00\",\"cost_snapshot\":\"8400.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34b5-7d8d-bd1d-164be278abc7\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":2,\"event_date\":\"2027-01-08T00:00:00.000000Z\",\"hotel_option\":2,\"service_type\":\"Accommodation\",\"description\":\"Dal Lake Deluxe Houseboat + Hotel\",\"qty\":\"1.00\",\"unit_rate\":\"12600.00\",\"net_cost\":\"12600.00\",\"markup_percent\":\"0.00\",\"meal_plan\":\"MAP\",\"room_type\":\"PREMIUM SUITE (1 Double)\",\"star_rating\":4,\"check_in\":\"2027-01-08T00:00:00.000000Z\",\"check_out\":\"2027-01-11T00:00:00.000000Z\",\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"12600.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"12600.00\",\"cost_snapshot\":\"12600.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34b8-7164-93c5-4b8ae8e0f73b\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":3,\"event_date\":\"2027-01-09T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Activity\",\"description\":\"1 Hr. Shikara Ride (1 Boat)\",\"qty\":\"1.00\",\"unit_rate\":\"500.00\",\"net_cost\":\"500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":\"Dal Lake Evening Sunset Shikara Ride.\",\"discount\":\"0.00\",\"taxable_value\":\"500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"500.00\",\"cost_snapshot\":\"500.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34b8-7f43-93c5-4b8ae8f1dac2\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":3,\"event_date\":\"2027-01-09T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34b9-7a9f-9a0c-5c8baee89acb\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":4,\"event_date\":\"2027-01-10T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"},{\"id\":\"01a28005-34ba-79ce-8490-706006667c30\",\"quotation_id\":\"01a28005-34a4-74a3-9cc7-f69b5b36ae34\",\"day_no\":5,\"event_date\":\"2027-01-11T00:00:00.000000Z\",\"hotel_option\":0,\"service_type\":\"Transportation - Private\",\"description\":\"Sedan\",\"qty\":\"1.00\",\"unit_rate\":\"1500.00\",\"net_cost\":\"1500.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":\"13:00\",\"end_time\":\"14:00\",\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"1500.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"1500.00\",\"cost_snapshot\":\"1500.00\",\"created_at\":\"2026-12-16T18:02:34.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\"}]}}','2026-12-17 12:32:34','2026-12-16 12:32:34','2026-12-16 12:32:34'),('01a28005-3655-7106-ac8a-4e44272a3994','q-accept-ec8b96f6-9028-472c-92ad-e75eeed4d431','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a27fe9-ab0a-7a1c-8515-48b1ef384267/accept','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',200,'{\"data\":{\"id\":\"01a27fe9-ab0a-7a1c-8515-48b1ef384267\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105392\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc\",\"customer_id\":\"01a27fe9-a717-7b33-8055-04b90cd412c5\",\"agent_id\":null,\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"accepted\",\"travel_start\":\"2027-01-07T00:00:00.000000Z\",\"travel_end\":\"2027-01-12T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/1C\\/0I\",\"subtotal\":\"25450.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"25450.00\",\"tax_total\":\"1272.50\",\"grand_total\":\"26722.50\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"3500.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Free Upgrade to Houseboat on Early Confirmation\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-a386-7045-8e99-750f02bf370c\",\"approver_id\":null,\"accepted_at\":\"2026-12-16T18:02:34.000000Z\",\"accepted_revision\":1,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T18:02:34.000000Z\",\"deleted_at\":null}}','2026-12-17 12:32:34','2026-12-16 12:32:34','2026-12-16 12:32:34'),('01a28006-c989-7f89-bb1e-5de4f555034f','q-revise-c8c9cc6f-6701-42cc-b5de-7118e5964fb6','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28000-a138-79eb-9970-6c771747bfa2/revise','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',201,'{\"data\":{\"id\":\"01a28006-c965-7251-95cc-872d1c3f6d8a\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":3,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"5000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"5000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"5000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T18:04:18.000000Z\",\"updated_at\":\"2026-12-16T18:04:18.000000Z\",\"deleted_at\":null,\"items\":[{\"id\":\"01a28006-c96d-7312-8f62-2ec993059128\",\"quotation_id\":\"01a28006-c965-7251-95cc-872d1c3f6d8a\",\"day_no\":null,\"event_date\":null,\"hotel_option\":0,\"service_type\":\"hotel\",\"description\":\"New Service\",\"qty\":\"1.00\",\"unit_rate\":\"5000.00\",\"net_cost\":\"0.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":null,\"end_time\":null,\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"5000.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"5000.00\",\"cost_snapshot\":\"0.00\",\"created_at\":\"2026-12-16T18:04:18.000000Z\",\"updated_at\":\"2026-12-16T18:04:18.000000Z\"}]}}','2026-12-17 12:34:18','2026-12-16 12:34:18','2026-12-16 12:34:18'),('01a28008-4204-7733-a4f7-a4d8d9c2c9a3','q-revise-a6aab24a-d183-45cf-8c13-17080670ed3d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28006-c965-7251-95cc-872d1c3f6d8a/revise','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',201,'{\"data\":{\"id\":\"01a28008-41da-76c4-8994-2b2a592fc641\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":4,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"5000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"5000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"5000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T18:05:54.000000Z\",\"updated_at\":\"2026-12-16T18:05:54.000000Z\",\"deleted_at\":null,\"items\":[{\"id\":\"01a28008-41e4-7818-96ce-3d7196f69afa\",\"quotation_id\":\"01a28008-41da-76c4-8994-2b2a592fc641\",\"day_no\":null,\"event_date\":null,\"hotel_option\":0,\"service_type\":\"hotel\",\"description\":\"New Service\",\"qty\":\"1.00\",\"unit_rate\":\"5000.00\",\"net_cost\":\"0.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":null,\"end_time\":null,\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"5000.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"5000.00\",\"cost_snapshot\":\"0.00\",\"created_at\":\"2026-12-16T18:05:54.000000Z\",\"updated_at\":\"2026-12-16T18:05:54.000000Z\"}]}}','2026-12-17 12:35:54','2026-12-16 12:35:54','2026-12-16 12:35:54'),('01a2800e-61a7-759d-8d2e-9239f5d70f6b','q-revise-1cad6e9c-a7ef-417f-b1ce-958fa78d2f2b','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28008-41da-76c4-8994-2b2a592fc641/revise','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',201,'{\"data\":{\"id\":\"01a2800e-616e-7cb8-8e1b-afb540c8dd02\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":5,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"5000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"5000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"5000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T18:12:35.000000Z\",\"updated_at\":\"2026-12-16T18:12:35.000000Z\",\"deleted_at\":null,\"items\":[{\"id\":\"01a2800e-617a-7b33-8ba9-f037137eba42\",\"quotation_id\":\"01a2800e-616e-7cb8-8e1b-afb540c8dd02\",\"day_no\":null,\"event_date\":null,\"hotel_option\":0,\"service_type\":\"hotel\",\"description\":\"New Service\",\"qty\":\"1.00\",\"unit_rate\":\"5000.00\",\"net_cost\":\"0.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":null,\"end_time\":null,\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"5000.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"5000.00\",\"cost_snapshot\":\"0.00\",\"created_at\":\"2026-12-16T18:12:35.000000Z\",\"updated_at\":\"2026-12-16T18:12:35.000000Z\"}]}}','2026-12-17 12:42:35','2026-12-16 12:42:35','2026-12-16 12:42:35'),('01a2800e-7601-7b58-aeae-4905f132da20','q-send-d21a2043-edd9-4951-8cb7-1acc77dd4eaa','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a2800e-616e-7cb8-8e1b-afb540c8dd02/send','75ebc28d7e876709d8e8277b1dcd9336801c6dcb0331535d6b546d4ddd02aab5',200,'{\"data\":{\"id\":\"01a2800e-616e-7cb8-8e1b-afb540c8dd02\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":5,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"5000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"5000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"5000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T18:12:35.000000Z\",\"updated_at\":\"2026-12-16T18:12:40.000000Z\",\"deleted_at\":null}}','2026-12-17 12:42:41','2026-12-16 12:42:41','2026-12-16 12:42:41'),('01a2800e-7b89-7283-9e53-d428abb483c2','q-accept-fe83ca8a-2139-44fa-bd1b-f162dcdc8ddc','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a2800e-616e-7cb8-8e1b-afb540c8dd02/accept','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',200,'{\"data\":{\"id\":\"01a2800e-616e-7cb8-8e1b-afb540c8dd02\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":5,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"accepted\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"5000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"5000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"5000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":\"2026-12-16T18:12:42.000000Z\",\"accepted_revision\":5,\"created_at\":\"2026-12-16T18:12:35.000000Z\",\"updated_at\":\"2026-12-16T18:12:42.000000Z\",\"deleted_at\":null}}','2026-12-17 12:42:42','2026-12-16 12:42:42','2026-12-16 12:42:42'),('01a2800e-b137-7968-8ae9-c982e9267924','bk-adef76f8-4221-44b5-bee9-9428b8407e69','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/bookings','4834fdf2dcd478a0b42779f34c3ad2dccfbfdd73036b4f182dd034448b662749',201,'{\"data\":{\"id\":\"01a2800e-b102-71c2-b8d7-4a7af83c1ab4\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"booking_no\":\"JT\\/BK\\/26-27\\/0001\",\"booking_type\":\"B2C\",\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"quotation_id\":\"01a2800e-616e-7cb8-8e1b-afb540c8dd02\",\"accepted_revision\":5,\"customer_id\":null,\"agent_id\":null,\"booking_date\":\"2026-12-16T00:00:00.000000Z\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax\":{\"adults\":1,\"children\":0,\"infants\":0},\"selling_value\":\"5000.00\",\"discount\":\"0.00\",\"tax\":\"0.00\",\"total\":\"5000.00\",\"advance_required\":\"0.00\",\"advance_received\":\"0.00\",\"balance\":\"5000.00\",\"credit_approved_by\":null,\"financial_status\":\"awaiting_advance\",\"operations_status\":\"pending\",\"special_instructions\":null,\"version\":1,\"created_at\":\"2026-12-16T18:12:56.000000Z\",\"updated_at\":\"2026-12-16T18:12:56.000000Z\",\"deleted_at\":null,\"services\":[{\"id\":\"01a2800e-b108-7d2b-8d18-32aa04ba8e42\",\"booking_id\":\"01a2800e-b102-71c2-b8d7-4a7af83c1ab4\",\"supplier_id\":null,\"service_type\":\"hotel\",\"description\":\"New Service\",\"service_date\":null,\"cost\":\"0.00\",\"selling_value\":\"5000.00\",\"tax_code_id\":null,\"created_at\":\"2026-12-16T18:12:56.000000Z\",\"updated_at\":\"2026-12-16T18:12:56.000000Z\"}],\"customer\":null,\"agent\":null,\"quotation\":{\"id\":\"01a2800e-616e-7cb8-8e1b-afb540c8dd02\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":5,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"accepted\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"5000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"5000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"5000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":\"2026-12-16T18:12:42.000000Z\",\"accepted_revision\":5,\"created_at\":\"2026-12-16T18:12:35.000000Z\",\"updated_at\":\"2026-12-16T18:12:42.000000Z\",\"deleted_at\":null}}}','2026-12-17 12:42:56','2026-12-16 12:42:56','2026-12-16 12:42:56'),('01a28010-049b-71ba-958d-324974dc5ebc','q-revise-b87ea7c3-a042-498a-a2d2-5c085b69cee1','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a2800e-616e-7cb8-8e1b-afb540c8dd02/revise','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',201,'{\"data\":{\"id\":\"01a28010-046c-7926-bb8a-63f7c1d7e8ec\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":6,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"5000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"5000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"5000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T18:14:23.000000Z\",\"updated_at\":\"2026-12-16T18:14:23.000000Z\",\"deleted_at\":null,\"items\":[{\"id\":\"01a28010-0476-7a18-9d19-24c8607b3e8c\",\"quotation_id\":\"01a28010-046c-7926-bb8a-63f7c1d7e8ec\",\"day_no\":null,\"event_date\":null,\"hotel_option\":0,\"service_type\":\"hotel\",\"description\":\"New Service\",\"qty\":\"1.00\",\"unit_rate\":\"5000.00\",\"net_cost\":\"0.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":null,\"end_time\":null,\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"5000.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"5000.00\",\"cost_snapshot\":\"0.00\",\"created_at\":\"2026-12-16T18:14:23.000000Z\",\"updated_at\":\"2026-12-16T18:14:23.000000Z\"}]}}','2026-12-17 12:44:23','2026-12-16 12:44:23','2026-12-16 12:44:23'),('01a2801e-b2c9-7ca3-8441-4f3708c8a5d4','q-send-cf621863-f264-44ab-9c44-df60a162a4bc','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28010-046c-7926-bb8a-63f7c1d7e8ec/send','75ebc28d7e876709d8e8277b1dcd9336801c6dcb0331535d6b546d4ddd02aab5',200,'{\"data\":{\"id\":\"01a28010-046c-7926-bb8a-63f7c1d7e8ec\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":6,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":\"https:\\/\\/images.unsplash.com\\/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1400&q=80\",\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"0.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"0.00\",\"tax_total\":\"0.00\",\"grand_total\":\"0.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T18:14:23.000000Z\",\"updated_at\":\"2026-12-16T18:30:25.000000Z\",\"deleted_at\":null}}','2026-12-17 13:00:25','2026-12-16 13:00:25','2026-12-16 13:00:25'),('01a2801e-bf91-7ec4-a372-a86e5cb10cde','q-send-daa05f2e-ccc8-4cc2-b6b9-42c992022169','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations/01a28010-046c-7926-bb8a-63f7c1d7e8ec/send','e72e11cf1625596da72e24224849d346bd9873a80e994116773423f063617d84',200,'{\"data\":{\"id\":\"01a28010-046c-7926-bb8a-63f7c1d7e8ec\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0001\",\"revision_no\":6,\"lead_id\":\"01a27fe9-ab8f-724d-b095-bba458561d89\",\"customer_id\":null,\"agent_id\":null,\"package_id\":null,\"title\":\"Goa Custom Package\",\"destinations_route\":\"Goa\",\"cover_photo_url\":\"https:\\/\\/images.unsplash.com\\/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1400&q=80\",\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-23T00:00:00.000000Z\",\"status\":\"sent\",\"travel_start\":\"2026-12-28T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":1,\"children\":0,\"infants\":0},\"subtotal\":\"0.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"0.00\",\"tax_total\":\"0.00\",\"grand_total\":\"0.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"Standard booking & cancellation terms apply.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-16T18:14:23.000000Z\",\"updated_at\":\"2026-12-16T18:30:25.000000Z\",\"deleted_at\":null}}','2026-12-17 13:00:28','2026-12-16 13:00:28','2026-12-16 13:00:28'),('01a28039-9137-7543-9de3-37fc6de75abe','agent-73b120f5-3170-4404-ba87-09173f5b91e6','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/agents','78659f12fc6d73537fb1f0b1c7b0af152c75000b91efd7ea86e3fad2a3b795e2',201,'{\"data\":{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-QA-01\",\"legal_name\":\"QA Partner Travels Pvt Ltd\",\"trading_name\":\"QA Partner Travels\",\"contact_name\":\"Rohan QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-agent@example.com\",\"city\":null,\"state\":null,\"pin\":null,\"pan\":\"ABCDE1234F\",\"gstin\":\"07ABCDE1234F1Z5\",\"category\":\"corporate\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"150000.00\",\"credit_days\":0,\"kyc_status\":\"pending\",\"status\":\"active\",\"id\":\"01a28039-911d-7937-bdea-89882adbe878\",\"updated_at\":\"2026-12-16T18:59:46.000000Z\",\"created_at\":\"2026-12-16T18:59:46.000000Z\"}}','2026-12-17 13:29:46','2026-12-16 13:29:46','2026-12-16 13:29:46'),('01a28040-fcf3-7a7e-82b2-0557f23d3f28','cust-4f8f83eb-2820-49fa-b683-3cb0b281f515','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/customers','44db2098323a8cba86b469b43ee21c21a2834d27cd9e4d46ab708828778ebcf1',201,'{\"data\":{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"customer_code\":\"CUST-QA-01\",\"name\":\"Aarav QA Customer\",\"mobile\":\"+919876509876\",\"email\":\"aarav.qa@example.com\",\"city\":null,\"state\":null,\"pan\":\"ABCDE9876K\",\"gstin\":null,\"communication_channel\":\"email\",\"notes\":null,\"status\":\"active\",\"id\":\"01a28040-fcdb-7210-917b-2b61e4a535b8\",\"updated_at\":\"2026-12-16T19:07:52.000000Z\",\"created_at\":\"2026-12-16T19:07:52.000000Z\"}}','2026-12-17 13:37:52','2026-12-16 13:37:52','2026-12-16 13:37:52'),('01a28052-e69c-7466-b3c8-a83bd2522a72','vendor-2972a5ee-d9f0-4e5d-b978-55c274d17968','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/vendors','50e018fcf275a96fa6ce7d8dd86944bffa7326bf50cf0433d5c769dee49fd359',201,'{\"data\":{\"id\":\"01a28052-e680-7b33-9ac1-0c654894ae60\",\"vendor_code\":\"VND-QA-01\",\"name\":\"QA Grand Resort & Spa\",\"category\":\"hotel\",\"contact\":\"Vikram QA\",\"mobile\":\"+919876501234\",\"email\":\"qa-vendor@example.com\",\"address\":null,\"gstin\":\"27AABCU9603R1ZM\",\"pan\":\"AABCU9603R\",\"bank_ref_masked\":\"\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u2022\\u20226655\",\"ifsc_masked\":\"HDFC\\u2022\\u2022\\u2022\\u2022234\",\"payment_terms\":\"Net 15\",\"kyc_status\":\"pending\",\"status\":\"active\",\"created_at\":\"2026-12-16T19:27:26+00:00\"}}','2026-12-17 13:57:26','2026-12-16 13:57:26','2026-12-16 13:57:26'),('01a2805c-4f69-7b70-8dbb-c9e75cd8ab68','je-80054791-802f-40b3-afc9-3fba2ae2bd5e','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/journal-entries','bb038b6e444e9d35646562e5a7fc8c18431fb700ff3413e2fb06460041f3f38a',201,'{\"data\":{\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"voucher_type\":\"journal\",\"voucher_date\":\"2026-12-16T00:00:00.000000Z\",\"financial_year_id\":\"01a27fe9-9e9f-72b8-99d0-265f331a9b17\",\"narration\":\"QA Accounting Voucher Test\",\"source_type\":null,\"source_id\":null,\"status\":\"draft\",\"created_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"id\":\"01a2805c-4f41-778d-b7f7-8ab682f6b40b\",\"updated_at\":\"2026-12-16T19:37:42.000000Z\",\"created_at\":\"2026-12-16T19:37:42.000000Z\",\"lines\":[{\"id\":\"01a2805c-4f45-7b7c-ba54-e3b5e94b71e0\",\"journal_entry_id\":\"01a2805c-4f41-778d-b7f7-8ab682f6b40b\",\"account_id\":\"01a27fe9-9ee9-7efd-802b-b88bb06c759f\",\"debit\":\"1000.00\",\"credit\":\"0.00\",\"party_type\":null,\"party_id\":null,\"booking_id\":null,\"tax_code_id\":null,\"created_at\":\"2026-12-16T19:37:42.000000Z\",\"updated_at\":\"2026-12-16T19:37:42.000000Z\",\"account\":{\"id\":\"01a27fe9-9ee9-7efd-802b-b88bb06c759f\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"account_code\":\"1100\",\"name\":\"Cash on Hand\",\"parent_id\":\"01a27fe9-9ee3-7fbe-8a69-4b8e8b6807e7\",\"account_type\":\"asset\",\"normal_balance\":\"debit\",\"is_control\":false,\"is_provisional\":true,\"approval_status\":\"awaiting CA approval\",\"is_active\":true,\"created_at\":\"2026-12-16T17:32:26.000000Z\",\"updated_at\":\"2026-12-16T17:32:26.000000Z\"}},{\"id\":\"01a2805c-4f46-7f74-93d6-6cdc36117636\",\"journal_entry_id\":\"01a2805c-4f41-778d-b7f7-8ab682f6b40b\",\"account_id\":\"01a27fe9-9ef2-7a87-a5c5-6dba961850b5\",\"debit\":\"0.00\",\"credit\":\"500.00\",\"party_type\":null,\"party_id\":null,\"booking_id\":null,\"tax_code_id\":null,\"created_at\":\"2026-12-16T19:37:42.000000Z\",\"updated_at\":\"2026-12-16T19:37:42.000000Z\",\"account\":{\"id\":\"01a27fe9-9ef2-7a87-a5c5-6dba961850b5\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"account_code\":\"1200\",\"name\":\"HDFC Bank Current Account\",\"parent_id\":\"01a27fe9-9ee3-7fbe-8a69-4b8e8b6807e7\",\"account_type\":\"asset\",\"normal_balance\":\"debit\",\"is_control\":false,\"is_provisional\":true,\"approval_status\":\"awaiting CA approval\",\"is_active\":true,\"created_at\":\"2026-12-16T17:32:26.000000Z\",\"updated_at\":\"2026-12-16T17:32:26.000000Z\"}}]}}','2026-12-17 14:07:43','2026-12-16 14:07:43','2026-12-16 14:07:43'),('01a2805c-662f-7306-83de-18a4672107ea','je-post-01a2805c-4f41-778d-b7f7-8ab682f6b40b','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/journal-entries/01a2805c-4f41-778d-b7f7-8ab682f6b40b/post','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',403,'{\"code\":\"FORBIDDEN\",\"message\":\"Maker-checker required: creator cannot post their own manual journal.\",\"field_errors\":{},\"request_id\":\"9c7589a2-c040-4dad-b80c-f27b04664de2\"}','2026-12-17 14:07:48','2026-12-16 14:07:48','2026-12-16 14:07:48'),('01a28066-e1ae-7bce-ab89-21af772b1549','18cc776c-7f76-46e2-907a-85323997fd7c','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/invoices','5689eb1e5e9bb0045614bee8ae7413e0161ad12f02b8e55082755e73751b1495',422,'{\"code\":\"VALIDATION_ERROR\",\"message\":\"The given data was invalid.\",\"field_errors\":{\"customer_id\":[\"The customer id field is required when agent id is not present.\"],\"agent_id\":[\"The agent id field is required when customer id is not present.\"]},\"request_id\":\"1b9da178-9a7f-40be-aa1b-e74ec5831351\"}','2026-12-17 14:19:15','2026-12-16 14:19:15','2026-12-16 14:19:15'),('01a28067-445f-7c41-90e6-bbeb64322a01','27e6d2f9-aeb3-4b9f-8a2e-44f9babe82da','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/invoices/01a28019-0589-7262-9ac5-8729e769ff0e/post','e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',200,'{\"data\":{\"id\":\"01a28019-0589-7262-9ac5-8729e769ff0e\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"invoice_no\":\"JT\\/INV\\/26-27\\/0001\",\"invoice_type\":\"tax_invoice\",\"invoice_date\":\"2026-12-16T00:00:00.000000Z\",\"customer_id\":null,\"agent_id\":null,\"booking_id\":\"01a2800e-b102-71c2-b8d7-4a7af83c1ab4\",\"place_of_supply\":\"27\",\"taxable_total\":\"5000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"5000.00\",\"due_date\":null,\"status\":\"posted\",\"journal_entry_id\":\"01a28067-4421-7e45-b4c6-6c3df86211dd\",\"posted_at\":\"2026-12-16T19:49:41.000000Z\",\"created_at\":\"2026-12-16T18:24:13.000000Z\",\"updated_at\":\"2026-12-16T19:49:41.000000Z\",\"items\":[{\"id\":\"01a28019-0590-7d58-9ac0-d48411d56286\",\"invoice_id\":\"01a28019-0589-7262-9ac5-8729e769ff0e\",\"description\":\"Booking JT\\/BK\\/26-27\\/0001\",\"sac\":\"998552\",\"qty\":\"1.00\",\"rate\":\"5000.00\",\"taxable_value\":\"5000.00\",\"tax_code_id\":\"01a27fe9-9f65-78b8-91e7-e49cedec12e1\",\"cgst\":\"0.00\",\"sgst\":\"0.00\",\"igst\":\"0.00\",\"cess\":\"0.00\",\"total\":\"5000.00\",\"created_at\":\"2026-12-16T18:24:13.000000Z\",\"updated_at\":\"2026-12-16T18:24:13.000000Z\"}]}}','2026-12-17 14:19:41','2026-12-16 14:19:41','2026-12-16 14:19:41'),('01a280a7-ccad-7ba9-932a-b655a92590e4','q-accept-dc78cbf8-812c-4c35-971e-94b6c0279b4f','01a27fe9-a386-7045-8e99-750f02bf370c','POST','api/v1/quotations/01a28002-6807-7ab8-b09d-a5fc5b05d741/accept','44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a',200,'{\"data\":{\"id\":\"01a28002-6807-7ab8-b09d-a5fc5b05d741\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/QRY\\/105394\",\"revision_no\":3,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27fe9-a9de-7c04-86a3-24e3533d70ff\",\"title\":\"Kashmir Deluxe 4 Night \\/ 5 Days Package\",\"destinations_route\":\"Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-16T00:00:00.000000Z\",\"valid_until\":\"2026-12-26T00:00:00.000000Z\",\"status\":\"accepted\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":\"2A\\/0C\\/0I\",\"subtotal\":\"26976.19\",\"discount_total\":\"0.00\",\"taxable_total\":\"26976.19\",\"tax_total\":\"1348.81\",\"grand_total\":\"28325.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"5026.19\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":\"Complimentary Shikara Ride for B2B Partner Bookings\",\"terms\":\"50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 \\/ Check-out 11:00.\",\"inclusions\":\"4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\\nPrivate Sedan AC Transfers & Sightseeing\\n1 Hour Shikara Ride on Dal Lake\\nAll Toll, Parking & Driver Allowance\",\"exclusions\":\"Airfare \\/ Train Tickets unless added\\nGulmarg Gondola Phase 1 & 2 Tickets\\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\\nPersonal expenses, heater charges & tips\",\"payment_schedule\":null,\"cancellation_policy\":\"30+ days prior: 15% retention\\n15-29 days prior: 40% retention\\nWithin 14 days \\/ No-show: 100% non-refundable\",\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":\"2026-12-16T21:00:10.000000Z\",\"accepted_revision\":3,\"created_at\":\"2026-12-16T17:59:31.000000Z\",\"updated_at\":\"2026-12-16T21:00:10.000000Z\",\"deleted_at\":null}}','2026-12-17 15:30:10','2026-12-16 15:30:10','2026-12-16 15:30:10'),('01a2856e-f1e9-7316-9c56-8f3478def4ae','quote-c18c0217-cf55-4187-9383-048a5a1d8825','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations','5b5607f7cd9ae459b22333090a9b8000b23385c1cf4ed5283fb9545e02c065d9',422,'{\"code\":\"VALIDATION_ERROR\",\"message\":\"The given data was invalid.\",\"field_errors\":{\"issue_date\":[\"The issue date field is required.\"]},\"request_id\":\"b9f82abe-f0ae-4736-91ff-f8d77064cc1a\"}','2026-12-18 13:46:10','2026-12-17 13:46:10','2026-12-17 13:46:10'),('01a2856f-1077-7014-bb73-0e7ba71db848','quote-6622052a-989b-4f2a-9a17-d32baebd37c3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations','f87f294d5d89a1b2aa519f8c312e31eddd6c2e3a9424017c8e5f23693f8d831d',422,'{\"code\":\"VALIDATION_ERROR\",\"message\":\"The given data was invalid.\",\"field_errors\":{\"issue_date\":[\"The issue date field is required.\"]},\"request_id\":\"03980c09-ed4b-42cc-90c8-29c20a4a73e5\"}','2026-12-18 13:46:18','2026-12-17 13:46:18','2026-12-17 13:46:18'),('01a28572-07f7-7ac0-bcc7-1dd88bb3193e','quote-3e5f8345-4fe7-45cf-a8bf-e6bf1b54ec3a','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','POST','api/v1/quotations','d9ba35bc2bb8eb8487a7e52a59cd7dd980f527fe427a87f5feeda427e5a1b1ab',201,'{\"data\":{\"id\":\"01a28572-07ce-737c-a3d2-f0d7f63ef774\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"quotation_no\":\"JT\\/QT\\/26-27\\/0002\",\"revision_no\":1,\"lead_id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"customer_id\":null,\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"package_id\":\"01a27ff9-e223-7b8d-a31b-9e9d79eacd83\",\"title\":\"goa-loyal\",\"destinations_route\":\"Jammu and Kashmir\",\"cover_photo_url\":null,\"issue_date\":\"2026-12-18T00:00:00.000000Z\",\"valid_until\":\"2026-12-25T00:00:00.000000Z\",\"status\":\"draft\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"pax_snapshot\":{\"adults\":2,\"children\":0,\"infants\":0},\"subtotal\":\"30000.00\",\"discount_total\":\"0.00\",\"taxable_total\":\"30000.00\",\"tax_total\":\"0.00\",\"grand_total\":\"30000.00\",\"pricing_mode\":\"total\",\"gst_mode\":\"on_total\",\"base_markup_percent\":\"0.00\",\"extra_markup\":\"0.00\",\"cgst_percent\":\"0.00\",\"sgst_percent\":\"0.00\",\"igst_percent\":\"5.00\",\"tcs_percent\":\"0.00\",\"currency\":\"INR\",\"selected_option\":1,\"early_bird_offer\":null,\"terms\":\"50% advance on confirmation; balance 7 days prior to departure.\",\"inclusions\":null,\"exclusions\":null,\"payment_schedule\":null,\"cancellation_policy\":null,\"prepared_by\":\"01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3\",\"approver_id\":null,\"accepted_at\":null,\"accepted_revision\":null,\"created_at\":\"2026-12-17T19:19:32.000000Z\",\"updated_at\":\"2026-12-17T19:19:32.000000Z\",\"deleted_at\":null,\"items\":[{\"id\":\"01a28572-07d2-7edd-8c12-cbb034fc0a98\",\"quotation_id\":\"01a28572-07ce-737c-a3d2-f0d7f63ef774\",\"day_no\":1,\"event_date\":null,\"hotel_option\":0,\"service_type\":\"Full Package\",\"description\":\"Jammu and Kashmir (2A\\/0C)\",\"qty\":\"1.00\",\"unit_rate\":\"30000.00\",\"net_cost\":\"30000.00\",\"markup_percent\":\"0.00\",\"meal_plan\":null,\"room_type\":null,\"star_rating\":null,\"check_in\":null,\"check_out\":null,\"start_time\":null,\"end_time\":null,\"notes\":null,\"discount\":\"0.00\",\"taxable_value\":\"30000.00\",\"tax_code_id\":null,\"tax_amount\":\"0.00\",\"total\":\"30000.00\",\"cost_snapshot\":\"0.00\",\"created_at\":\"2026-12-17T19:19:32.000000Z\",\"updated_at\":\"2026-12-17T19:19:32.000000Z\"}],\"lead\":{\"id\":\"01a27fe9-aa53-7af5-996c-9e9868d7216d\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"lead_no\":\"JT\\/LD\\/QRY\\/105394\",\"lead_type\":\"B2B\",\"agent_id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"customer_id\":null,\"source_id\":\"01a27fe9-9acd-7770-b5c7-6a8d317d93de\",\"external_lead_id\":null,\"campaign\":null,\"utm_source\":null,\"utm_medium\":null,\"utm_campaign\":null,\"salutation\":\"Mr.\",\"contact_name\":\"Mahesh Kumar Raghava\",\"mobile\":\"+919888664564\",\"email\":\"mahesh@53takeoff.in\",\"destination_name\":\"Jammu and Kashmir\",\"travel_month\":\"December\",\"travel_start\":\"2026-12-26T00:00:00.000000Z\",\"travel_end\":\"2026-12-30T00:00:00.000000Z\",\"adults\":2,\"children\":0,\"infants\":0,\"rooms\":null,\"hotel_category\":null,\"transport\":null,\"service_type\":\"Full Package\",\"budget\":\"30000.00\",\"special_requirements\":\"Srinagar + Pahalgam + Gulmarg deluxe hotels with Sedan cab & Shikara ride.\",\"priority\":\"high\",\"status\":\"converted\",\"owner_user_id\":\"01a27fe9-a386-7045-8e99-750f02bf370c\",\"team\":null,\"next_followup_at\":null,\"lost_reason\":null,\"raw_payload\":null,\"version\":10,\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-17T19:16:32.000000Z\",\"deleted_at\":null},\"customer\":null,\"agent\":{\"id\":\"01a27fe9-a99e-7fb6-a1bc-b9a6935d946d\",\"company_id\":\"01a27fe9-9079-7bc2-8dec-dc66361d4a78\",\"agent_code\":\"AGT-DEMO-02\",\"legal_name\":\"53 Take Off Pvt Ltd\",\"trading_name\":\"53 Take Off Pvt Ltd\",\"contact_name\":\"Mahesh Kumar Raghava\",\"mobile\":\"+919888664564\",\"email\":\"ops@53takeoff.in\",\"address\":null,\"city\":null,\"state\":null,\"pin\":null,\"pan\":null,\"gstin\":\"08AABCU9603R1ZM\",\"category\":\"retail\",\"negotiated_rate\":\"0.00\",\"commission\":\"0.00\",\"credit_limit\":\"400000.00\",\"credit_days\":15,\"kyc_status\":\"approved\",\"status\":\"active\",\"created_at\":\"2026-12-16T17:32:29.000000Z\",\"updated_at\":\"2026-12-16T19:06:31.000000Z\",\"deleted_at\":null}}}','2026-12-18 13:49:32','2026-12-17 13:49:32','2026-12-17 13:49:32');
/*!40000 ALTER TABLE `idempotency_keys` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `integration_events`
--

DROP TABLE IF EXISTS `integration_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `integration_events` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `provider` varchar(40) NOT NULL,
  `event_type` varchar(60) NOT NULL,
  `provider_ref` varchar(120) NOT NULL,
  `payload_hash` varchar(64) NOT NULL,
  `processed_at` timestamp NULL DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'processed',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `integration_events_provider_ref_unique` (`provider_ref`),
  KEY `integration_events_company_id_index` (`company_id`),
  KEY `integration_events_provider_index` (`provider`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `integration_events`
--

LOCK TABLES `integration_events` WRITE;
/*!40000 ALTER TABLE `integration_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `integration_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoice_items`
--

DROP TABLE IF EXISTS `invoice_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `invoice_items` (
  `id` char(36) NOT NULL,
  `invoice_id` char(36) NOT NULL,
  `description` varchar(255) NOT NULL,
  `sac` varchar(16) NOT NULL,
  `qty` decimal(10,2) NOT NULL DEFAULT 1.00,
  `rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `taxable_value` decimal(14,2) NOT NULL DEFAULT 0.00,
  `tax_code_id` char(36) NOT NULL,
  `cgst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `sgst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `igst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `cess` decimal(14,2) NOT NULL DEFAULT 0.00,
  `total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `invoice_items_invoice_id_foreign` (`invoice_id`),
  KEY `invoice_items_tax_code_id_foreign` (`tax_code_id`),
  CONSTRAINT `invoice_items_invoice_id_foreign` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE,
  CONSTRAINT `invoice_items_tax_code_id_foreign` FOREIGN KEY (`tax_code_id`) REFERENCES `tax_codes` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoice_items`
--

LOCK TABLES `invoice_items` WRITE;
/*!40000 ALTER TABLE `invoice_items` DISABLE KEYS */;
INSERT INTO `invoice_items` VALUES ('01a28019-0590-7d58-9ac0-d48411d56286','01a28019-0589-7262-9ac5-8729e769ff0e','Booking JT/BK/26-27/0001','998552',1.00,5000.00,5000.00,'01a27fe9-9f65-78b8-91e7-e49cedec12e1',0.00,0.00,0.00,0.00,5000.00,'2026-12-16 12:54:13','2026-12-16 12:54:13'),('01a2801d-a510-79e7-9729-b6021fb30593','01a2801d-a508-7420-bd4f-97adaab290fa','Booking JT/BK/B2B/0001','998552',1.00,126000.00,126000.00,'01a27fe9-9f65-78b8-91e7-e49cedec12e1',0.00,0.00,0.00,0.00,126000.00,'2026-12-16 12:59:16','2026-12-16 12:59:16'),('01a2801e-3d6e-7b3f-afa0-e9aec488ecda','01a2801e-3d65-7902-a053-d189e723a33a','Booking JT/BK/QRY/105394','998552',1.00,28325.00,28325.00,'01a27fe9-9f65-78b8-91e7-e49cedec12e1',0.00,0.00,0.00,0.00,28325.00,'2026-12-16 12:59:55','2026-12-16 12:59:55');
/*!40000 ALTER TABLE `invoice_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoices`
--

DROP TABLE IF EXISTS `invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `invoices` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `invoice_no` varchar(40) DEFAULT NULL,
  `invoice_type` varchar(20) NOT NULL DEFAULT 'tax_invoice',
  `invoice_date` date NOT NULL,
  `customer_id` char(36) DEFAULT NULL,
  `agent_id` char(36) DEFAULT NULL,
  `booking_id` char(36) DEFAULT NULL,
  `place_of_supply` varchar(2) NOT NULL,
  `taxable_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `tax_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `grand_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `due_date` date DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'draft',
  `journal_entry_id` char(36) DEFAULT NULL,
  `posted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `invoices_company_id_invoice_no_unique` (`company_id`,`invoice_no`),
  KEY `invoices_customer_id_foreign` (`customer_id`),
  KEY `invoices_agent_id_foreign` (`agent_id`),
  KEY `invoices_booking_id_foreign` (`booking_id`),
  KEY `invoices_company_id_status_invoice_date_index` (`company_id`,`status`,`invoice_date`),
  KEY `invoices_journal_entry_id_index` (`journal_entry_id`),
  KEY `idx_invoices_due_status` (`due_date`,`status`),
  CONSTRAINT `invoices_agent_id_foreign` FOREIGN KEY (`agent_id`) REFERENCES `agents` (`id`),
  CONSTRAINT `invoices_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`),
  CONSTRAINT `invoices_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `invoices_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoices`
--

LOCK TABLES `invoices` WRITE;
/*!40000 ALTER TABLE `invoices` DISABLE KEYS */;
INSERT INTO `invoices` VALUES ('01a27fe9-a635-7599-bb6e-300e53a58064','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/INV/B2B/0001','tax_invoice','2026-12-14',NULL,'01a27fe9-a53b-7c35-a528-e849a82a390e','01a27fe9-a628-78e5-a578-7f95a8d9800e','27',120000.00,6000.00,126000.00,'2026-12-29','partially_paid',NULL,'2026-12-14 12:02:28','2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a27fe9-aaad-7178-84b9-80f1c525b845','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/INV/QRY/105394','tax_invoice','2026-12-15',NULL,'01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9','08',26976.19,1348.81,28325.00,'2026-12-30','posted',NULL,'2026-12-15 12:02:29','2026-12-16 12:02:29','2026-12-16 14:25:30'),('01a28019-0589-7262-9ac5-8729e769ff0e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/INV/26-27/0001','tax_invoice','2026-12-16',NULL,NULL,'01a2800e-b102-71c2-b8d7-4a7af83c1ab4','27',5000.00,0.00,5000.00,NULL,'posted','01a28067-4421-7e45-b4c6-6c3df86211dd','2026-12-16 14:19:41','2026-12-16 12:54:13','2026-12-16 14:19:41'),('01a2801d-a508-7420-bd4f-97adaab290fa','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'tax_invoice','2026-12-16',NULL,'01a27fe9-a53b-7c35-a528-e849a82a390e','01a27fe9-a628-78e5-a578-7f95a8d9800e','27',126000.00,0.00,126000.00,NULL,'draft',NULL,NULL,'2026-12-16 12:59:16','2026-12-16 12:59:16'),('01a2801e-3d65-7902-a053-d189e723a33a','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'tax_invoice','2026-12-16',NULL,'01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9','27',28325.00,0.00,28325.00,NULL,'draft',NULL,NULL,'2026-12-16 12:59:55','2026-12-16 12:59:55');
/*!40000 ALTER TABLE `invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `itinerary_library_items`
--

DROP TABLE IF EXISTS `itinerary_library_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `itinerary_library_items` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `section_type` varchar(40) NOT NULL,
  `destination_name` varchar(120) DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `default_net_cost` decimal(14,2) NOT NULL DEFAULT 0.00,
  `default_markup_percent` decimal(8,2) NOT NULL DEFAULT 0.00,
  `meal_plan` varchar(40) DEFAULT NULL,
  `room_type` varchar(100) DEFAULT NULL,
  `star_rating` tinyint(3) unsigned DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `itinerary_library_items_company_id_section_type_is_active_index` (`company_id`,`section_type`,`is_active`),
  CONSTRAINT `itinerary_library_items_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `itinerary_library_items`
--

LOCK TABLES `itinerary_library_items` WRITE;
/*!40000 ALTER TABLE `itinerary_library_items` DISABLE KEYS */;
INSERT INTO `itinerary_library_items` VALUES ('01a27fe9-a9c0-70e5-87e3-f2d411370bdd','01a27fe9-9079-7bc2-8dec-dc66361d4a78','DayItinerary','Pahalgam','Srinagar - Pahalgam Transfer','Arrive at Srinagar Airport, transfer to Pahalgam (Valley of Shepherds). On the way visit Saffron fields, Cricket Bat Factory & Apple Garden. Overnight at hotel in Pahalgam.',0.00,0.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9c2-769b-9ad4-265027461986','01a27fe9-9079-7bc2-8dec-dc66361d4a78','DayItinerary','Srinagar','Pahalgam - Srinagar Transfer','After breakfast leave Pahalgam and drive to Srinagar. Check-in, visit Shankaracharya Temple, Mughal Gardens & Dal Lake Boulevard. Overnight stay in Srinagar.',0.00,0.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9c4-79f7-866e-ea936e1948e7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','DayItinerary','Gulmarg','Gulmarg Day Excursion & Gondola','Drive through pine forests to Gulmarg (Meadow of Flowers). Enjoy Gondola Phase 1 cable car ride to Kungdoor & optional Phase 2 Apharwat peak before evening return to Srinagar.',0.00,0.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9c7-7c08-87bc-2cfce8232c24','01a27fe9-9079-7bc2-8dec-dc66361d4a78','DayItinerary','Sonmarg','Gulmarg Transfer to Sonmarg','After breakfast, check out and drive to Sonmarg (Meadow of Gold) along Sindh River. Optional pony ride up to Thajiwas Glacier. Evening return to Srinagar.',0.00,0.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9c9-7abc-a542-6cfcdb685663','01a27fe9-9079-7bc2-8dec-dc66361d4a78','DayItinerary','Srinagar','Srinagar Airport Departure Drop','After morning breakfast check out from hotel/houseboat and drop at Srinagar Airport with unforgettable memories of Paradise on Earth.',0.00,0.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9cb-754b-957d-be7bc58bba15','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Activity','Pahalgam','ABC Pahalgam Sightseeing','Aru Valley, Betaab Valley & Chandanwari sightseeing by Local Union Cab. Vehicle waits 1 Hr at each point covering 3 valleys in ~3.5 Hrs.',2350.00,0.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9cd-7051-89a1-a615f09fad3c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Activity','Srinagar','1 Hr. Shikara Ride (1 Boat)','Evening serene 1 Hour Shikara boat cruise on Dal Lake passing floating gardens, Char Chinar and Meena Bazaar.',500.00,0.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9cf-7083-bb92-c51576571fd2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Activity','Gulmarg','Gulmarg Gondola Phase 1 Tickets (2 Pax)','Confirmed pre-booked Gulmarg Gondola Phase 1 Cable Car boarding tickets (Kongdori Station).',1620.00,10.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9d1-71a5-83ac-fe3825f56dff','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Accommodation','Pahalgam','Pahalgam Retreat','Riverside Deluxe Room accommodation with breakfast and dinner (MAP).',3200.00,0.00,'MAP','Deluxe',3,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9d3-73c6-a506-f780ebe1cc55','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Accommodation','Srinagar','Elaf Residency','Boutique city & Dal Lake access stay in Deluxe Double Room on MAP basis.',2800.00,0.00,'MAP','Deluxe',3,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9d5-75b2-bb6b-696fa13c0658','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Transportation','Jammu and Kashmir','Sedan','Private AC Dzire / Etios cab for full-day transfers and sightseeing (Heater on request).',1500.00,0.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9d7-72d9-93de-d001b3f6210f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Meal','Srinagar','Traditional Kashmiri Wazwan Dinner','Curated multi-course authentic Kashmiri Wazwan dinner platter for 2 guests.',1400.00,15.00,'Dinner',NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9d9-724d-b8af-2ab73b55041f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Insurance','Domestic','Comprehensive Travel Shield (Per Trip)','Medical emergency, baggage delay & trip cancellation cover across India.',350.00,10.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-a9db-72f5-a649-381b4383bfe2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Flight','Srinagar','DEL - SXR Return Economy Airfare','Non-stop IndiGo / Vistara return sector flights with 15kg check-in baggage.',11500.00,5.00,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29');
/*!40000 ALTER TABLE `itinerary_library_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) unsigned NOT NULL,
  `reserved_at` int(10) unsigned DEFAULT NULL,
  `available_at` int(10) unsigned NOT NULL,
  `created_at` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
INSERT INTO `jobs` VALUES (1,'default','{\"uuid\":\"f6cda225-43c6-45d7-bcee-562ce7accd0c\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a27fff-afe3-720c-8144-be39d97541d5\\\";}\",\"batchId\":null},\"createdAt\":1797443792,\"delay\":null}',0,NULL,1797443792,1797443792),(2,'default','{\"uuid\":\"2ac7f372-83e1-4377-b41a-f94601b3027a\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a27fff-b4eb-77df-ba45-c7cff5011a2f\\\";}\",\"batchId\":null},\"createdAt\":1797443794,\"delay\":null}',0,NULL,1797443794,1797443794),(3,'default','{\"uuid\":\"45ab6e8e-55f6-4591-af26-1a63a2acb251\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28002-2754-7e4d-b255-5b7719ad052a\\\";}\",\"batchId\":null},\"createdAt\":1797443954,\"delay\":null}',0,NULL,1797443954,1797443954),(4,'default','{\"uuid\":\"dc5a4283-feae-4321-9d76-201ee2f9f379\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28002-2ddd-75ef-a13a-f37860139db1\\\";}\",\"batchId\":null},\"createdAt\":1797443956,\"delay\":null}',0,NULL,1797443956,1797443956),(5,'default','{\"uuid\":\"54851b14-c9f6-4aa8-8cc0-c74be76eb26d\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28002-3103-7b53-87cd-9dff237450bc\\\";}\",\"batchId\":null},\"createdAt\":1797443957,\"delay\":null}',0,NULL,1797443957,1797443957),(6,'default','{\"uuid\":\"ffde7b80-d4ed-4f9a-8d1e-14b112d97a73\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28002-9dda-7697-858d-2ee4b1f52393\\\";}\",\"batchId\":null},\"createdAt\":1797443984,\"delay\":null}',0,NULL,1797443984,1797443984),(7,'default','{\"uuid\":\"80674803-e8c4-402d-b24e-b93238d510f0\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28002-a43e-784d-8fce-390dbcfeb33a\\\";}\",\"batchId\":null},\"createdAt\":1797443986,\"delay\":null}',0,NULL,1797443986,1797443986),(8,'default','{\"uuid\":\"3c54ae3f-4763-49ab-8c94-bb3ac958f036\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28003-db35-71e3-9def-468ecc95c2db\\\";}\",\"batchId\":null},\"createdAt\":1797444066,\"delay\":null}',0,NULL,1797444066,1797444066),(9,'default','{\"uuid\":\"4fb867d4-dd89-4e7f-b674-3e7ee0eda335\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28003-df8f-7066-8711-0bad218b64ae\\\";}\",\"batchId\":null},\"createdAt\":1797444067,\"delay\":null}',0,NULL,1797444067,1797444067),(10,'default','{\"uuid\":\"eaa573fb-73d9-43c4-b302-86c7c43a8631\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28004-052b-7483-a69f-10c15028bc7e\\\";}\",\"batchId\":null},\"createdAt\":1797444076,\"delay\":null}',0,NULL,1797444076,1797444076),(11,'default','{\"uuid\":\"6d0db88e-049c-40fc-9bd4-c328e461ec63\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28005-2779-7fd7-aeb2-182512f471c0\\\";}\",\"batchId\":null},\"createdAt\":1797444151,\"delay\":null}',0,NULL,1797444151,1797444151),(12,'default','{\"uuid\":\"124c8f07-947a-4d01-aad3-cce3e01113de\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28005-2d4c-72f9-aa99-fe99e56064b5\\\";}\",\"batchId\":null},\"createdAt\":1797444152,\"delay\":null}',0,NULL,1797444152,1797444152),(13,'default','{\"uuid\":\"628c6b5a-6a0f-4f9c-8ccc-9be4c4f19a74\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a2800e-75bf-73ca-b740-8294491d0ae7\\\";}\",\"batchId\":null},\"createdAt\":1797444761,\"delay\":null}',0,NULL,1797444761,1797444761),(14,'default','{\"uuid\":\"2494e2a1-efb9-4f50-9473-e77b19b4b6d2\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a2801e-b280-70c4-8aef-af5e716e5991\\\";}\",\"batchId\":null},\"createdAt\":1797445825,\"delay\":null}',0,NULL,1797445825,1797445825),(15,'default','{\"uuid\":\"325d1138-6c7c-446c-b520-e7c1dace1980\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a2801e-bf5e-7ba5-b82a-809b7e9d95e4\\\";}\",\"batchId\":null},\"createdAt\":1797445828,\"delay\":null}',0,NULL,1797445828,1797445828),(16,'default','{\"uuid\":\"255d2ea3-ddd3-47ea-a997-39f73ca0a1e8\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28041-ed07-7420-bffb-25b7142d9eb3\\\";}\",\"batchId\":null},\"createdAt\":1797448133,\"delay\":null}',0,NULL,1797448133,1797448133),(17,'default','{\"uuid\":\"f1661ef4-b9d6-46b1-b23a-302a9f8d9473\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a2806e-b0af-77b2-ae2a-7604e606d9ed\\\";}\",\"batchId\":null},\"createdAt\":1797451067,\"delay\":null}',0,NULL,1797451067,1797451067),(18,'default','{\"uuid\":\"c60e389d-ca9c-4d65-8308-f7622385be0a\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28086-588e-774f-bcfe-a28408807efc\\\";}\",\"batchId\":null},\"createdAt\":1797452617,\"delay\":null}',0,NULL,1797452617,1797452617),(19,'default','{\"uuid\":\"2830e30c-e337-4384-b7b1-6f69e9d8cfe0\",\"displayName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":3,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":\"10,60,300\",\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"App\\\\Jobs\\\\DispatchMessageJob\",\"command\":\"O:27:\\\"App\\\\Jobs\\\\DispatchMessageJob\\\":1:{s:15:\\\"messageRecordId\\\";s:36:\\\"01a28087-9057-7f5c-9646-bdd0b3dba2d8\\\";}\",\"batchId\":null},\"createdAt\":1797452697,\"delay\":null}',0,NULL,1797452697,1797452697);
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `journal_entries`
--

DROP TABLE IF EXISTS `journal_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `journal_entries` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `voucher_no` varchar(40) DEFAULT NULL,
  `voucher_type` varchar(20) NOT NULL,
  `voucher_date` date NOT NULL,
  `financial_year_id` char(36) NOT NULL,
  `narration` text NOT NULL,
  `source_type` varchar(60) DEFAULT NULL,
  `source_id` char(36) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'draft',
  `created_by` char(36) NOT NULL,
  `posted_by` char(36) DEFAULT NULL,
  `posted_at` timestamp NULL DEFAULT NULL,
  `reversal_of` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `journal_entries_voucher_no_unique` (`voucher_no`),
  KEY `journal_entries_financial_year_id_foreign` (`financial_year_id`),
  KEY `journal_entries_created_by_foreign` (`created_by`),
  KEY `journal_entries_posted_by_foreign` (`posted_by`),
  KEY `journal_entries_company_id_voucher_date_status_index` (`company_id`,`voucher_date`,`status`),
  KEY `journal_entries_reversal_of_index` (`reversal_of`),
  CONSTRAINT `journal_entries_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `journal_entries_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  CONSTRAINT `journal_entries_financial_year_id_foreign` FOREIGN KEY (`financial_year_id`) REFERENCES `financial_years` (`id`),
  CONSTRAINT `journal_entries_posted_by_foreign` FOREIGN KEY (`posted_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `journal_entries`
--

LOCK TABLES `journal_entries` WRITE;
/*!40000 ALTER TABLE `journal_entries` DISABLE KEYS */;
INSERT INTO `journal_entries` VALUES ('01a27fe9-abd1-71f3-975a-6d9f0e5b064f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/JE/105394','receipt','2026-12-15','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Advance NEFT received from 53 Take Off Pvt Ltd against JT/BK/QRY/105394','booking','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9','posted','01a27fe9-a466-7049-a2bf-46afc2d492fb','01a27fe9-a466-7049-a2bf-46afc2d492fb','2026-12-15 12:02:30',NULL,'2026-12-16 12:02:30','2026-12-16 12:02:30'),('01a2805c-4f41-778d-b7f7-8ab682f6b40b','01a27fe9-9079-7bc2-8dec-dc66361d4a78',NULL,'journal','2026-12-16','01a27fe9-9e9f-72b8-99d0-265f331a9b17','QA Accounting Voucher Test',NULL,NULL,'draft','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,'2026-12-16 14:07:42','2026-12-16 14:07:42'),('01a28067-4421-7e45-b4c6-6c3df86211dd','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/VCH/26-27/0003','sales','2026-12-16','01a27fe9-9e9f-72b8-99d0-265f331a9b17','Sales Invoice JT/INV/26-27/0001','invoice','01a28019-0589-7262-9ac5-8729e769ff0e','posted','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 14:19:41',NULL,'2026-12-16 14:19:41','2026-12-16 14:19:41');
/*!40000 ALTER TABLE `journal_entries` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER prevent_posted_journal_update
                BEFORE UPDATE ON journal_entries
                FOR EACH ROW
                IF OLD.status = 'posted' THEN
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Posted journal entries are immutable';
                END IF */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER prevent_posted_journal_delete
                BEFORE DELETE ON journal_entries
                FOR EACH ROW
                IF OLD.status = 'posted' THEN
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Posted journal entries are immutable';
                END IF */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `journal_lines`
--

DROP TABLE IF EXISTS `journal_lines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `journal_lines` (
  `id` char(36) NOT NULL,
  `journal_entry_id` char(36) NOT NULL,
  `account_id` char(36) NOT NULL,
  `debit` decimal(14,2) NOT NULL DEFAULT 0.00,
  `credit` decimal(14,2) NOT NULL DEFAULT 0.00,
  `party_type` varchar(40) DEFAULT NULL,
  `party_id` char(36) DEFAULT NULL,
  `booking_id` char(36) DEFAULT NULL,
  `tax_code_id` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `journal_lines_journal_entry_id_foreign` (`journal_entry_id`),
  KEY `journal_lines_booking_id_index` (`booking_id`),
  KEY `idx_jlines_acc_booking` (`account_id`,`booking_id`),
  CONSTRAINT `journal_lines_account_id_foreign` FOREIGN KEY (`account_id`) REFERENCES `accounts` (`id`),
  CONSTRAINT `journal_lines_journal_entry_id_foreign` FOREIGN KEY (`journal_entry_id`) REFERENCES `journal_entries` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `journal_lines`
--

LOCK TABLES `journal_lines` WRITE;
/*!40000 ALTER TABLE `journal_lines` DISABLE KEYS */;
INSERT INTO `journal_lines` VALUES ('01a27fe9-abd4-7774-8e7e-f4c0f7b3b7c0','01a27fe9-abd1-71f3-975a-6d9f0e5b064f','01a27fe9-9ef2-7a87-a5c5-6dba961850b5',15000.00,0.00,NULL,NULL,'01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'2026-12-16 12:02:30','2026-12-16 12:02:30'),('01a27fe9-abd6-7c45-8ba8-4f619e76c51d','01a27fe9-abd1-71f3-975a-6d9f0e5b064f','01a27fe9-9ef9-71e3-8a1b-01a9508ce1d4',0.00,15000.00,'agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'2026-12-16 12:02:30','2026-12-16 12:02:30'),('01a2805c-4f45-7b7c-ba54-e3b5e94b71e0','01a2805c-4f41-778d-b7f7-8ab682f6b40b','01a27fe9-9ee9-7efd-802b-b88bb06c759f',1000.00,0.00,NULL,NULL,NULL,NULL,'2026-12-16 14:07:42','2026-12-16 14:07:42'),('01a2805c-4f46-7f74-93d6-6cdc36117636','01a2805c-4f41-778d-b7f7-8ab682f6b40b','01a27fe9-9ef2-7a87-a5c5-6dba961850b5',0.00,500.00,NULL,NULL,NULL,NULL,'2026-12-16 14:07:42','2026-12-16 14:07:42'),('01a28067-4426-734f-b544-304e79e932e9','01a28067-4421-7e45-b4c6-6c3df86211dd','01a27fe9-9ef9-71e3-8a1b-01a9508ce1d4',5000.00,0.00,'customer',NULL,'01a2800e-b102-71c2-b8d7-4a7af83c1ab4',NULL,'2026-12-16 14:19:41','2026-12-16 14:19:41'),('01a28067-4428-7bbe-9a45-1c02ed4f034e','01a28067-4421-7e45-b4c6-6c3df86211dd','01a27fe9-9f4b-7758-a020-19eb6b11b0ee',0.00,5000.00,NULL,NULL,'01a2800e-b102-71c2-b8d7-4a7af83c1ab4',NULL,'2026-12-16 14:19:41','2026-12-16 14:19:41');
/*!40000 ALTER TABLE `journal_lines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_activities`
--

DROP TABLE IF EXISTS `lead_activities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `lead_activities` (
  `id` char(36) NOT NULL,
  `lead_id` char(36) NOT NULL,
  `actor_id` char(36) DEFAULT NULL,
  `type` varchar(60) NOT NULL,
  `description` text NOT NULL,
  `meta_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`meta_json`)),
  `occurred_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `lead_activities_actor_id_foreign` (`actor_id`),
  KEY `lead_activities_lead_id_occurred_at_index` (`lead_id`,`occurred_at`),
  CONSTRAINT `lead_activities_actor_id_foreign` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `lead_activities_lead_id_foreign` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_activities`
--

LOCK TABLES `lead_activities` WRITE;
/*!40000 ALTER TABLE `lead_activities` DISABLE KEYS */;
INSERT INTO `lead_activities` VALUES ('01a27fe9-aa63-759d-93d5-7be4633d9a60','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-a386-7045-8e99-750f02bf370c','lead.created','Query JT/LD/QRY/105394 created (B2B · Jammu and Kashmir)',NULL,'2026-12-14 14:02:29'),('01a27fe9-aacb-7849-930b-8d8a369e9c13','01a27fe9-aac1-7651-b54d-70952eee1819','01a27fe9-a386-7045-8e99-750f02bf370c','lead.created','Query JT/LD/QRY/105393 created (B2B · Jammu and Kashmir)',NULL,'2026-12-15 14:02:29'),('01a27fe9-ab05-74f9-8598-3831155dbd99','01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc','01a27fe9-a386-7045-8e99-750f02bf370c','lead.created','Query JT/LD/QRY/105392 created (B2C · Jammu and Kashmir)',NULL,'2026-12-16 05:02:29'),('01a27fe9-ab52-7a87-98d3-901348041596','01a27fe9-ab49-78b8-a5bc-3688e124de21','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.created','Query JT/LD/QRY/105391 created (B2C · Kerala)',NULL,'2026-12-16 04:02:29'),('01a27fe9-ab69-77ae-8514-6423f1ba3c1b','01a27fe9-ab63-7c31-9e7b-e859040f9c93','01a27fe9-a386-7045-8e99-750f02bf370c','lead.created','Query JT/LD/QRY/105390 created (B2C · Dubai)',NULL,'2026-12-14 14:02:29'),('01a27fe9-ab71-7953-92b5-2c86c31f8ee1','01a27fe9-ab6c-7b1a-bdca-168dd5028f41','01a27fe9-a386-7045-8e99-750f02bf370c','lead.created','Query JT/LD/QRY/105389 created (B2C · Himachal Pradesh)',NULL,'2026-12-14 18:02:29'),('01a27fe9-ab79-7fae-99dd-819bd3ee2b6e','01a27fe9-ab73-76d0-8e07-8869e1ebfb46','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.created','Query JT/LD/QRY/105388 created (B2B · Bali)',NULL,'2026-12-14 19:02:29'),('01a27fe9-ab82-7e31-b3ff-2f47b6286aa8','01a27fe9-ab7c-77c6-83d7-cf302d781b48','01a27fe9-a386-7045-8e99-750f02bf370c','lead.created','Query JT/LD/QRY/105387 created (B2C · Rajasthan)',NULL,'2026-12-14 18:02:29'),('01a27fe9-ab8c-7953-87bf-7ba3933a08fc','01a27fe9-ab85-744d-a497-08bfce7ffa81','01a27fe9-a386-7045-8e99-750f02bf370c','lead.created','Query JT/LD/QRY/105386 created (B2C · Thailand)',NULL,'2026-12-16 00:02:29'),('01a27fe9-ab95-7dba-b6bd-bed1542a41e9','01a27fe9-ab8f-724d-b095-bba458561d89','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.created','Query JT/LD/QRY/105385 created (B2C · Goa)',NULL,'2026-12-16 05:02:29'),('01a27fff-b003-7839-bdf0-047b3314c3c4','01a27fe9-aac1-7651-b54d-70952eee1819','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/QRY/105393 Rev 1 sent via email',NULL,'2026-12-16 12:26:32'),('01a27fff-b500-7dc2-8422-1e25a7a55317','01a27fe9-aac1-7651-b54d-70952eee1819','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/QRY/105393 Rev 1 sent via whatsapp',NULL,'2026-12-16 12:26:34'),('01a28002-277e-72ed-88ce-1fb163caac9f','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/QRY/105394 Rev 1 sent via email',NULL,'2026-12-16 12:29:14'),('01a28002-2dfc-78e5-b8ee-1e068b2540f9','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/QRY/105394 Rev 1 sent via whatsapp',NULL,'2026-12-16 12:29:16'),('01a28002-3123-7b5c-96c1-9ca048d45d1e','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/QRY/105394 Rev 1 sent via whatsapp',NULL,'2026-12-16 12:29:17'),('01a28002-9dfc-7449-a18d-e92a978a7113','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/QRY/105394 Rev 3 sent via email',NULL,'2026-12-16 12:29:44'),('01a28002-a458-7fce-9352-c55ded1b4181','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/QRY/105394 Rev 3 sent via whatsapp',NULL,'2026-12-16 12:29:46'),('01a28003-db48-7676-b1db-a1b80af81b99','01a27fe9-a72a-7ecc-9ad6-725aa81556e7','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/DEMO/0001 Rev 1 sent via email',NULL,'2026-12-16 12:31:06'),('01a28003-dfa2-72d4-9757-33e0d8cfd93d','01a27fe9-a72a-7ecc-9ad6-725aa81556e7','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/DEMO/0001 Rev 1 sent via whatsapp',NULL,'2026-12-16 12:31:07'),('01a28004-053d-7f3b-bb1c-c4fc6aa42704','01a27fe9-a72a-7ecc-9ad6-725aa81556e7','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/DEMO/0001 Rev 2 sent via email',NULL,'2026-12-16 12:31:16'),('01a28005-2796-78dd-ab01-078c88d0dc27','01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/QRY/105392 Rev 1 sent via email',NULL,'2026-12-16 12:32:31'),('01a28005-2d68-713b-953f-778bbccd7081','01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/QRY/105392 Rev 1 sent via whatsapp',NULL,'2026-12-16 12:32:32'),('01a2800e-75e9-779d-8cd1-e63c88516021','01a27fe9-ab8f-724d-b095-bba458561d89','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/26-27/0001 Rev 5 sent via email',NULL,'2026-12-16 12:42:41'),('01a2801e-b2af-7fce-ac2d-bda34989bf3f','01a27fe9-ab8f-724d-b095-bba458561d89','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/26-27/0001 Rev 6 sent via email',NULL,'2026-12-16 13:00:25'),('01a2801e-bf7d-74ac-a790-d630808548b8','01a27fe9-ab8f-724d-b095-bba458561d89','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','quotation.sent','Quotation JT/QT/26-27/0001 Rev 6 sent via whatsapp',NULL,'2026-12-16 13:00:28'),('01a28154-3555-77a9-8814-103e698314a7','01a28154-3550-7181-924f-97e2e0dc58c7',NULL,'lead.online_captured','Online lead JT/LD/26-27/0001 captured from TravelTriangle','{\"provider\":\"traveltriangle\",\"source\":\"TravelTriangle\",\"external_lead_id\":\"traveltriangle:test-traveltriangle-66109109\",\"campaign\":\"TravelTriangle Test Lead\"}','2026-12-16 18:38:29'),('01a2856f-2628-7aed-b0a9-6f34303961e8','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.status_changed','Query status changed to follow_up',NULL,'2026-12-17 13:46:23'),('01a2856f-2942-7543-9acf-5ceae587df79','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.status_changed','Query status changed to quoted',NULL,'2026-12-17 13:46:24'),('01a2856f-4428-773f-b7cc-3afc62223e1b','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.status_changed','Query status changed to follow_up',NULL,'2026-12-17 13:46:31'),('01a2856f-486b-7c35-ba35-49a197a8d4dc','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.status_changed','Query status changed to converted',NULL,'2026-12-17 13:46:32'),('01a290c3-3025-72b8-82bc-ad34365d5f54','01a28154-3550-7181-924f-97e2e0dc58c7','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','lead.updated','Lead details updated',NULL,'2026-12-19 18:34:00');
/*!40000 ALTER TABLE `lead_activities` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_assignments`
--

DROP TABLE IF EXISTS `lead_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `lead_assignments` (
  `id` char(36) NOT NULL,
  `lead_id` char(36) NOT NULL,
  `assigned_to` char(36) NOT NULL,
  `assigned_by` char(36) DEFAULT NULL,
  `assigned_at` timestamp NULL DEFAULT current_timestamp(),
  `reason` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `lead_assignments_lead_id_foreign` (`lead_id`),
  KEY `lead_assignments_assigned_to_foreign` (`assigned_to`),
  KEY `lead_assignments_assigned_by_foreign` (`assigned_by`),
  CONSTRAINT `lead_assignments_assigned_by_foreign` FOREIGN KEY (`assigned_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `lead_assignments_assigned_to_foreign` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`),
  CONSTRAINT `lead_assignments_lead_id_foreign` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_assignments`
--

LOCK TABLES `lead_assignments` WRITE;
/*!40000 ALTER TABLE `lead_assignments` DISABLE KEYS */;
/*!40000 ALTER TABLE `lead_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_attachments`
--

DROP TABLE IF EXISTS `lead_attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `lead_attachments` (
  `id` char(36) NOT NULL,
  `lead_id` char(36) NOT NULL,
  `file_id` char(36) NOT NULL,
  `category` varchar(60) NOT NULL DEFAULT 'general',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `lead_attachments_lead_id_foreign` (`lead_id`),
  KEY `lead_attachments_file_id_foreign` (`file_id`),
  CONSTRAINT `lead_attachments_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `files` (`id`),
  CONSTRAINT `lead_attachments_lead_id_foreign` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_attachments`
--

LOCK TABLES `lead_attachments` WRITE;
/*!40000 ALTER TABLE `lead_attachments` DISABLE KEYS */;
/*!40000 ALTER TABLE `lead_attachments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_destinations`
--

DROP TABLE IF EXISTS `lead_destinations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `lead_destinations` (
  `id` char(36) NOT NULL,
  `lead_id` char(36) NOT NULL,
  `destination_id` char(36) NOT NULL,
  `nights` smallint(5) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `lead_destinations_lead_id_destination_id_unique` (`lead_id`,`destination_id`),
  KEY `lead_destinations_destination_id_foreign` (`destination_id`),
  CONSTRAINT `lead_destinations_destination_id_foreign` FOREIGN KEY (`destination_id`) REFERENCES `destinations` (`id`),
  CONSTRAINT `lead_destinations_lead_id_foreign` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_destinations`
--

LOCK TABLES `lead_destinations` WRITE;
/*!40000 ALTER TABLE `lead_destinations` DISABLE KEYS */;
INSERT INTO `lead_destinations` VALUES ('01a27fe9-aa5b-7828-8a0d-8f80b20ef4e8','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-a988-71fb-b2a9-483b1cf6c841',NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aac4-7b6c-8cf6-d34c6806e69a','01a27fe9-aac1-7651-b54d-70952eee1819','01a27fe9-a988-71fb-b2a9-483b1cf6c841',NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab00-72f1-a15b-03552a3f611f','01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc','01a27fe9-a988-71fb-b2a9-483b1cf6c841',NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab4e-7fa5-a621-432cc5682655','01a27fe9-ab49-78b8-a5bc-3688e124de21','01a27fe9-a98d-7dae-95b3-e98b2843e76d',NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab66-775c-b22c-524131fee791','01a27fe9-ab63-7c31-9e7b-e859040f9c93','01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab6e-7c93-b4ca-5b5b05fd1ed8','01a27fe9-ab6c-7b1a-bdca-168dd5028f41','01a27fe9-a993-739d-a45f-35800470a97a',NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab76-7b78-a4f5-03178d9a6179','01a27fe9-ab73-76d0-8e07-8869e1ebfb46','01a27fe9-a999-70b8-8a15-afed56a40a32',NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab7e-7fd7-b5eb-30708ae78857','01a27fe9-ab7c-77c6-83d7-cf302d781b48','01a27fe9-a995-7093-ab56-48584490c0d2',NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab88-7178-a822-7a4033438529','01a27fe9-ab85-744d-a497-08bfce7ffa81','01a27fe9-a99a-7c28-9156-143317c1fe4d',NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab92-710e-bb43-f730c4e7d162','01a27fe9-ab8f-724d-b095-bba458561d89','01a27fe9-a991-7960-9cc7-b200bb4db544',NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29');
/*!40000 ALTER TABLE `lead_destinations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_notes`
--

DROP TABLE IF EXISTS `lead_notes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `lead_notes` (
  `id` char(36) NOT NULL,
  `lead_id` char(36) NOT NULL,
  `author_id` char(36) DEFAULT NULL,
  `body` text NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `lead_notes_author_id_foreign` (`author_id`),
  KEY `lead_notes_lead_id_created_at_index` (`lead_id`,`created_at`),
  CONSTRAINT `lead_notes_author_id_foreign` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `lead_notes_lead_id_foreign` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_notes`
--

LOCK TABLES `lead_notes` WRITE;
/*!40000 ALTER TABLE `lead_notes` DISABLE KEYS */;
INSERT INTO `lead_notes` VALUES ('01a27fe9-aa5f-748f-9c7c-ba6946b385ba','01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-a386-7045-8e99-750f02bf370c','Agent confirmed Option 1 (28,325 INR). Advance NEFT received.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aac8-7706-ae83-404ddcc7e7a9','01a27fe9-aac1-7651-b54d-70952eee1819','01a27fe9-a386-7045-8e99-750f02bf370c','Client checking leave dates; follow up tomorrow 11 AM.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab02-7d26-9603-53ae1f3fa22c','01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc','01a27fe9-a386-7045-8e99-750f02bf370c','I will let u know, let me discuss with my husband.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab50-7f68-8db6-c715460e622e','01a27fe9-ab49-78b8-a5bc-3688e124de21','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','Sent package; awaiting flight confirmation.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab67-7fdb-9f54-5b53bda3b98e','01a27fe9-ab63-7c31-9e7b-e859040f9c93','01a27fe9-a386-7045-8e99-750f02bf370c','Call back at 6 PM regarding UAE visa documents.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab70-71b6-ba34-6dc3e9997497','01a27fe9-ab6c-7b1a-bdca-168dd5028f41','01a27fe9-a386-7045-8e99-750f02bf370c','Need cab for 3 days.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab78-7591-85c2-4b7c12cf7566','01a27fe9-ab73-76d0-8e07-8869e1ebfb46','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','Tried calling twice, no response.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab80-7eb4-bec9-615f62aa24f1','01a27fe9-ab7c-77c6-83d7-cf302d781b48','01a27fe9-a386-7045-8e99-750f02bf370c','Postponed due to school exams, reconnect in February.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab8a-7428-b5fe-01f9b8d5056b','01a27fe9-ab85-744d-a497-08bfce7ffa81','01a27fe9-a386-7045-8e99-750f02bf370c','Lost - booked own tickets.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab93-7e04-b026-a59e8a4a7955','01a27fe9-ab8f-724d-b095-bba458561d89','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','Wrong number.','2026-12-16 12:02:29','2026-12-16 12:02:29');
/*!40000 ALTER TABLE `lead_notes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_sources`
--

DROP TABLE IF EXISTS `lead_sources`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `lead_sources` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(80) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `lead_sources_company_id_name_unique` (`company_id`,`name`),
  CONSTRAINT `lead_sources_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_sources`
--

LOCK TABLES `lead_sources` WRITE;
/*!40000 ALTER TABLE `lead_sources` DISABLE KEYS */;
INSERT INTO `lead_sources` VALUES ('01a27fe9-9ac3-7d85-be24-1ec19a0dbeb6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Website',1,'2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9ac6-71a9-bb3d-6d90c1e51a22','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Phone',1,'2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9ac8-7e6e-a783-4d4e9b16ad18','01a27fe9-9079-7bc2-8dec-dc66361d4a78','WhatsApp',1,'2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9acb-7004-85d3-953696f8dbd3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Walk-in',1,'2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9acd-7770-b5c7-6a8d317d93de','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Agent',1,'2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9acf-7e1c-9fae-db9466b97a6e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Campaign',1,'2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a2814c-158e-7e18-9076-802a8922a97e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Google Ads',1,'2026-12-16 18:29:36','2026-12-16 18:29:36'),('01a2814c-1596-75b6-a0d1-eae8af239806','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Facebook',1,'2026-12-16 18:29:36','2026-12-16 18:29:36'),('01a2814c-1599-7ed9-8fdb-2e8408b16452','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Instagram',1,'2026-12-16 18:29:36','2026-12-16 18:29:36'),('01a2814c-159b-7ffb-9d7b-565423be17f3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Justdial',1,'2026-12-16 18:29:36','2026-12-16 18:29:36'),('01a2814c-159d-7dca-b2be-4bf59ac38800','01a27fe9-9079-7bc2-8dec-dc66361d4a78','TravelTriangle',1,'2026-12-16 18:29:36','2026-12-16 18:29:36'),('01a2814c-15a0-7004-ab33-d08ee4398e52','01a27fe9-9079-7bc2-8dec-dc66361d4a78','IndiaMART',1,'2026-12-16 18:29:36','2026-12-16 18:29:36'),('01a2814c-15a2-74f5-a370-249be30a1c9b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Webhook',1,'2026-12-16 18:29:36','2026-12-16 18:29:36');
/*!40000 ALTER TABLE `lead_sources` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lead_webhook_logs`
--

DROP TABLE IF EXISTS `lead_webhook_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `lead_webhook_logs` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `provider` varchar(40) NOT NULL,
  `external_lead_id` varchar(120) DEFAULT NULL,
  `lead_id` char(36) DEFAULT NULL,
  `status` varchar(30) NOT NULL,
  `http_status` smallint(5) unsigned NOT NULL DEFAULT 200,
  `error_message` text DEFAULT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`payload`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `lead_webhook_logs_lead_id_foreign` (`lead_id`),
  KEY `lead_webhook_logs_company_provider_idx` (`company_id`,`provider`,`created_at`),
  CONSTRAINT `lead_webhook_logs_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `lead_webhook_logs_lead_id_foreign` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lead_webhook_logs`
--

LOCK TABLES `lead_webhook_logs` WRITE;
/*!40000 ALTER TABLE `lead_webhook_logs` DISABLE KEYS */;
INSERT INTO `lead_webhook_logs` VALUES ('01a28154-3564-7e1c-b82e-64e0670f167a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','traveltriangle','traveltriangle:test-traveltriangle-66109109','01a28154-3550-7181-924f-97e2e0dc58c7','processed',201,NULL,'{\"external_lead_id\":\"test-traveltriangle-66109109\",\"contact_name\":\"Test Online Traveller\",\"mobile\":\"9876549999\",\"email\":\"test66109109@example.com\",\"destination\":\"Goa\",\"adults\":2,\"campaign\":\"TravelTriangle Test Lead\"}','127.0.0.1','2026-12-16 18:38:29');
/*!40000 ALTER TABLE `lead_webhook_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leads`
--

DROP TABLE IF EXISTS `leads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `leads` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `lead_no` varchar(40) NOT NULL,
  `lead_type` varchar(10) NOT NULL DEFAULT 'B2C',
  `agent_id` char(36) DEFAULT NULL,
  `customer_id` char(36) DEFAULT NULL,
  `source_id` char(36) DEFAULT NULL,
  `external_lead_id` varchar(120) DEFAULT NULL,
  `campaign` varchar(120) DEFAULT NULL,
  `utm_source` varchar(100) DEFAULT NULL,
  `utm_medium` varchar(100) DEFAULT NULL,
  `utm_campaign` varchar(120) DEFAULT NULL,
  `salutation` varchar(20) DEFAULT NULL,
  `contact_name` varchar(180) NOT NULL,
  `mobile` varchar(20) NOT NULL,
  `email` varchar(191) DEFAULT NULL,
  `destination_name` varchar(180) DEFAULT NULL,
  `travel_month` varchar(20) DEFAULT NULL,
  `travel_start` date DEFAULT NULL,
  `travel_end` date DEFAULT NULL,
  `adults` smallint(5) unsigned NOT NULL DEFAULT 1,
  `children` smallint(5) unsigned NOT NULL DEFAULT 0,
  `infants` smallint(5) unsigned NOT NULL DEFAULT 0,
  `rooms` smallint(5) unsigned DEFAULT NULL,
  `hotel_category` varchar(60) DEFAULT NULL,
  `transport` varchar(80) DEFAULT NULL,
  `service_type` varchar(60) DEFAULT NULL,
  `budget` decimal(14,2) DEFAULT NULL,
  `special_requirements` text DEFAULT NULL,
  `priority` varchar(20) NOT NULL DEFAULT 'medium',
  `status` varchar(40) NOT NULL DEFAULT 'new',
  `owner_user_id` char(36) DEFAULT NULL,
  `team` varchar(80) DEFAULT NULL,
  `next_followup_at` timestamp NULL DEFAULT NULL,
  `lost_reason` text DEFAULT NULL,
  `raw_payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`raw_payload`)),
  `version` int(10) unsigned NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `leads_company_id_lead_no_unique` (`company_id`,`lead_no`),
  KEY `leads_agent_id_foreign` (`agent_id`),
  KEY `leads_customer_id_foreign` (`customer_id`),
  KEY `leads_source_id_foreign` (`source_id`),
  KEY `leads_owner_user_id_foreign` (`owner_user_id`),
  KEY `leads_company_id_status_owner_user_id_index` (`company_id`,`status`,`owner_user_id`),
  KEY `leads_mobile_index` (`mobile`),
  KEY `leads_email_index` (`email`),
  KEY `idx_leads_status_owner` (`status`,`owner_user_id`),
  KEY `leads_company_external_lead_idx` (`company_id`,`external_lead_id`),
  CONSTRAINT `leads_agent_id_foreign` FOREIGN KEY (`agent_id`) REFERENCES `agents` (`id`) ON DELETE SET NULL,
  CONSTRAINT `leads_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `leads_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `leads_owner_user_id_foreign` FOREIGN KEY (`owner_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `leads_source_id_foreign` FOREIGN KEY (`source_id`) REFERENCES `lead_sources` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leads`
--

LOCK TABLES `leads` WRITE;
/*!40000 ALTER TABLE `leads` DISABLE KEYS */;
INSERT INTO `leads` VALUES ('01a27fe9-a611-74f1-a875-c4f5af1ec3e0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/B2B/0001','B2B','01a27fe9-a53b-7c35-a528-e849a82a390e',NULL,'01a27fe9-9acd-7770-b5c7-6a8d317d93de',NULL,NULL,NULL,NULL,NULL,'Mr.','Mehta Family (Kerala 5N/6D)','9822011223','ops@horizontravels.in','Kerala','January','2027-01-03','2027-01-08',4,1,0,NULL,NULL,NULL,'Full Package',90000.00,'Munnar + Alleppey houseboat, 2 Deluxe rooms + Innova Crysta','high','quoted','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,NULL,NULL,NULL,1,'2026-12-16 12:02:28','2026-12-16 12:02:29',NULL),('01a27fe9-a615-79db-a276-6064c1673286','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/B2B/0002','B2B','01a27fe9-a53b-7c35-a528-e849a82a390e',NULL,'01a27fe9-9acd-7770-b5c7-6a8d317d93de',NULL,NULL,NULL,NULL,NULL,'Mr.','Desai Corporate Offsite (20 Pax)','9822099887','ops@horizontravels.in','Himachal Pradesh','January','2027-01-20','2027-01-23',20,0,0,NULL,NULL,NULL,'Full Package',450000.00,'Jim Corbett 3N/4D conference + safari','urgent','new','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,NULL,1,'2026-12-16 12:02:28','2026-12-16 12:02:29',NULL),('01a27fe9-a72a-7ecc-9ad6-725aa81556e7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/DEMO/0001','B2C',NULL,'01a27fe9-a717-7b33-8055-04b90cd412c5','01a27fe9-9ac3-7d85-be24-1ec19a0dbeb6',NULL,NULL,NULL,NULL,NULL,'Ms.','Riya Sharma','9876543215','customer@justtours.in','Goa','January',NULL,NULL,2,0,0,NULL,NULL,NULL,'Full Package',NULL,'Goa Beach Resort 4N/5D','medium','quoted','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,NULL,NULL,NULL,4,'2026-12-16 12:02:28','2026-12-16 12:31:16',NULL),('01a27fe9-aa53-7af5-996c-9e9868d7216d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/QRY/105394','B2B','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d',NULL,'01a27fe9-9acd-7770-b5c7-6a8d317d93de',NULL,NULL,NULL,NULL,NULL,'Mr.','Mahesh Kumar Raghava','+919888664564','mahesh@53takeoff.in','Jammu and Kashmir','December','2026-12-26','2026-12-30',2,0,0,NULL,NULL,NULL,'Full Package',30000.00,'Srinagar + Pahalgam + Gulmarg deluxe hotels with Sedan cab & Shikara ride.','high','converted','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,NULL,NULL,NULL,10,'2026-12-16 12:02:29','2026-12-17 13:46:32',NULL),('01a27fe9-aac1-7651-b54d-70952eee1819','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/QRY/105393','B2B','01a27fe9-a9a3-7097-8834-4c92b1a71db0',NULL,'01a27fe9-9acd-7770-b5c7-6a8d317d93de',NULL,NULL,NULL,NULL,NULL,'Ms.','Aarti Kulkarni','+919811442233','aarti@traveljunky.in','Jammu and Kashmir','December','2026-12-31','2027-01-05',6,0,0,NULL,NULL,NULL,'Full Package',48000.00,'3 Double rooms + Tempo Traveller, Gulmarg Gondola tickets Phase 1.','medium','quoted','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,NULL,NULL,NULL,3,'2026-12-16 12:02:29','2026-12-16 12:26:34',NULL),('01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/QRY/105392','B2C',NULL,'01a27fe9-a717-7b33-8055-04b90cd412c5','01a27fe9-9ac8-7e6e-a783-4d4e9b16ad18',NULL,NULL,NULL,NULL,NULL,'Mrs.','Shadema Emraan','+919183148511','shadema.e@example.com','Jammu and Kashmir','January','2027-01-07','2027-01-12',2,1,0,NULL,NULL,NULL,'Full Package',35000.00,'Honeymoon decor + 1 night houseboat in Dal Lake.','high','quoted','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,NULL,NULL,NULL,3,'2026-12-16 12:02:29','2026-12-16 12:32:32',NULL),('01a27fe9-ab49-78b8-a5bc-3688e124de21','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/QRY/105391','B2C',NULL,NULL,'01a27fe9-9ac3-7d85-be24-1ec19a0dbeb6',NULL,NULL,NULL,NULL,NULL,'Mr.','Shekhat Singh','+919361243317','shekhat@example.com','Kerala','February','2027-01-20','2027-01-25',2,0,0,NULL,NULL,NULL,'Full Package',45000.00,'Munnar tea estate resort + Alleppey private houseboat.','medium','pipelined','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-ab63-7c31-9e7b-e859040f9c93','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/QRY/105390','B2C',NULL,NULL,'01a27fe9-9ac6-71a9-bb3d-6d90c1e51a22',NULL,NULL,NULL,NULL,NULL,'Mr.','Afzal Qureshi','+917702520403','afzal.q@example.com','Dubai','February','2027-01-30','2027-02-04',4,1,0,NULL,NULL,NULL,'Full Package',180000.00,'Burj Khalifa 124th floor + Desert Safari + UAE Visa included.','urgent','assigned','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-ab6c-7b1a-bdca-168dd5028f41','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/QRY/105389','B2C',NULL,NULL,'01a27fe9-9acf-7e1c-9fae-db9466b97a6e',NULL,NULL,NULL,NULL,NULL,'Mr.','Suchet Garg','+919891916780','suchet.garg@example.com','Himachal Pradesh','January','2027-01-01','2027-01-04',2,0,0,NULL,NULL,NULL,'Cab / Transport',12000.00,'Need Sedan cab for 3 days Shimla-Manali sightseeing.','low','new','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-ab73-76d0-8e07-8869e1ebfb46','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/QRY/105388','B2B','01a27fe9-a53b-7c35-a528-e849a82a390e',NULL,'01a27fe9-9acd-7770-b5c7-6a8d317d93de',NULL,NULL,NULL,NULL,NULL,'Mr.','Vivekanand Singh','+919797896743','vivek.b2b@horizontravels.in','Bali','March','2027-02-14','2027-02-20',4,0,0,NULL,NULL,NULL,'Full Package',160000.00,'Ubud pool villa 2N + Kuta 4N + Nusa Penida day trip.','medium','no_response','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-ab7c-77c6-83d7-cf302d781b48','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/QRY/105387','B2C',NULL,NULL,'01a27fe9-9acb-7004-85d3-953696f8dbd3',NULL,NULL,NULL,NULL,NULL,'Dr.','Rajeshwari Nair','+919845012345','dr.nair@example.com','Rajasthan','March','2027-02-09','2027-02-14',6,2,1,NULL,NULL,NULL,'Hotel Only',95000.00,'Jaipur + Udaipur heritage hotels.','medium','postponed','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,NULL,NULL,NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-ab85-744d-a497-08bfce7ffa81','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/QRY/105386','B2C',NULL,NULL,'01a27fe9-9ac3-7d85-be24-1ec19a0dbeb6',NULL,NULL,NULL,NULL,NULL,'Mr.','Karan Malhotra','+919810098100','karan.m@example.com','Thailand','January','2027-01-10','2027-01-15',2,0,0,NULL,NULL,NULL,'Full Package',65000.00,'Phuket + Krabi island hopping.','low','lost','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,NULL,'Booked directly with airline offer.',NULL,1,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-ab8f-724d-b095-bba458561d89','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/QRY/105385','B2C',NULL,NULL,'01a27fe9-9acf-7e1c-9fae-db9466b97a6e',NULL,NULL,NULL,NULL,NULL,'Mr.','Test Invalid Lead','+919999900000',NULL,'Goa','December','2026-12-28','2026-12-30',1,0,0,NULL,NULL,NULL,'Flight Booking',5000.00,'Spam / unreachable number.','low','quoted','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,'Wrong number entered on ad form.',NULL,4,'2026-12-16 12:02:29','2026-12-16 13:00:28',NULL),('01a28154-3550-7181-924f-97e2e0dc58c7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/LD/26-27/0001','B2C',NULL,NULL,'01a2814c-159d-7dca-b2be-4bf59ac38800','traveltriangle:test-traveltriangle-66109109','TravelTriangle Test Lead','traveltriangle','webhook','TravelTriangle Test Lead',NULL,'Test Online Traveller','+919876549999','test66109109@example.com','Goa',NULL,NULL,NULL,2,0,0,NULL,NULL,NULL,NULL,NULL,NULL,'medium','new',NULL,NULL,NULL,NULL,'{\"external_lead_id\":\"test-traveltriangle-66109109\",\"contact_name\":\"Test Online Traveller\",\"mobile\":\"9876549999\",\"email\":\"test66109109@example.com\",\"destination\":\"Goa\",\"adults\":2,\"campaign\":\"TravelTriangle Test Lead\"}',2,'2026-12-16 18:38:29','2026-12-19 18:34:00',NULL);
/*!40000 ALTER TABLE `leads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_requests`
--

DROP TABLE IF EXISTS `leave_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `leave_requests` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `employee_id` char(36) NOT NULL,
  `leave_type_id` char(36) NOT NULL,
  `from_date` date NOT NULL,
  `to_date` date NOT NULL,
  `days_count` decimal(5,1) NOT NULL DEFAULT 1.0,
  `reason` varchar(500) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `approved_by` char(36) DEFAULT NULL,
  `remarks` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `leave_requests_company_id_index` (`company_id`),
  KEY `leave_requests_employee_id_index` (`employee_id`),
  KEY `leave_requests_leave_type_id_index` (`leave_type_id`),
  CONSTRAINT `leave_requests_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  CONSTRAINT `leave_requests_leave_type_id_foreign` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_requests`
--

LOCK TABLES `leave_requests` WRITE;
/*!40000 ALTER TABLE `leave_requests` DISABLE KEYS */;
INSERT INTO `leave_requests` VALUES ('01a27fe9-abf8-7b33-bf8b-144e89a646b9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a3a1-7014-9577-2b7077bf27ed','01a27fe9-9fc0-7bef-9567-c10826dc8345','2026-12-31','2027-01-01',2.0,'Family wedding function','pending',NULL,NULL,'2026-12-16 12:02:30','2026-12-16 12:02:30');
/*!40000 ALTER TABLE `leave_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_types`
--

DROP TABLE IF EXISTS `leave_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `leave_types` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `code` varchar(30) NOT NULL,
  `name` varchar(80) NOT NULL,
  `annual_quota` int(11) NOT NULL DEFAULT 12,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `leave_types_company_id_code_unique` (`company_id`,`code`),
  KEY `leave_types_company_id_index` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_types`
--

LOCK TABLES `leave_types` WRITE;
/*!40000 ALTER TABLE `leave_types` DISABLE KEYS */;
INSERT INTO `leave_types` VALUES ('01a27fe9-9fc0-7bef-9567-c10826dc8345','01a27fe9-9079-7bc2-8dec-dc66361d4a78','CL','Casual Leave',12,1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9fc3-7820-b208-d6033e982df2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','SL','Sick Leave',10,1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9fc6-735c-95f0-c11bcd6c4dd8','01a27fe9-9079-7bc2-8dec-dc66361d4a78','EL','Earned Leave',15,1,'2026-12-16 12:02:26','2026-12-16 12:02:26');
/*!40000 ALTER TABLE `leave_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marketing_campaign_recipients`
--

DROP TABLE IF EXISTS `marketing_campaign_recipients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `marketing_campaign_recipients` (
  `id` char(36) NOT NULL,
  `campaign_id` char(36) NOT NULL,
  `contact_id` char(36) DEFAULT NULL,
  `name` varchar(180) NOT NULL,
  `recipient` varchar(191) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'sent',
  `error_message` text DEFAULT NULL,
  `viewed_at` timestamp NULL DEFAULT NULL,
  `sent_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `marketing_campaign_recipients_contact_id_foreign` (`contact_id`),
  KEY `marketing_campaign_recipients_campaign_id_status_index` (`campaign_id`,`status`),
  CONSTRAINT `marketing_campaign_recipients_campaign_id_foreign` FOREIGN KEY (`campaign_id`) REFERENCES `marketing_campaigns` (`id`) ON DELETE CASCADE,
  CONSTRAINT `marketing_campaign_recipients_contact_id_foreign` FOREIGN KEY (`contact_id`) REFERENCES `client_group_contacts` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marketing_campaign_recipients`
--

LOCK TABLES `marketing_campaign_recipients` WRITE;
/*!40000 ALTER TABLE `marketing_campaign_recipients` DISABLE KEYS */;
/*!40000 ALTER TABLE `marketing_campaign_recipients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marketing_campaigns`
--

DROP TABLE IF EXISTS `marketing_campaigns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `marketing_campaigns` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `title` varchar(200) NOT NULL,
  `channel` varchar(20) NOT NULL DEFAULT 'email',
  `campaign_type` varchar(30) NOT NULL DEFAULT 'general',
  `template_id` char(36) DEFAULT NULL,
  `client_group_id` char(36) DEFAULT NULL,
  `from_name` varchar(160) DEFAULT NULL,
  `from_email` varchar(191) DEFAULT NULL,
  `subject` varchar(240) DEFAULT NULL,
  `body` longtext DEFAULT NULL,
  `total_recipients` int(10) unsigned NOT NULL DEFAULT 0,
  `sent_count` int(10) unsigned NOT NULL DEFAULT 0,
  `failed_count` int(10) unsigned NOT NULL DEFAULT 0,
  `views_count` int(10) unsigned NOT NULL DEFAULT 0,
  `status` varchar(20) NOT NULL DEFAULT 'draft',
  `scheduled_at` timestamp NULL DEFAULT NULL,
  `sent_at` timestamp NULL DEFAULT NULL,
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `marketing_campaigns_template_id_foreign` (`template_id`),
  KEY `marketing_campaigns_client_group_id_foreign` (`client_group_id`),
  KEY `marketing_campaigns_created_by_foreign` (`created_by`),
  KEY `marketing_campaigns_company_id_status_created_at_index` (`company_id`,`status`,`created_at`),
  CONSTRAINT `marketing_campaigns_client_group_id_foreign` FOREIGN KEY (`client_group_id`) REFERENCES `client_groups` (`id`) ON DELETE SET NULL,
  CONSTRAINT `marketing_campaigns_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `marketing_campaigns_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `marketing_campaigns_template_id_foreign` FOREIGN KEY (`template_id`) REFERENCES `marketing_templates` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marketing_campaigns`
--

LOCK TABLES `marketing_campaigns` WRITE;
/*!40000 ALTER TABLE `marketing_campaigns` DISABLE KEYS */;
/*!40000 ALTER TABLE `marketing_campaigns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marketing_landing_pages`
--

DROP TABLE IF EXISTS `marketing_landing_pages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `marketing_landing_pages` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(180) NOT NULL,
  `slug` varchar(160) NOT NULL,
  `banner_heading` varchar(240) NOT NULL,
  `banner_subheading` varchar(240) DEFAULT NULL,
  `main_heading` varchar(240) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `cta_text` varchar(80) NOT NULL DEFAULT 'Enquire Now',
  `package_ids` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`package_ids`)),
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `views_count` int(10) unsigned NOT NULL DEFAULT 0,
  `leads_count` int(10) unsigned NOT NULL DEFAULT 0,
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `marketing_landing_pages_slug_unique` (`slug`),
  KEY `marketing_landing_pages_created_by_foreign` (`created_by`),
  KEY `marketing_landing_pages_company_id_status_index` (`company_id`,`status`),
  CONSTRAINT `marketing_landing_pages_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `marketing_landing_pages_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marketing_landing_pages`
--

LOCK TABLES `marketing_landing_pages` WRITE;
/*!40000 ALTER TABLE `marketing_landing_pages` DISABLE KEYS */;
/*!40000 ALTER TABLE `marketing_landing_pages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marketing_templates`
--

DROP TABLE IF EXISTS `marketing_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `marketing_templates` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `channel` varchar(20) NOT NULL DEFAULT 'email',
  `name` varchar(180) NOT NULL,
  `subject` varchar(240) DEFAULT NULL,
  `body` longtext DEFAULT NULL,
  `whatsapp_formats` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`whatsapp_formats`)),
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `marketing_templates_created_by_foreign` (`created_by`),
  KEY `marketing_templates_company_id_channel_status_index` (`company_id`,`channel`,`status`),
  CONSTRAINT `marketing_templates_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `marketing_templates_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marketing_templates`
--

LOCK TABLES `marketing_templates` WRITE;
/*!40000 ALTER TABLE `marketing_templates` DISABLE KEYS */;
/*!40000 ALTER TABLE `marketing_templates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `message_templates`
--

DROP TABLE IF EXISTS `message_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `message_templates` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `channel` varchar(30) NOT NULL,
  `template_name` varchar(100) NOT NULL,
  `subject` varchar(200) DEFAULT NULL,
  `body` text NOT NULL,
  `provider_template_id` varchar(100) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `message_templates_company_id_template_name_unique` (`company_id`,`template_name`),
  KEY `message_templates_company_id_index` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `message_templates`
--

LOCK TABLES `message_templates` WRITE;
/*!40000 ALTER TABLE `message_templates` DISABLE KEYS */;
INSERT INTO `message_templates` VALUES ('01a27fe9-9faf-72f1-ae67-fb2ebc5218f4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','whatsapp','quotation_send_whatsapp',NULL,'Hello {{name}}, your quotation {{quotation_no}} for INR {{amount}} is ready.','WA_QUOTE_01','active','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9fb2-7b02-a941-7d868d9af050','01a27fe9-9079-7bc2-8dec-dc66361d4a78','email','quotation_send_email','Your JUST Tours Quotation {{quotation_no}}','Dear {{name}}, please find quotation {{quotation_no}} for INR {{amount}}.',NULL,'active','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9fb6-7aa7-8f3e-ee78814a6685','01a27fe9-9079-7bc2-8dec-dc66361d4a78','whatsapp','booking_confirmation_whatsapp',NULL,'Booking {{booking_no}} confirmed! Travel starts {{travel_start}}.','WA_BOOKING_01','active','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9fb9-79f7-b947-c5097f25189f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','email','invoice_send_email','Tax Invoice {{invoice_no}}','Dear {{name}}, attached is Tax Invoice {{invoice_no}} for INR {{amount}}.',NULL,'active','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9fbb-7c1c-aff4-be5408c47a81','01a27fe9-9079-7bc2-8dec-dc66361d4a78','whatsapp','voucher_send_whatsapp',NULL,'Your travel voucher {{voucher_no}} for {{booking_no}} is issued.','WA_VOUCHER_01','active','2026-12-16 12:02:26','2026-12-16 12:02:26');
/*!40000 ALTER TABLE `message_templates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `messages`
--

DROP TABLE IF EXISTS `messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `messages` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `message_id` varchar(60) NOT NULL,
  `recipient` varchar(160) NOT NULL,
  `channel` varchar(30) NOT NULL,
  `template_id` char(36) DEFAULT NULL,
  `body` text NOT NULL,
  `related_type` varchar(60) DEFAULT NULL,
  `related_id` char(36) DEFAULT NULL,
  `scheduled_at` timestamp NULL DEFAULT NULL,
  `provider_id` varchar(120) DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'queued',
  `error` text DEFAULT NULL,
  `attempts` int(11) NOT NULL DEFAULT 0,
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `messages_message_id_unique` (`message_id`),
  KEY `messages_company_id_index` (`company_id`),
  KEY `messages_channel_index` (`channel`),
  KEY `messages_template_id_index` (`template_id`),
  KEY `messages_related_type_index` (`related_type`),
  KEY `messages_related_id_index` (`related_id`),
  KEY `messages_status_index` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
INSERT INTO `messages` VALUES ('01a27fe9-aaba-7e14-a0ed-fccb12fbb31f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-VJOMS7IL2O','mahesh@53takeoff.in','email',NULL,'Subject: Kashmir Deluxe 4N/5D Quotation (JT/QT/QRY/105394)\n\nDear Mahesh Ji, please find attached Option 1 package quote for 28,325 INR.','lead','01a27fe9-aa53-7af5-996c-9e9868d7216d',NULL,NULL,'sent',NULL,0,'01a27fe9-a386-7045-8e99-750f02bf370c','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aabd-7d22-9308-9717cad05339','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-ELVE4JHSYM','+919888664564','whatsapp',NULL,'Hi Mahesh Ji, your Kashmir Deluxe 4N/5D itinerary & voucher JT/VCH/QRY/105394 are confirmed!','lead','01a27fe9-aa53-7af5-996c-9e9868d7216d',NULL,NULL,'sent',NULL,0,'01a27fe9-a386-7045-8e99-750f02bf370c','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fff-afe3-720c-8144-be39d97541d5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-PXWQBDSHP3','bookings@traveljunky.in','email',NULL,'Quotation JT/QT/QRY/105393 (Rev 1) — Total INR 40950.00.','agent','01a27fe9-a9a3-7097-8834-4c92b1a71db0',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:26:32','2026-12-16 12:26:32'),('01a27fff-b4eb-77df-ba45-c7cff5011a2f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-NPKUYE47S4','bookings@traveljunky.in','whatsapp',NULL,'Quotation JT/QT/QRY/105393 (Rev 1) — Total INR 40950.00.','agent','01a27fe9-a9a3-7097-8834-4c92b1a71db0',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:26:34','2026-12-16 12:26:34'),('01a28002-2754-7e4d-b255-5b7719ad052a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-5LBRJPRA31','ops@53takeoff.in','email',NULL,'Quotation JT/QT/QRY/105394 (Rev 1) — Total INR 28325.00.','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:29:14','2026-12-16 12:29:14'),('01a28002-2ddd-75ef-a13a-f37860139db1','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-VB61N7C6RS','ops@53takeoff.in','whatsapp',NULL,'Quotation JT/QT/QRY/105394 (Rev 1) — Total INR 28325.00.','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:29:16','2026-12-16 12:29:16'),('01a28002-3103-7b53-87cd-9dff237450bc','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-YLGAFW70SL','ops@53takeoff.in','whatsapp',NULL,'Quotation JT/QT/QRY/105394 (Rev 1) — Total INR 28325.00.','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:29:16','2026-12-16 12:29:16'),('01a28002-9dda-7697-858d-2ee4b1f52393','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-VREUTLEZWM','ops@53takeoff.in','email',NULL,'Quotation JT/QT/QRY/105394 (Rev 3) — Total INR 28325.00.','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:29:44','2026-12-16 12:29:44'),('01a28002-a43e-784d-8fce-390dbcfeb33a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-X32US3EWHS','ops@53takeoff.in','whatsapp',NULL,'Quotation JT/QT/QRY/105394 (Rev 3) — Total INR 28325.00.','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:29:46','2026-12-16 12:29:46'),('01a28003-db35-71e3-9def-468ecc95c2db','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-1TKQPJZ8LD','customer@justtours.in','email',NULL,'Quotation JT/QT/DEMO/0001 (Rev 1) — Total INR 26250.00.','customer','01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:31:06','2026-12-16 12:31:06'),('01a28003-df8f-7066-8711-0bad218b64ae','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-DGWRXNUAMY','customer@justtours.in','whatsapp',NULL,'Quotation JT/QT/DEMO/0001 (Rev 1) — Total INR 26250.00.','customer','01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:31:07','2026-12-16 12:31:07'),('01a28004-052b-7483-a69f-10c15028bc7e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-2UNPMXDOZA','customer@justtours.in','email',NULL,'Quotation JT/QT/DEMO/0001 (Rev 2) — Total INR 26250.00.','customer','01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:31:16','2026-12-16 12:31:16'),('01a28005-2779-7fd7-aeb2-182512f471c0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-KPI6QGEMGR','customer@justtours.in','email',NULL,'Quotation JT/QT/QRY/105392 (Rev 1) — Total INR 26722.50.','customer','01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:32:31','2026-12-16 12:32:31'),('01a28005-2d4c-72f9-aa99-fe99e56064b5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-LLEJDXWTE4','customer@justtours.in','whatsapp',NULL,'Quotation JT/QT/QRY/105392 (Rev 1) — Total INR 26722.50.','customer','01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:32:32','2026-12-16 12:32:32'),('01a2800e-75bf-73ca-b740-8294491d0ae7','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-4KOLBMRSHT','+919999900000','email',NULL,'Quotation JT/QT/26-27/0001 (Rev 5) — Total INR 5000.00.','lead','01a27fe9-ab8f-724d-b095-bba458561d89',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:42:41','2026-12-16 12:42:41'),('01a2801e-b280-70c4-8aef-af5e716e5991','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-313WLLCHNN','+919999900000','email',NULL,'Quotation JT/QT/26-27/0001 (Rev 6) — Total INR 0.00.','lead','01a27fe9-ab8f-724d-b095-bba458561d89',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 13:00:25','2026-12-16 13:00:25'),('01a2801e-bf5e-7ba5-b82a-809b7e9d95e4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-EBDOIBOV9R','+919999900000','whatsapp',NULL,'Quotation JT/QT/26-27/0001 (Rev 6) — Total INR 0.00.','lead','01a27fe9-ab8f-724d-b095-bba458561d89',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 13:00:28','2026-12-16 13:00:28'),('01a28041-ed07-7420-bffb-25b7142d9eb3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-RSA3LXPNVV','aarav.qa@example.com','email',NULL,'QA test message log','customer','01a28040-fcdb-7210-917b-2b61e4a535b8',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 13:38:53','2026-12-16 13:38:53'),('01a2806e-b0af-77b2-ae2a-7604e606d9ed','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-QUTJTMJYJP','ops@53takeoff.in','email','01a27fe9-9fb9-79f7-b947-c5097f25189f','Dear Traveller, attached is Tax Invoice {{invoice_no}} for INR {{amount}}.','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d',NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 14:27:47','2026-12-16 14:27:47'),('01a28086-588e-774f-bcfe-a28408807efc','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-FEMMAQQJPH','test@justtours.in','email',NULL,'Subject: CRM Email Smoke Test\n\nHello from JUST Tours CRM',NULL,NULL,NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 14:53:37','2026-12-16 14:53:37'),('01a28087-9057-7f5c-9646-bdd0b3dba2d8','01a27fe9-9079-7bc2-8dec-dc66361d4a78','MSG-R7S4H5KHXP','+919876543210','whatsapp',NULL,'WhatsApp smoke test from JUST Tours CRM',NULL,NULL,NULL,NULL,'queued',NULL,0,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 14:54:57','2026-12-16 14:54:57');
/*!40000 ALTER TABLE `messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=43 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_01_01_000001_create_rbac_and_employees_tables',1),(5,'2026_01_01_000002_create_audit_logs_table',1),(6,'2026_01_01_000003_create_files_settings_numbering_approvals_tables',1),(7,'2026_01_01_000004_create_auth_tokens_and_idempotency_tables',1),(8,'2026_01_01_000005_create_notifications_table',1),(9,'2026_01_01_000006_create_agents_tables',1),(10,'2026_01_01_000007_create_customers_and_travellers_tables',1),(11,'2026_01_01_000008_create_vendors_tables',1),(12,'2026_01_01_000009_create_supply_masters_tables',1),(13,'2026_01_01_000010_create_leads_tables',1),(14,'2026_01_01_000011_create_packages_tables',1),(15,'2026_01_01_000012_create_quotations_tables',1),(16,'2026_01_01_000013_create_bookings_tables',1),(17,'2026_01_01_000014_create_operations_tables',1),(18,'2026_01_01_000015_create_accounting_core_tables',1),(19,'2026_01_01_000016_create_gst_and_invoicing_tables',1),(20,'2026_01_01_000017_create_settlement_and_reconciliation_tables',1),(21,'2026_01_01_000018_create_reports_and_saved_reports_tables',1),(22,'2026_01_01_000019_create_communications_tables',1),(23,'2026_01_01_000020_create_hr_tables',1),(24,'2026_01_01_000021_create_support_tickets_tables',1),(25,'2026_01_01_000022_create_b2c_portal_and_payment_tables',1),(26,'2026_01_01_000023_create_push_subscriptions_table',1),(27,'2026_12_16_000001_add_query_fields_to_leads_table',1),(28,'2026_12_16_000002_create_lead_notes_table',1),(29,'2026_12_16_000003_create_quotation_itinerary_tables',1),(30,'2026_12_16_000004_fix_followups_due_at_timestamp',1),(31,'2026_12_17_000001_add_online_tracking_to_leads_table',2),(32,'2026_12_17_000002_create_lead_webhook_logs_table',2),(33,'2026_12_17_000003_create_marketing_module_tables',3),(34,'2026_12_17_000004_create_website_module_tables',4),(35,'2026_12_17_000005_create_saas_subscription_tables',5),(36,'2026_12_18_000001_scope_multi_tenant_unique_indexes',6),(37,'2026_12_18_000002_add_hotel_room_rates_and_costing_breakdown',7),(38,'2026_12_18_000003_add_transport_activity_rates_and_costing',8),(39,'2026_12_20_000001_normalize_lead_type_values',9),(40,'2026_12_22_000001_create_ai_usage_logs_table',10),(41,'2026_12_22_000002_create_ai_document_jobs_table',11),(42,'2026_12_22_000003_create_ai_business_card_scans_table',12);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notifications` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `recipient_user_id` char(36) NOT NULL,
  `channel` varchar(30) NOT NULL DEFAULT 'in_app',
  `title` varchar(180) NOT NULL,
  `message` text DEFAULT NULL,
  `related_type` varchar(60) DEFAULT NULL,
  `related_id` char(36) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'unread',
  `scheduled_at` timestamp NULL DEFAULT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notifications_company_id_foreign` (`company_id`),
  KEY `notifications_recipient_user_id_read_at_index` (`recipient_user_id`,`read_at`),
  KEY `notifications_related_type_related_id_index` (`related_type`,`related_id`),
  CONSTRAINT `notifications_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `notifications_recipient_user_id_foreign` FOREIGN KEY (`recipient_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES ('01a28154-3561-76d4-92ce-129718f1bf8c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','in_app','New TravelTriangle Lead: Test Online Traveller','JT/LD/26-27/0001 (+919876549999) - Goa','lead','01a28154-3550-7181-924f-97e2e0dc58c7','unread',NULL,NULL,'2026-12-16 18:38:29','2026-12-16 18:38:29');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `number_sequences`
--

DROP TABLE IF EXISTS `number_sequences`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `number_sequences` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `type` varchar(40) NOT NULL,
  `financial_year` varchar(10) NOT NULL,
  `prefix` varchar(40) NOT NULL,
  `next_value` int(10) unsigned NOT NULL DEFAULT 1,
  `padding` tinyint(3) unsigned NOT NULL DEFAULT 4,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `number_sequences_company_id_type_financial_year_unique` (`company_id`,`type`,`financial_year`),
  CONSTRAINT `number_sequences_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `number_sequences`
--

LOCK TABLES `number_sequences` WRITE;
/*!40000 ALTER TABLE `number_sequences` DISABLE KEYS */;
INSERT INTO `number_sequences` VALUES ('01a27fe9-9aaf-7174-9252-9dd3ed1a4879','01a27fe9-9079-7bc2-8dec-dc66361d4a78','lead','2026-27','JT/LD/26-27/',2,4,'2026-12-16 12:02:25','2026-12-16 18:38:29'),('01a27fe9-9ab1-7f16-beaa-757e0c5620af','01a27fe9-9079-7bc2-8dec-dc66361d4a78','quotation','2026-27','JT/QT/26-27/',3,4,'2026-12-16 12:02:25','2026-12-17 13:49:32'),('01a27fe9-9ab5-702d-ba9a-b0cf51b6238e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','booking','2026-27','JT/BK/26-27/',2,4,'2026-12-16 12:02:25','2026-12-16 12:42:56'),('01a27fe9-9ab6-7f9d-86d2-de7e4a3d48b4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','invoice','2026-27','JT/INV/26-27/',2,4,'2026-12-16 12:02:25','2026-12-16 14:19:40'),('01a27fe9-9ab9-78b0-a743-e95360b926ce','01a27fe9-9079-7bc2-8dec-dc66361d4a78','receipt','2026-27','JT/RCP/26-27/',1,4,'2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9abb-7b02-95b8-394e7d28969f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','voucher','2026-27','JT/VCH/26-27/',4,4,'2026-12-16 12:02:25','2026-12-16 14:19:41');
/*!40000 ALTER TABLE `number_sequences` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `operation_tasks`
--

DROP TABLE IF EXISTS `operation_tasks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `operation_tasks` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `assigned_to` char(36) DEFAULT NULL,
  `task` varchar(200) NOT NULL,
  `due_at` timestamp NULL DEFAULT NULL,
  `priority` varchar(20) NOT NULL DEFAULT 'medium',
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `operation_tasks_company_id_foreign` (`company_id`),
  KEY `operation_tasks_assigned_to_foreign` (`assigned_to`),
  KEY `operation_tasks_booking_id_status_index` (`booking_id`,`status`),
  CONSTRAINT `operation_tasks_assigned_to_foreign` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `operation_tasks_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `operation_tasks_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `operation_tasks`
--

LOCK TABLES `operation_tasks` WRITE;
/*!40000 ALTER TABLE `operation_tasks` DISABLE KEYS */;
INSERT INTO `operation_tasks` VALUES ('01a27fe9-abbb-7e97-a8f5-5e792ba20b5e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9','01a27fe9-a386-7045-8e99-750f02bf370c','Issue Dal Lake Shikara & ABC Sightseeing slip','2026-12-18 12:02:30','high','completed',NULL,'2026-12-16 12:02:30','2026-12-16 13:18:21'),('01a27fe9-abbd-7c04-a04c-cc5877a40b0b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9','01a27fe9-a386-7045-8e99-750f02bf370c','Confirm Srinagar Airport pickup board & driver contact','2026-12-18 12:02:30','high','completed',NULL,'2026-12-16 12:02:30','2026-12-16 13:03:02'),('01a27fe9-abbf-71ce-96b7-1ec640ca497f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9','01a27fe9-a386-7045-8e99-750f02bf370c','Verify Pahalgam Retreat MAP confirmation #PR-CNF-9901','2026-12-18 12:02:30','medium','completed',NULL,'2026-12-16 12:02:30','2026-12-16 12:02:30'),('01a28021-097f-7ea7-b6c8-345d85d971bc','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a628-78e5-a578-7f95a8d9800e',NULL,'QA Ops Task Test',NULL,'medium','completed',NULL,'2026-12-16 13:02:58','2026-12-16 13:05:18'),('01a28026-1246-7b53-bd4a-073fee515736','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'QA Priority Task Check','2026-12-29 06:00:00','high','cancelled',NULL,'2026-12-16 13:08:28','2026-12-16 13:09:05'),('01a28029-6f2b-7b81-a5d6-6c8a41afa10f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'sradasd','2026-12-30 18:41:00','high','completed',NULL,'2026-12-16 13:12:08','2026-12-16 13:18:25'),('01a2802c-69a3-73a5-9dc8-413e800c83c2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'QA Slide Drawer Task',NULL,'high','cancelled',NULL,'2026-12-16 13:15:24','2026-12-16 13:15:38'),('01a2802f-91c9-7c97-833a-9df094daba81','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'Confrim','2026-12-19 18:48:00','medium','cancelled',NULL,'2026-12-16 13:18:50','2026-12-16 13:19:06');
/*!40000 ALTER TABLE `operation_tasks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `otp_challenges`
--

DROP TABLE IF EXISTS `otp_challenges`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `otp_challenges` (
  `id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `purpose` varchar(40) NOT NULL,
  `code_hash` varchar(64) NOT NULL,
  `attempts` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `max_attempts` tinyint(3) unsigned NOT NULL DEFAULT 5,
  `expires_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `verified_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `otp_challenges_user_id_purpose_index` (`user_id`,`purpose`),
  CONSTRAINT `otp_challenges_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `otp_challenges`
--

LOCK TABLES `otp_challenges` WRITE;
/*!40000 ALTER TABLE `otp_challenges` DISABLE KEYS */;
/*!40000 ALTER TABLE `otp_challenges` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `package_days`
--

DROP TABLE IF EXISTS `package_days`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `package_days` (
  `id` char(36) NOT NULL,
  `package_id` char(36) NOT NULL,
  `day_no` smallint(5) unsigned NOT NULL,
  `destination_id` char(36) DEFAULT NULL,
  `hotel_id` char(36) DEFAULT NULL,
  `title` varchar(180) DEFAULT NULL,
  `sightseeing` text DEFAULT NULL,
  `activities` text DEFAULT NULL,
  `meals` varchar(120) DEFAULT NULL,
  `transport` varchar(120) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `package_days_package_id_day_no_unique` (`package_id`,`day_no`),
  KEY `package_days_destination_id_foreign` (`destination_id`),
  KEY `package_days_hotel_id_foreign` (`hotel_id`),
  CONSTRAINT `package_days_destination_id_foreign` FOREIGN KEY (`destination_id`) REFERENCES `destinations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `package_days_hotel_id_foreign` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`) ON DELETE SET NULL,
  CONSTRAINT `package_days_package_id_foreign` FOREIGN KEY (`package_id`) REFERENCES `packages` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `package_days`
--

LOCK TABLES `package_days` WRITE;
/*!40000 ALTER TABLE `package_days` DISABLE KEYS */;
INSERT INTO `package_days` VALUES ('01a27fe9-a9e7-778d-96eb-424c0bac58c9','01a27fe9-a9de-7c04-86a3-24e3533d70ff',1,'01a27fe9-a988-71fb-b2a9-483b1cf6c841','01a27fe9-a9ad-70b0-b550-9aa8e0711c1d','Srinagar - Pahalgam Transfer','Mughal Gardens / Boulevard',NULL,'Dinner','Private Sedan Cab','Arrive Srinagar Airport and transfer to Pahalgam via saffron fields and apple orchards. Overnight in Pahalgam.','2026-12-16 12:02:29','2026-12-16 12:10:55'),('01a27fe9-a9e9-7ac8-ab98-375418102362','01a27fe9-a9de-7c04-86a3-24e3533d70ff',2,'01a27fe9-a988-71fb-b2a9-483b1cf6c841','01a27fe9-a9af-756c-a18f-b8a05d634c3d','Pahalgam Sightseeing & Srinagar Transfer','Aru Valley, Betaab Valley, Chandanwari',NULL,'Breakfast & Dinner','Private Sedan Cab','Explore Aru, Betaab & Chandanwari valleys, then drive to Srinagar for overnight stay.','2026-12-16 12:02:29','2026-12-16 12:10:55'),('01a27fe9-a9eb-72cc-80d3-ef10287cadb6','01a27fe9-a9de-7c04-86a3-24e3533d70ff',3,'01a27fe9-a988-71fb-b2a9-483b1cf6c841','01a27fe9-a9af-756c-a18f-b8a05d634c3d','Gulmarg Day Excursion & Shikara Ride','Gulmarg Gondola, Dal Lake Shikara',NULL,'Breakfast & Dinner','Private Sedan Cab','Full-day trip to Gulmarg Gondola followed by serene Dal Lake evening Shikara ride.','2026-12-16 12:02:29','2026-12-16 12:10:55'),('01a27fe9-a9ed-70e9-827c-dd258515b628','01a27fe9-a9de-7c04-86a3-24e3533d70ff',4,'01a27fe9-a988-71fb-b2a9-483b1cf6c841','01a27fe9-a9af-756c-a18f-b8a05d634c3d','Sonmarg Glacier Excursion','Mughal Gardens / Boulevard',NULL,'Breakfast & Dinner','Private Sedan Cab','Scenic drive along Sindh River to Sonmarg Meadow of Gold and Thajiwas glacier.','2026-12-16 12:02:29','2026-12-16 12:10:55'),('01a27fe9-a9ee-7785-a1f8-c2cfc47d32c5','01a27fe9-a9de-7c04-86a3-24e3533d70ff',5,'01a27fe9-a988-71fb-b2a9-483b1cf6c841','01a27fe9-a9af-756c-a18f-b8a05d634c3d','Srinagar Airport Departure','Mughal Gardens / Boulevard',NULL,'Breakfast','Private Sedan Cab','Breakfast at hotel and transfer to Srinagar Airport for return flight.','2026-12-16 12:02:29','2026-12-16 12:10:55'),('01a27fe9-aa00-7343-ae07-e2c69ec52eff','01a27fe9-a9e1-767e-b6de-ea90718da705',1,'01a27fe9-a98d-7dae-95b3-e98b2843e76d',NULL,'Cochin Airport to Munnar','Cochin Airport to Munnar',NULL,'Breakfast & Dinner','Private Innova Crysta','Pickup from Cochin Airport and scenic drive to Munnar via Cheeyappara and Valara waterfalls.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa01-7808-9a63-06b0d1e9763b','01a27fe9-a9e1-767e-b6de-ea90718da705',2,'01a27fe9-a98d-7dae-95b3-e98b2843e76d',NULL,'Munnar Sightseeing Tour','Munnar Sightseeing Tour',NULL,'Breakfast & Dinner','Private Innova Crysta','Visit Eravikulam National Park, Mattupetty Dam, Echo Point and Tea Museum.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa02-7970-b8e9-ce9b06a1186a','01a27fe9-a9e1-767e-b6de-ea90718da705',3,'01a27fe9-a98d-7dae-95b3-e98b2843e76d',NULL,'Munnar to Thekkady Periyar','Munnar to Thekkady Periyar',NULL,'Breakfast & Dinner','Private Innova Crysta','Check out and drive to Thekkady for Periyar Wildlife Sanctuary boat cruise and spice garden walk.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa04-7502-a730-1951506e4038','01a27fe9-a9e1-767e-b6de-ea90718da705',4,'01a27fe9-a98d-7dae-95b3-e98b2843e76d',NULL,'Alleppey Private Houseboat','Alleppey Private Houseboat',NULL,'Breakfast, Lunch & Dinner','Private Innova Crysta','Drive to Alleppey and board traditional AC deluxe houseboat with Kerala lunch and dinner.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa05-7ba9-987a-04714b8d9a78','01a27fe9-a9e1-767e-b6de-ea90718da705',5,'01a27fe9-a98d-7dae-95b3-e98b2843e76d',NULL,'Kovalam Beach Resort Leisure','Kovalam Beach Resort Leisure',NULL,'Breakfast & Dinner','Private Innova Crysta','Transfer to coastal Kovalam for free beach evening at Lighthouse Beach.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa07-7181-a93f-e40dc3b8e245','01a27fe9-a9e1-767e-b6de-ea90718da705',6,'01a27fe9-a98d-7dae-95b3-e98b2843e76d',NULL,'Trivandrum / Cochin Drop','Trivandrum / Cochin Drop',NULL,'Breakfast','Private Innova Crysta','Breakfast and drop to airport for return flight.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa14-7b33-911b-6a8d5b28a1c8','01a27fe9-aa12-7bce-a780-c849b58c730b',1,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'DXB Arrival & Marina Dhow Cruise',NULL,NULL,'CP','Private AC Vehicle','Airport pickup in private van and evening Marina Dhow Cruise with buffet dinner.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa15-7f47-8e05-6a2219f6235c','01a27fe9-aa12-7bce-a780-c849b58c730b',2,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Half-Day Dubai City Tour & Burj Khalifa',NULL,NULL,'CP','Private AC Vehicle','Jumeirah Mosque, Burj Al Arab photo stop & 124th Floor At The Top tickets.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa16-7eb4-a1f9-7a5434325fc4','01a27fe9-aa12-7bce-a780-c849b58c730b',3,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Premium Desert Safari with BBQ Dinner',NULL,NULL,'CP','Private AC Vehicle','Red dunes 4x4 dune bashing, camel ride, Tanoura show & BBQ dinner.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa18-72d0-9ea2-d59ec1667ce2','01a27fe9-aa12-7bce-a780-c849b58c730b',4,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Abu Dhabi Grand Mosque & Ferrari World Photo Stop',NULL,NULL,'CP','Private AC Vehicle','Full day excursion to Sheikh Zayed Mosque and Yas Island.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa19-7712-80d2-179d29f0799b','01a27fe9-aa12-7bce-a780-c849b58c730b',5,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'DXB Departure Transfer',NULL,NULL,'CP','Private AC Vehicle','Morning leisure for Gold Souk shopping followed by airport drop.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa24-7ca3-bf83-bae4dc35d786','01a27fe9-aa22-7ef9-b448-86ee46d60dfd',1,'01a27fe9-a991-7960-9cc7-b200bb4db544',NULL,'GOI Arrival & Calangute Beach Leisure',NULL,NULL,'CP','Private AC Vehicle','Airport pickup and check-in to Calangute resort. Evening shack stroll.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa26-752b-895c-87935224e217','01a27fe9-aa22-7ef9-b448-86ee46d60dfd',2,'01a27fe9-a991-7960-9cc7-b200bb4db544',NULL,'North Goa Forts & Beaches Tour',NULL,NULL,'CP','Private AC Vehicle','Fort Aguada, Sinquerim, Baga & Anjuna coastal circuit.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa27-7d43-b6d0-48f97620efa7','01a27fe9-aa22-7ef9-b448-86ee46d60dfd',3,'01a27fe9-a991-7960-9cc7-b200bb4db544',NULL,'South Goa Heritage & Mandovi River Cruise',NULL,NULL,'CP','Private AC Vehicle','Old Goa Churches, Miramar Beach & evening sunset river cruise.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa29-752f-b6d5-00e34b315b75','01a27fe9-aa22-7ef9-b448-86ee46d60dfd',4,'01a27fe9-a991-7960-9cc7-b200bb4db544',NULL,'Goa Departure Drop',NULL,NULL,'CP','Private AC Vehicle','Check out after breakfast and transfer to Dabolim/Mopa airport.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa37-7743-9f50-f6c15371ead8','01a27fe9-aa35-7224-92bb-e7da3ccff093',1,'01a27fe9-a999-70b8-8a15-afed56a40a32',NULL,'DPS Arrival & Seminyak Sunset',NULL,NULL,'MAP','Private AC Vehicle','Meet & greet at Denpasar airport, flower garland welcome & check in.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa39-70f5-8f45-93b191a89e1c','01a27fe9-aa35-7224-92bb-e7da3ccff093',2,'01a27fe9-a999-70b8-8a15-afed56a40a32',NULL,'Nusa Penida West Island Boat Trip',NULL,NULL,'MAP','Private AC Vehicle','Fast boat to Nusa Penida covering Kelingking Cliff, Broken Beach & Crystal Bay.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa3a-795c-b291-980c8409373f','01a27fe9-aa35-7224-92bb-e7da3ccff093',3,'01a27fe9-a999-70b8-8a15-afed56a40a32',NULL,'Uluwatu Temple & Kecak Fire Dance',NULL,NULL,'MAP','Private AC Vehicle','Cliffside temple tour followed by sunset Kecak performance & Jimbaran dinner.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa3c-76b0-bd75-83d26ebc8a19','01a27fe9-aa35-7224-92bb-e7da3ccff093',4,'01a27fe9-a999-70b8-8a15-afed56a40a32',NULL,'Transfer to Ubud Private Pool Villa',NULL,NULL,'MAP','Private AC Vehicle','Scenic drive via Tegenungan Waterfall & Tegalalang Rice Terraces.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa3e-72e5-ad43-51594f9a21a1','01a27fe9-aa35-7224-92bb-e7da3ccff093',5,'01a27fe9-a999-70b8-8a15-afed56a40a32',NULL,'Kintamani Volcano & Bali Swing',NULL,NULL,'MAP','Private AC Vehicle','Mount Batur viewpoint lunch and iconic Bali Swing experience.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa3f-7deb-b8c6-c47af1a6f472','01a27fe9-aa35-7224-92bb-e7da3ccff093',6,'01a27fe9-a999-70b8-8a15-afed56a40a32',NULL,'Tanah Lot Sunset Temple Tour',NULL,NULL,'MAP','Private AC Vehicle','Morning spa relaxation and afternoon visit to Tanah Lot sea temple.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa41-73b6-9b8f-4bf1457e6591','01a27fe9-aa35-7224-92bb-e7da3ccff093',7,'01a27fe9-a999-70b8-8a15-afed56a40a32',NULL,'Denpasar Airport Departure',NULL,NULL,'MAP','Private AC Vehicle','Breakfast at villa and private drop to Ngurah Rai International Airport.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27ff3-1321-7722-8dd0-08017abf2415','01a27ff3-131b-70c4-98be-ae727fa7c883',1,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'DXB Arrival & Marina Dhow Cruise',NULL,NULL,'CP','Private AC Vehicle','Airport pickup in private van and evening Marina Dhow Cruise with buffet dinner.','2026-12-16 12:12:46','2026-12-16 12:12:46'),('01a27ff3-1323-7b9d-8c16-62ee9791a32c','01a27ff3-131b-70c4-98be-ae727fa7c883',2,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Half-Day Dubai City Tour & Burj Khalifa',NULL,NULL,'CP','Private AC Vehicle','Jumeirah Mosque, Burj Al Arab photo stop & 124th Floor At The Top tickets.','2026-12-16 12:12:46','2026-12-16 12:12:46'),('01a27ff3-1324-7a9b-a754-33a148bf2190','01a27ff3-131b-70c4-98be-ae727fa7c883',3,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Premium Desert Safari with BBQ Dinner',NULL,NULL,'CP','Private AC Vehicle','Red dunes 4x4 dune bashing, camel ride, Tanoura show & BBQ dinner.','2026-12-16 12:12:46','2026-12-16 12:12:46'),('01a27ff3-1325-7537-9397-fd3e33f5590a','01a27ff3-131b-70c4-98be-ae727fa7c883',4,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Abu Dhabi Grand Mosque & Ferrari World Photo Stop',NULL,NULL,'CP','Private AC Vehicle','Full day excursion to Sheikh Zayed Mosque and Yas Island.','2026-12-16 12:12:46','2026-12-16 12:12:46'),('01a27ff3-1326-70e9-98b6-824c6740932b','01a27ff3-131b-70c4-98be-ae727fa7c883',5,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'DXB Departure Transfer',NULL,NULL,'CP','Private AC Vehicle','Morning leisure for Gold Souk shopping followed by airport drop.','2026-12-16 12:12:46','2026-12-16 12:12:46'),('01a27ff3-2966-7ce9-ba8c-d8687d2f67a2','01a27ff3-2961-7200-b2eb-ca982d3fea29',1,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'DXB Arrival & Marina Dhow Cruise',NULL,NULL,'CP','Private AC Vehicle','Airport pickup in private van and evening Marina Dhow Cruise with buffet dinner.','2026-12-16 12:12:52','2026-12-16 12:12:52'),('01a27ff3-2967-7b16-a998-36a505d3b987','01a27ff3-2961-7200-b2eb-ca982d3fea29',2,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Half-Day Dubai City Tour & Burj Khalifa',NULL,NULL,'CP','Private AC Vehicle','Jumeirah Mosque, Burj Al Arab photo stop & 124th Floor At The Top tickets.','2026-12-16 12:12:52','2026-12-16 12:12:52'),('01a27ff3-2968-7893-859e-e0a6b673a3e6','01a27ff3-2961-7200-b2eb-ca982d3fea29',3,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Premium Desert Safari with BBQ Dinner',NULL,NULL,'CP','Private AC Vehicle','Red dunes 4x4 dune bashing, camel ride, Tanoura show & BBQ dinner.','2026-12-16 12:12:52','2026-12-16 12:12:52'),('01a27ff3-2969-7849-855e-899cef800920','01a27ff3-2961-7200-b2eb-ca982d3fea29',4,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Abu Dhabi Grand Mosque & Ferrari World Photo Stop',NULL,NULL,'CP','Private AC Vehicle','Full day excursion to Sheikh Zayed Mosque and Yas Island.','2026-12-16 12:12:52','2026-12-16 12:12:52'),('01a27ff3-296a-7506-bb31-53a6d7f9d5f4','01a27ff3-2961-7200-b2eb-ca982d3fea29',5,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'DXB Departure Transfer',NULL,NULL,'CP','Private AC Vehicle','Morning leisure for Gold Souk shopping followed by airport drop.','2026-12-16 12:12:52','2026-12-16 12:12:52'),('01a27ff3-e6f0-7445-bf3b-d7deda8a9f11','01a27ff3-e6e7-70e1-8bb9-eabbf2a66036',1,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'DXB Arrival & Marina Dhow Cruise',NULL,NULL,'CP','Private AC Vehicle','Airport pickup in private van and evening Marina Dhow Cruise with buffet dinner.','2026-12-16 12:13:40','2026-12-16 12:13:40'),('01a27ff3-e6f1-7ac0-ba3a-54ecfca3d3c6','01a27ff3-e6e7-70e1-8bb9-eabbf2a66036',2,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Half-Day Dubai City Tour & Burj Khalifa',NULL,NULL,'CP','Private AC Vehicle','Jumeirah Mosque, Burj Al Arab photo stop & 124th Floor At The Top tickets.','2026-12-16 12:13:40','2026-12-16 12:13:40'),('01a27ff3-e6f2-77a1-9284-b25c0aa5812b','01a27ff3-e6e7-70e1-8bb9-eabbf2a66036',3,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Premium Desert Safari with BBQ Dinner',NULL,NULL,'CP','Private AC Vehicle','Red dunes 4x4 dune bashing, camel ride, Tanoura show & BBQ dinner.','2026-12-16 12:13:40','2026-12-16 12:13:40'),('01a27ff3-e6f3-75be-8b05-b68f6abc54a5','01a27ff3-e6e7-70e1-8bb9-eabbf2a66036',4,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'Abu Dhabi Grand Mosque & Ferrari World Photo Stop',NULL,NULL,'CP','Private AC Vehicle','Full day excursion to Sheikh Zayed Mosque and Yas Island.','2026-12-16 12:13:40','2026-12-16 12:13:40'),('01a27ff3-e6f4-725a-b7f3-386e54547de5','01a27ff3-e6e7-70e1-8bb9-eabbf2a66036',5,'01a27fe9-a997-7293-a56b-eb76d5b4200b',NULL,'DXB Departure Transfer',NULL,NULL,'CP','Private AC Vehicle','Morning leisure for Gold Souk shopping followed by airport drop.','2026-12-16 12:13:40','2026-12-16 12:13:40');
/*!40000 ALTER TABLE `package_days` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `package_destinations`
--

DROP TABLE IF EXISTS `package_destinations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `package_destinations` (
  `id` char(36) NOT NULL,
  `package_id` char(36) NOT NULL,
  `destination_id` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `package_destinations_package_id_destination_id_unique` (`package_id`,`destination_id`),
  KEY `package_destinations_destination_id_foreign` (`destination_id`),
  CONSTRAINT `package_destinations_destination_id_foreign` FOREIGN KEY (`destination_id`) REFERENCES `destinations` (`id`),
  CONSTRAINT `package_destinations_package_id_foreign` FOREIGN KEY (`package_id`) REFERENCES `packages` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `package_destinations`
--

LOCK TABLES `package_destinations` WRITE;
/*!40000 ALTER TABLE `package_destinations` DISABLE KEYS */;
/*!40000 ALTER TABLE `package_destinations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `package_services`
--

DROP TABLE IF EXISTS `package_services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `package_services` (
  `id` char(36) NOT NULL,
  `package_id` char(36) NOT NULL,
  `service_type` varchar(60) NOT NULL,
  `vendor_id` char(36) DEFAULT NULL,
  `hotel_id` char(36) DEFAULT NULL,
  `vendor_rate_id` char(36) DEFAULT NULL,
  `description` varchar(255) NOT NULL,
  `room_category` varchar(100) DEFAULT NULL,
  `meal_plan` varchar(20) DEFAULT NULL,
  `vehicle_category` varchar(100) DEFAULT NULL,
  `season_name` varchar(60) DEFAULT NULL,
  `quantity` decimal(10,2) NOT NULL DEFAULT 1.00,
  `unit` varchar(30) NOT NULL DEFAULT 'unit',
  `nights_days` smallint(5) unsigned NOT NULL DEFAULT 1,
  `extra_persons` smallint(5) unsigned NOT NULL DEFAULT 0,
  `unit_cost` decimal(14,2) NOT NULL DEFAULT 0.00,
  `extra_person_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `children_no_bed` smallint(5) unsigned NOT NULL DEFAULT 0,
  `child_count` smallint(5) unsigned NOT NULL DEFAULT 0,
  `child_without_bed_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `child_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `tax_code_id` char(36) DEFAULT NULL,
  `taxable_treatment` varchar(40) NOT NULL DEFAULT 'standard',
  `total_cost` decimal(14,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `package_services_package_id_foreign` (`package_id`),
  KEY `package_services_vendor_id_foreign` (`vendor_id`),
  KEY `package_services_hotel_id_foreign` (`hotel_id`),
  KEY `package_services_vendor_rate_id_foreign` (`vendor_rate_id`),
  CONSTRAINT `package_services_hotel_id_foreign` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`) ON DELETE SET NULL,
  CONSTRAINT `package_services_package_id_foreign` FOREIGN KEY (`package_id`) REFERENCES `packages` (`id`) ON DELETE CASCADE,
  CONSTRAINT `package_services_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL,
  CONSTRAINT `package_services_vendor_rate_id_foreign` FOREIGN KEY (`vendor_rate_id`) REFERENCES `vendor_rates` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `package_services`
--

LOCK TABLES `package_services` WRITE;
/*!40000 ALTER TABLE `package_services` DISABLE KEYS */;
INSERT INTO `package_services` VALUES ('01a27fe9-a9fa-7947-aaf5-634ccf8dfa12','01a27fe9-a9de-7c04-86a3-24e3533d70ff','transport','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Private AC Sedan (5 Days Transfers & Sightseeing)',NULL,NULL,NULL,NULL,1.00,'vehicle',5,0,1500.00,0.00,0,0,0.00,0.00,NULL,'standard',7500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa0b-7400-86b3-1801b4490113','01a27fe9-a9e1-767e-b6de-ea90718da705','hotel','01a27fe9-a9a6-7400-9278-e61e5d545b87',NULL,NULL,'Munnar & Thekkady Tea Estate Resorts (3 Nights MAP)',NULL,NULL,NULL,NULL,1.00,'room',3,0,4500.00,0.00,0,0,0.00,0.00,NULL,'standard',13500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa0c-7b9d-987b-c9c83b2d57d5','01a27fe9-a9e1-767e-b6de-ea90718da705','hotel','01a27fe9-a9a6-7400-9278-e61e5d545b87',NULL,NULL,'Alleppey Private Houseboat + Kovalam Resort (2 Nights)',NULL,NULL,NULL,NULL,1.00,'room',2,0,6250.00,0.00,0,0,0.00,0.00,NULL,'standard',12500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa0e-735c-b676-d8e2ff3140e9','01a27fe9-a9e1-767e-b6de-ea90718da705','transport','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Innova Crysta Dedicated Disposal (6 Days)',NULL,NULL,NULL,NULL,1.00,'vehicle',6,0,1500.00,0.00,0,0,0.00,0.00,NULL,'standard',9000.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa1b-74c0-b5c0-4fdaa0d40ede','01a27fe9-aa12-7bce-a780-c849b58c730b','hotel','01a27fe9-a9a6-7400-9278-e61e5d545b87',NULL,NULL,'Bur Dubai 4-Star Hotel (4 Nights with Breakfast)',NULL,NULL,NULL,NULL,1.00,'room',4,0,7500.00,0.00,0,0,0.00,0.00,NULL,'standard',30000.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa1c-76b8-96a1-fd7ecf43e50e','01a27fe9-aa12-7bce-a780-c849b58c730b','activity','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Desert Safari + Dhow Cruise + Burj Khalifa 124F + Visa',NULL,NULL,NULL,NULL,2.00,'pax',1,0,8250.00,0.00,0,0,0.00,0.00,NULL,'standard',16500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa1d-77a1-acdc-25272fbec6d3','01a27fe9-aa12-7bce-a780-c849b58c730b','transport','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Return DXB Private Transfers & City Tour Coach',NULL,NULL,NULL,NULL,1.00,'vehicle',1,0,4500.00,0.00,0,0,0.00,0.00,NULL,'standard',4500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa2b-7c20-bc31-f4ddb3077180','01a27fe9-aa22-7ef9-b448-86ee46d60dfd','hotel','01a27fe9-a9a6-7400-9278-e61e5d545b87',NULL,NULL,'Calangute Resort 4-Star (3 Nights CP)',NULL,NULL,NULL,NULL,1.00,'room',3,0,3500.00,0.00,0,0,0.00,0.00,NULL,'standard',10500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa2d-77f3-985f-a13790d52f87','01a27fe9-aa22-7ef9-b448-86ee46d60dfd','transport','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Private AC Sedan Goa Sightseeing & Airport Transfers',NULL,NULL,NULL,NULL,1.00,'vehicle',4,0,1250.00,0.00,0,0,0.00,0.00,NULL,'standard',5000.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa43-78d4-b04b-18ad84a9c00a','01a27fe9-aa35-7224-92bb-e7da3ccff093','hotel','01a27fe9-a9a6-7400-9278-e61e5d545b87',NULL,NULL,'Kuta 4N Resort + Ubud 2N Private Pool Villa',NULL,NULL,NULL,NULL,1.00,'room',6,0,8500.00,0.00,0,0,0.00,0.00,NULL,'standard',51000.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa45-703d-9b25-34fc594ca56d','01a27fe9-aa35-7224-92bb-e7da3ccff093','activity','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Nusa Penida Fast Boat + Bali Swing + Uluwatu Pass (2 Pax)',NULL,NULL,NULL,NULL,2.00,'pax',1,0,4750.00,0.00,0,0,0.00,0.00,NULL,'standard',9500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa46-74a7-a719-d85a092910ed','01a27fe9-aa35-7224-92bb-e7da3ccff093','transport','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Private Bali Toyota Avanza Full Disposal (7 Days)',NULL,NULL,NULL,NULL,1.00,'vehicle',7,0,1800.00,0.00,0,0,0.00,0.00,NULL,'standard',12600.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27ff3-132b-741c-9b1b-241ca4e3b30b','01a27ff3-131b-70c4-98be-ae727fa7c883','hotel','01a27fe9-a9a6-7400-9278-e61e5d545b87',NULL,NULL,'Bur Dubai 4-Star Hotel (4 Nights with Breakfast)',NULL,NULL,NULL,NULL,1.00,'room',4,0,7500.00,0.00,0,0,0.00,0.00,NULL,'standard',30000.00,'2026-12-16 12:12:46','2026-12-16 12:12:46'),('01a27ff3-132c-727a-8b77-10034b57d3bb','01a27ff3-131b-70c4-98be-ae727fa7c883','activity','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Desert Safari + Dhow Cruise + Burj Khalifa 124F + Visa',NULL,NULL,NULL,NULL,2.00,'pax',1,0,8250.00,0.00,0,0,0.00,0.00,NULL,'standard',16500.00,'2026-12-16 12:12:46','2026-12-16 12:12:46'),('01a27ff3-132d-7189-9615-4b34b8a0820c','01a27ff3-131b-70c4-98be-ae727fa7c883','transport','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Return DXB Private Transfers & City Tour Coach',NULL,NULL,NULL,NULL,1.00,'vehicle',1,0,4500.00,0.00,0,0,0.00,0.00,NULL,'standard',4500.00,'2026-12-16 12:12:46','2026-12-16 12:12:46'),('01a27ff3-296d-771a-9848-b35f34ce0a26','01a27ff3-2961-7200-b2eb-ca982d3fea29','hotel','01a27fe9-a9a6-7400-9278-e61e5d545b87',NULL,NULL,'Bur Dubai 4-Star Hotel (4 Nights with Breakfast)',NULL,NULL,NULL,NULL,1.00,'room',4,0,7500.00,0.00,0,0,0.00,0.00,NULL,'standard',30000.00,'2026-12-16 12:12:52','2026-12-16 12:12:52'),('01a27ff3-296e-74d9-bea4-c0c11bc0db85','01a27ff3-2961-7200-b2eb-ca982d3fea29','activity','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Desert Safari + Dhow Cruise + Burj Khalifa 124F + Visa',NULL,NULL,NULL,NULL,2.00,'pax',1,0,8250.00,0.00,0,0,0.00,0.00,NULL,'standard',16500.00,'2026-12-16 12:12:52','2026-12-16 12:12:52'),('01a27ff3-296f-727a-bb74-44dc6dccbd4b','01a27ff3-2961-7200-b2eb-ca982d3fea29','transport','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Return DXB Private Transfers & City Tour Coach',NULL,NULL,NULL,NULL,1.00,'vehicle',1,0,4500.00,0.00,0,0,0.00,0.00,NULL,'standard',4500.00,'2026-12-16 12:12:52','2026-12-16 12:12:52'),('01a27ff3-e6f7-7ce1-8a28-85a43fd1bc05','01a27ff3-e6e7-70e1-8bb9-eabbf2a66036','hotel','01a27fe9-a9a6-7400-9278-e61e5d545b87',NULL,NULL,'Bur Dubai 4-Star Hotel (4 Nights with Breakfast)',NULL,NULL,NULL,NULL,1.00,'room',4,0,7500.00,0.00,0,0,0.00,0.00,NULL,'standard',30000.00,'2026-12-16 12:13:40','2026-12-16 12:13:40'),('01a27ff3-e6f8-7f02-9876-d41979546876','01a27ff3-e6e7-70e1-8bb9-eabbf2a66036','activity','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Desert Safari + Dhow Cruise + Burj Khalifa 124F + Visa',NULL,NULL,NULL,NULL,2.00,'pax',1,0,8250.00,0.00,0,0,0.00,0.00,NULL,'standard',16500.00,'2026-12-16 12:13:40','2026-12-16 12:13:40'),('01a27ff3-e6f9-7e10-b349-62722c1cd5da','01a27ff3-e6e7-70e1-8bb9-eabbf2a66036','transport','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1',NULL,NULL,'Return DXB Private Transfers & City Tour Coach',NULL,NULL,NULL,NULL,1.00,'vehicle',1,0,4500.00,0.00,0,0,0.00,0.00,NULL,'standard',4500.00,'2026-12-16 12:13:40','2026-12-16 12:13:40');
/*!40000 ALTER TABLE `package_services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `packages`
--

DROP TABLE IF EXISTS `packages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `packages` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `package_code` varchar(40) NOT NULL,
  `name` varchar(200) NOT NULL,
  `category` varchar(30) NOT NULL DEFAULT 'domestic',
  `duration_days` smallint(5) unsigned NOT NULL DEFAULT 1,
  `duration_nights` smallint(5) unsigned NOT NULL DEFAULT 0,
  `hotel_category` varchar(60) DEFAULT NULL,
  `meal_plan` varchar(40) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'draft',
  `markup` decimal(14,2) NOT NULL DEFAULT 0.00,
  `discount` decimal(14,2) NOT NULL DEFAULT 0.00,
  `commission` decimal(14,2) NOT NULL DEFAULT 0.00,
  `selling_price` decimal(14,2) NOT NULL DEFAULT 0.00,
  `approval_status` varchar(30) NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `packages_company_id_package_code_unique` (`company_id`,`package_code`),
  KEY `packages_company_id_category_status_index` (`company_id`,`category`,`status`),
  CONSTRAINT `packages_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `packages`
--

LOCK TABLES `packages` WRITE;
/*!40000 ALTER TABLE `packages` DISABLE KEYS */;
INSERT INTO `packages` VALUES ('01a27fe9-a9de-7c04-86a3-24e3533d70ff','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-KSH-4N5D','Kashmir Deluxe 4 Night / 5 Days Package','domestic',5,4,'4_star','MAP','active',7875.00,0.00,1500.00,14375.00,'approved','2026-12-16 12:02:29','2026-12-16 12:11:27','2026-12-16 12:11:27'),('01a27fe9-a9e1-767e-b6de-ea90718da705','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-KER-5N6D','Kerala Munnar & Alleppey Houseboat 5N/6D','domestic',6,5,'4_star','MAP','active',9500.00,0.00,2000.00,42500.00,'approved','2026-12-16 12:02:29','2026-12-16 12:11:37','2026-12-16 12:11:37'),('01a27fe9-aa12-7bce-a780-c849b58c730b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-DXB-4N5D','Dubai Super Saver + Burj Khalifa & Safari 4N/5D','international',5,4,'4_star','CP','active',14500.00,2000.00,3500.00,60000.00,'approved','2026-12-16 12:02:29','2026-12-16 12:13:26','2026-12-16 12:13:26'),('01a27fe9-aa22-7ef9-b448-86ee46d60dfd','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-GOA-3N4D','Goa North & South Beach Resort Getaway 3N/4D','domestic',4,3,'4_star','CP','active',4200.00,500.00,1200.00,18000.00,'approved','2026-12-16 12:02:29','2026-12-16 12:13:16','2026-12-16 12:13:16'),('01a27fe9-aa35-7224-92bb-e7da3ccff093','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-BAL-6N7D','Bali Kuta + Ubud Pool Villa Luxury Escape 6N/7D','international',7,6,'5_star','MAP','active',18000.00,2500.00,4500.00,84100.00,'approved','2026-12-16 12:02:29','2026-12-16 12:13:06','2026-12-16 12:13:06'),('01a27ff3-131b-70c4-98be-ae727fa7c883','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-DXB-4N5D-C46','Dubai Super Saver + Burj Khalifa & Safari 4N/5D (Copy)','international',5,4,'4_star','CP','draft',14500.00,2000.00,3500.00,60000.00,'pending','2026-12-16 12:12:46','2026-12-16 12:19:42','2026-12-16 12:19:42'),('01a27ff3-2961-7200-b2eb-ca982d3fea29','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-DXB-4N5D-C46-C25','Dubai Super Saver + Burj Khalifa & Safari 4N/5D (Copy) (Copy)','international',5,4,'4_star','CP','draft',14500.00,2000.00,3500.00,60000.00,'pending','2026-12-16 12:12:52','2026-12-16 12:19:35','2026-12-16 12:19:35'),('01a27ff3-8cf8-7d37-a1ad-a96ad70ff6ef','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-TEST-99','QA Test Package 3N/4D','domestic',4,3,'4_star','MAP','draft',0.00,0.00,0.00,0.00,'pending','2026-12-16 12:13:17','2026-12-16 12:13:28','2026-12-16 12:13:28'),('01a27ff3-e6e7-70e1-8bb9-eabbf2a66036','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-DXB-4N5D-C46-C25-C11','Dubai Super Saver + Burj Khalifa & Safari 4N/5D (Copy) (Copy) (Copy)','international',5,4,'4_star','CP','draft',14500.00,2000.00,3500.00,60000.00,'pending','2026-12-16 12:13:40','2026-12-16 12:13:51','2026-12-16 12:13:51'),('01a27ff8-4141-7a72-8290-7ed561f52f4d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-QA-TEMP','QA Temp Package','domestic',3,2,'4_star','MAP','draft',0.00,0.00,0.00,0.00,'pending','2026-12-16 12:18:25','2026-12-16 12:18:35','2026-12-16 12:18:35'),('01a27ff9-e223-7b8d-a31b-9e9d79eacd83','01a27fe9-9079-7bc2-8dec-dc66361d4a78','PKG-GOA','goa-loyal','domestic',4,3,'3_star','EP','draft',0.00,0.00,0.00,0.00,'pending','2026-12-16 12:20:12','2026-12-16 12:20:12',NULL);
/*!40000 ALTER TABLE `packages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_resets`
--

DROP TABLE IF EXISTS `password_resets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `password_resets` (
  `id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `token_hash` varchar(64) NOT NULL,
  `expires_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `used_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `password_resets_token_hash_unique` (`token_hash`),
  KEY `password_resets_user_id_foreign` (`user_id`),
  CONSTRAINT `password_resets_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_resets`
--

LOCK TABLES `password_resets` WRITE;
/*!40000 ALTER TABLE `password_resets` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_resets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_allocations`
--

DROP TABLE IF EXISTS `payment_allocations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payment_allocations` (
  `id` char(36) NOT NULL,
  `payment_id` char(36) NOT NULL,
  `purchase_invoice_id` char(36) NOT NULL,
  `allocated_amount` decimal(14,2) NOT NULL,
  `allocated_by` char(36) NOT NULL,
  `allocated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `payment_allocations_payment_id_index` (`payment_id`),
  KEY `payment_allocations_purchase_invoice_id_index` (`purchase_invoice_id`),
  CONSTRAINT `payment_allocations_payment_id_foreign` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`),
  CONSTRAINT `payment_allocations_purchase_invoice_id_foreign` FOREIGN KEY (`purchase_invoice_id`) REFERENCES `purchase_invoices` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_allocations`
--

LOCK TABLES `payment_allocations` WRITE;
/*!40000 ALTER TABLE `payment_allocations` DISABLE KEYS */;
/*!40000 ALTER TABLE `payment_allocations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_sessions`
--

DROP TABLE IF EXISTS `payment_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payment_sessions` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `order_ref` varchar(60) NOT NULL,
  `customer_id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `invoice_id` char(36) DEFAULT NULL,
  `amount` decimal(14,2) NOT NULL,
  `currency` varchar(3) NOT NULL DEFAULT 'INR',
  `provider` varchar(40) NOT NULL DEFAULT 'razorpay_hosted',
  `provider_ref` varchar(120) DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'initiated',
  `checkout_url` varchar(255) NOT NULL,
  `receipt_id` char(36) DEFAULT NULL,
  `raw_metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`raw_metadata`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `payment_sessions_order_ref_unique` (`order_ref`),
  UNIQUE KEY `payment_sessions_provider_ref_unique` (`provider_ref`),
  KEY `payment_sessions_company_id_index` (`company_id`),
  KEY `payment_sessions_customer_id_index` (`customer_id`),
  KEY `payment_sessions_booking_id_index` (`booking_id`),
  KEY `payment_sessions_invoice_id_index` (`invoice_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_sessions`
--

LOCK TABLES `payment_sessions` WRITE;
/*!40000 ALTER TABLE `payment_sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `payment_sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payments` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `payment_no` varchar(50) NOT NULL,
  `payment_date` date NOT NULL,
  `vendor_id` char(36) NOT NULL,
  `booking_id` char(36) DEFAULT NULL,
  `amount` decimal(14,2) NOT NULL,
  `unallocated_amount` decimal(14,2) NOT NULL,
  `mode` varchar(30) NOT NULL,
  `bank_account_id` char(36) DEFAULT NULL,
  `reference` varchar(100) DEFAULT NULL,
  `is_approved_advance` tinyint(1) NOT NULL DEFAULT 0,
  `approved_by` char(36) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'posted',
  `journal_entry_id` char(36) DEFAULT NULL,
  `created_by` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `payments_company_id_payment_no_unique` (`company_id`,`payment_no`),
  KEY `payments_company_id_index` (`company_id`),
  KEY `payments_payment_date_index` (`payment_date`),
  KEY `payments_vendor_id_index` (`vendor_id`),
  KEY `payments_booking_id_index` (`booking_id`),
  KEY `payments_bank_account_id_index` (`bank_account_id`),
  KEY `payments_journal_entry_id_index` (`journal_entry_id`),
  KEY `payments_created_by_index` (`created_by`),
  CONSTRAINT `payments_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES ('01a27fe9-abde-78b4-8709-751cd8808dda','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/PAY/105394','2026-12-15','01a27fe9-a9a6-7400-9278-e61e5d545b87','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',8000.00,0.00,'neft','01a27fe9-abcb-7add-9f13-12fece18f033','NEFT-KSH-88219',1,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','posted',NULL,'01a27fe9-a466-7049-a2bf-46afc2d492fb','2026-12-16 12:02:30','2026-12-16 12:02:30');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `performance_snapshots`
--

DROP TABLE IF EXISTS `performance_snapshots`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `performance_snapshots` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `employee_id` char(36) NOT NULL,
  `period` varchar(30) NOT NULL,
  `leads_assigned` int(11) NOT NULL DEFAULT 0,
  `leads_converted` int(11) NOT NULL DEFAULT 0,
  `bookings_count` int(11) NOT NULL DEFAULT 0,
  `attributed_revenue` decimal(14,2) NOT NULL DEFAULT 0.00,
  `computed_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `performance_snapshots_company_id_index` (`company_id`),
  KEY `performance_snapshots_employee_id_index` (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `performance_snapshots`
--

LOCK TABLES `performance_snapshots` WRITE;
/*!40000 ALTER TABLE `performance_snapshots` DISABLE KEYS */;
INSERT INTO `performance_snapshots` VALUES ('01a28071-cbdd-7d74-a8e2-91fd96bb9ab0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aaa-73df-8f4a-1b170197eb86','2026-12',4,0,0,0.00,'2026-12-16 14:31:11','2026-12-16 14:31:11','2026-12-16 14:31:11'),('01a28071-f999-7a0c-bb59-acfc639be5e3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-9aaa-73df-8f4a-1b170197eb86','2026-12',4,0,0,0.00,'2026-12-16 14:31:22','2026-12-16 14:31:22','2026-12-16 14:31:22'),('01a28071-fb07-76b8-8ba6-c30613865bff','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a46f-7558-82a8-9b063740e15f','2026-12',0,0,0,0.00,'2026-12-16 14:31:23','2026-12-16 14:31:23','2026-12-16 14:31:23');
/*!40000 ALTER TABLE `performance_snapshots` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `permissions` (
  `id` char(36) NOT NULL,
  `module` varchar(60) NOT NULL,
  `action` varchar(40) NOT NULL,
  `scope` varchar(20) NOT NULL DEFAULT 'all',
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permissions_module_action_scope_unique` (`module`,`action`,`scope`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES ('01a27fe9-9080-7c00-b107-e556016340f5','dashboard','view','own','View dashboard (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9083-7072-b28f-f4dd44027127','dashboard','view','team','View dashboard (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9084-796c-8417-38a77e265556','dashboard','view','all','View dashboard (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9085-7e9f-9994-d34dbeb6e1da','dashboard','create','own','Create dashboard (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9087-72e5-b544-824535270f71','dashboard','create','team','Create dashboard (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9088-7726-8db4-d95e5c41ea00','dashboard','create','all','Create dashboard (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9089-7c56-b9a8-8a4a80bc59d5','dashboard','edit','own','Edit dashboard (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-908b-7137-bfa4-7972a2dfd328','dashboard','edit','team','Edit dashboard (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-908c-7a14-a2c8-608350c5bee7','dashboard','edit','all','Edit dashboard (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-908e-751e-a054-d5eb31a7fc6c','dashboard','assign','own','Assign dashboard (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9090-74c8-8b57-87058bceaab0','dashboard','assign','team','Assign dashboard (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9091-7d64-b239-ae39491a3f33','dashboard','assign','all','Assign dashboard (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9093-75a9-8ed3-61da98beb21a','dashboard','approve','own','Approve dashboard (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9094-7cf9-88e6-1c4433a936cd','dashboard','approve','team','Approve dashboard (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9096-7b47-894a-c296c41393cf','dashboard','approve','all','Approve dashboard (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9098-7666-94a6-3a5672d8e419','dashboard','post','own','Post dashboard (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9099-7f60-a71e-c20c27d4610e','dashboard','post','team','Post dashboard (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-909b-76f1-b3e9-dc39f92b9d88','dashboard','post','all','Post dashboard (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-909c-7fb6-b5a0-dc92207e804f','dashboard','cancel','own','Cancel dashboard (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-909e-766a-b5d5-30dd43fbdfa0','dashboard','cancel','team','Cancel dashboard (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-909f-7f74-9487-6be1836906e9','dashboard','cancel','all','Cancel dashboard (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90a1-7ba1-9891-ac813a50573d','dashboard','export','own','Export dashboard (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90a3-73fb-9653-a61e9e9dcff2','dashboard','export','team','Export dashboard (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90a4-7c49-91ec-9feec32d975e','dashboard','export','all','Export dashboard (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90a6-73eb-9904-6c73eb7d3b07','dashboard','administer','own','Administer dashboard (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90a7-7b2f-b6e2-f73765728f17','dashboard','administer','team','Administer dashboard (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90a9-72f9-add2-96e436e583f3','dashboard','administer','all','Administer dashboard (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90aa-7d78-91fa-f70e66e52ee5','dashboard','reveal','own','Reveal dashboard (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90ac-7b37-ab47-40874992616d','dashboard','reveal','team','Reveal dashboard (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90ae-7712-80df-9971780aaec9','dashboard','reveal','all','Reveal dashboard (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90b0-74b0-b534-b64385369d8a','users','view','own','View users (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90b1-7dd7-8df7-58862f83abf6','users','view','team','View users (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90b3-7b12-a6e5-af44a9741c95','users','view','all','View users (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90b5-7702-92ca-a2437daf6781','users','create','own','Create users (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90b7-74bc-b8cf-36f36dfb95f3','users','create','team','Create users (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90b9-724d-a1b0-ef5d632ca35b','users','create','all','Create users (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90ba-7a7e-a154-4b6038e1f08e','users','edit','own','Edit users (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90bc-7024-92fc-d420151e1678','users','edit','team','Edit users (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90bd-7a10-8f0d-ea939528251e','users','edit','all','Edit users (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90bf-7831-8adf-4d58a05624ee','users','assign','own','Assign users (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90c1-7866-8876-a040fc006bac','users','assign','team','Assign users (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90c3-7560-9722-22e25910ace8','users','assign','all','Assign users (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90c4-7eed-bc45-36d7e7899823','users','approve','own','Approve users (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90c6-7620-b48b-2ce4b0c42495','users','approve','team','Approve users (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90c8-7147-bc15-304eaea7dcf9','users','approve','all','Approve users (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90c9-794f-969a-8cf85f89027e','users','post','own','Post users (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90ca-7ed4-80a0-34c026720ea8','users','post','team','Post users (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90cc-7251-bfd8-d0acd9b5deac','users','post','all','Post users (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90cd-7b89-b5b6-69a80ccbb427','users','cancel','own','Cancel users (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90cf-7400-a153-40cf40ea3385','users','cancel','team','Cancel users (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90d1-7231-ab3f-00e4303cb4ef','users','cancel','all','Cancel users (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90d3-7020-8cee-59194eac3008','users','export','own','Export users (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90d4-78e1-8f3d-42bd3348945b','users','export','team','Export users (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90d6-762d-b429-8155ab8108fc','users','export','all','Export users (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90d8-710e-b7ae-fddfa49839dc','users','administer','own','Administer users (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90d9-78c8-9c84-0bd58f2b8e44','users','administer','team','Administer users (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90db-75be-aa1e-449f53076605','users','administer','all','Administer users (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90dd-7656-8751-8d088fbf4a64','users','reveal','own','Reveal users (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90df-7228-844b-4e8607b0e4a1','users','reveal','team','Reveal users (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90e0-7ed9-8701-bd648129e508','users','reveal','all','Reveal users (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90e2-790e-85fb-bee709b620f7','roles','view','own','View roles (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90e4-730e-9ba2-112c11e51d50','roles','view','team','View roles (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90e6-7041-bb4f-c51cf6afce75','roles','view','all','View roles (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90e7-7b2f-902e-afed07449d5c','roles','create','own','Create roles (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90e9-75e7-ade2-3860fb28d5d5','roles','create','team','Create roles (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90ea-7da5-8275-cc7e6bee062c','roles','create','all','Create roles (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90ec-7743-846d-0c79f15fbec8','roles','edit','own','Edit roles (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90ed-7d22-aeeb-afb3cc38d49e','roles','edit','team','Edit roles (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90ef-75a1-be66-02ef5f7dfc2f','roles','edit','all','Edit roles (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90f0-7f3f-94a5-63dbc3174e94','roles','assign','own','Assign roles (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90f2-7262-86c5-c82c0bae6002','roles','assign','team','Assign roles (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90f3-75a1-ab2e-bf5bc98628fe','roles','assign','all','Assign roles (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90f4-7818-a029-f9eb575f8140','roles','approve','own','Approve roles (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90f6-73e7-b5f3-2fd5b49ac7d0','roles','approve','team','Approve roles (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90f7-7f74-95e5-4c9cdbd79bda','roles','approve','all','Approve roles (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90f9-7906-ada7-250b168bd2cd','roles','post','own','Post roles (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90fb-7631-9b50-d1f8f03330b4','roles','post','team','Post roles (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90fc-7fe3-a79c-0cc07c743da4','roles','post','all','Post roles (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90fe-76d0-802b-5eb69037638b','roles','cancel','own','Cancel roles (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-90ff-7ad4-a57c-87d27ec86a15','roles','cancel','team','Cancel roles (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9100-7e31-b11b-c27088620276','roles','cancel','all','Cancel roles (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9102-7239-b5ac-5a6f64aa8a81','roles','export','own','Export roles (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9103-78d0-ab2b-39e91f8df6c4','roles','export','team','Export roles (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9105-7702-9e65-a531b447a6bd','roles','export','all','Export roles (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9107-77c6-90c0-ed8370d45007','roles','administer','own','Administer roles (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9109-7a56-bfbb-e4376dbee077','roles','administer','team','Administer roles (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-910b-7c00-af0e-ad71daf5bbeb','roles','administer','all','Administer roles (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-910d-7e4d-b00e-2960ce5761af','roles','reveal','own','Reveal roles (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9110-705e-865d-10419623c62c','roles','reveal','team','Reveal roles (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9111-7d60-b2b1-d553e0762da8','roles','reveal','all','Reveal roles (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9113-7bf7-91ad-ce08dec8489a','permissions','view','own','View permissions (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9115-75b2-8fd9-0d2170008ffe','permissions','view','team','View permissions (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9116-7def-a810-2e270074a54d','permissions','view','all','View permissions (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9118-7beb-8498-0985ec643579','permissions','create','own','Create permissions (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-911b-70b4-8343-edebc060824d','permissions','create','team','Create permissions (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-911d-76f1-bf5a-d91f8c7aeb4c','permissions','create','all','Create permissions (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9120-7839-bc4d-ceb417d6e74d','permissions','edit','own','Edit permissions (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9122-7cc8-82ac-bf0797ec9981','permissions','edit','team','Edit permissions (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9124-7e62-a28c-a07790f92078','permissions','edit','all','Edit permissions (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9126-7e39-90f2-e33ba19306e6','permissions','assign','own','Assign permissions (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9128-7d02-9054-28e0a25d70b7','permissions','assign','team','Assign permissions (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-912a-7d22-9dec-3d20eb8a846d','permissions','assign','all','Assign permissions (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-912c-7eb0-9627-6f4d981ab52d','permissions','approve','own','Approve permissions (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-912e-79a1-bbd0-b7e5e0ce7089','permissions','approve','team','Approve permissions (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9130-746e-be0f-1765387af2f9','permissions','approve','all','Approve permissions (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9131-7e20-a0e3-2382f937b0dc','permissions','post','own','Post permissions (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9133-7a00-972a-8f431451b7cf','permissions','post','team','Post permissions (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9135-7989-93ce-00e46db64b40','permissions','post','all','Post permissions (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9137-798d-b325-4949c2c4b289','permissions','cancel','own','Cancel permissions (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9139-7b0e-a9c2-db6cd67e58bb','permissions','cancel','team','Cancel permissions (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-913c-70a7-86b7-c9e55a0669a7','permissions','cancel','all','Cancel permissions (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-913e-773b-92f9-9452382f010b','permissions','export','own','Export permissions (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9140-7ced-9a37-760bdca68e4a','permissions','export','team','Export permissions (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9142-7e3d-94de-be7fe9ac9a49','permissions','export','all','Export permissions (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9144-786e-9153-3d3702240eaa','permissions','administer','own','Administer permissions (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9146-7a35-bf05-acdcfc3f16f4','permissions','administer','team','Administer permissions (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9148-7c1c-b3a5-33d43dbcbc31','permissions','administer','all','Administer permissions (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-914b-7181-9f28-496197702649','permissions','reveal','own','Reveal permissions (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-914d-708b-8cbd-37f199380ba4','permissions','reveal','team','Reveal permissions (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-914e-7c2d-94c2-516a6790b291','permissions','reveal','all','Reveal permissions (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9150-7747-95e0-1e0cd0a5f13f','company','view','own','View company (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9152-7c31-aac9-1876ce3395f4','company','view','team','View company (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9155-730e-99cc-0b8c29bd329a','company','view','all','View company (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9157-7902-8584-9b602e8aef03','company','create','own','Create company (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-915a-748b-b305-da1d88d3010e','company','create','team','Create company (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-915c-7da1-9f51-c7366c5f9b6b','company','create','all','Create company (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-915f-750e-b1ad-e0b3554d7a7e','company','edit','own','Edit company (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9163-715c-89b3-e07429512907','company','edit','team','Edit company (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9166-72a3-9687-0ed80f018d70','company','edit','all','Edit company (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9169-7b06-a417-61817d5c423b','company','assign','own','Assign company (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-916c-79ef-8cab-efbad1ecd788','company','assign','team','Assign company (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9171-7e7a-a3ae-c3d4fe24fee6','company','assign','all','Assign company (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9176-75b2-80e7-2bc590c78abd','company','approve','own','Approve company (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9179-784d-984d-15f0b26602e8','company','approve','team','Approve company (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-917c-7716-a26a-a237714e168d','company','approve','all','Approve company (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-917f-7f7c-abe9-ced7255fd56c','company','post','own','Post company (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9183-74d4-98a7-6bc6b409bf5d','company','post','team','Post company (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9187-70fd-816e-a7731e0c461f','company','post','all','Post company (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-918b-703d-a08a-90ebbf2903dd','company','cancel','own','Cancel company (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-918e-7eed-a6ea-091979cfa46d','company','cancel','team','Cancel company (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9193-7389-9aab-ffb8c029ea98','company','cancel','all','Cancel company (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9196-72c0-83ce-f4880e250c94','company','export','own','Export company (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9199-701c-93e2-b41be17df751','company','export','team','Export company (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-919c-714b-92ec-366f9561939e','company','export','all','Export company (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91a1-7391-8956-9137aa07d28c','company','administer','own','Administer company (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91a7-768f-b810-bd4e98fbdb81','company','administer','team','Administer company (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91aa-7ac8-830e-29ff3217d1f7','company','administer','all','Administer company (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91af-7af9-9e78-7cabdd7084c1','company','reveal','own','Reveal company (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91b4-7bca-ad0d-a4b43912340a','company','reveal','team','Reveal company (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91b9-7178-bdf7-448649f0ee37','company','reveal','all','Reveal company (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91bd-753f-86dc-c4b59252c6e1','numbering','view','own','View numbering (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91c3-7516-95a9-49cfd3509937','numbering','view','team','View numbering (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91c7-7cc8-98ca-0858d128404e','numbering','view','all','View numbering (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91cc-791e-9ad9-c286a50e5bb3','numbering','create','own','Create numbering (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91d1-719d-b833-ea65adc8732c','numbering','create','team','Create numbering (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91d4-7839-9a64-a8cb78d9593b','numbering','create','all','Create numbering (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91d9-73b6-bb7e-e3a8b58ccaf1','numbering','edit','own','Edit numbering (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91dc-754f-b130-2ae64f9cfed1','numbering','edit','team','Edit numbering (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91df-7958-92e3-af771ba6648e','numbering','edit','all','Edit numbering (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91e2-7628-a150-0253b624ffdb','numbering','assign','own','Assign numbering (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91e6-7c10-8dc4-b7f0456c50f7','numbering','assign','team','Assign numbering (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91ea-75f7-952b-b9e932e8c6df','numbering','assign','all','Assign numbering (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91ee-7506-b4e3-2bd1556a328a','numbering','approve','own','Approve numbering (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91f1-70e5-bde8-d8d06775973e','numbering','approve','team','Approve numbering (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91f5-7887-b188-5d037df3171b','numbering','approve','all','Approve numbering (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91f9-727a-a127-a09fb7a3d50a','numbering','post','own','Post numbering (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-91fc-7bb2-b935-d37d49ae1e30','numbering','post','team','Post numbering (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9200-7b9d-8621-c149d69a221a','numbering','post','all','Post numbering (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9204-79eb-9137-0f742c941274','numbering','cancel','own','Cancel numbering (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9207-7e93-866c-99f982b6dc1a','numbering','cancel','team','Cancel numbering (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-920a-7deb-a5ab-87e994d706fd','numbering','cancel','all','Cancel numbering (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-920c-7e51-a31a-7cdeb248a5d4','numbering','export','own','Export numbering (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9212-73be-ad60-6f5ba5141ec0','numbering','export','team','Export numbering (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9215-764d-85c2-9fcaa9de92dd','numbering','export','all','Export numbering (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9219-7d7c-b7e9-9245f571d73a','numbering','administer','own','Administer numbering (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-921e-7ef9-bbdd-e28fedab5e8d','numbering','administer','team','Administer numbering (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9221-7e49-bc3f-30b3a8ab9c34','numbering','administer','all','Administer numbering (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9225-72c8-992f-7a940e35b051','numbering','reveal','own','Reveal numbering (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-922a-7e93-8cf4-ecddbc4a8e69','numbering','reveal','team','Reveal numbering (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-922e-7968-b6d3-713badc54812','numbering','reveal','all','Reveal numbering (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9233-7395-a796-57e8c19d2bf0','approval_limits','view','own','View approval_limits (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9238-729b-8dff-77cf4e2f0bc1','approval_limits','view','team','View approval_limits (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-923b-7be3-ab74-f2f9ef6726fc','approval_limits','view','all','View approval_limits (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9240-7360-a690-8c3b04bfb9b5','approval_limits','create','own','Create approval_limits (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9243-76a7-9a8f-45e4efc3e3b3','approval_limits','create','team','Create approval_limits (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9247-7737-9d04-ff95b20df2ab','approval_limits','create','all','Create approval_limits (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-924b-7235-9092-3136ce948388','approval_limits','edit','own','Edit approval_limits (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-924f-7c5e-9e38-e7d37123383c','approval_limits','edit','team','Edit approval_limits (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9252-7d70-a2a0-ced9897cf870','approval_limits','edit','all','Edit approval_limits (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9257-7439-90e5-a0dc79e5792f','approval_limits','assign','own','Assign approval_limits (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-925a-7ca3-a52b-89c219d91c74','approval_limits','assign','team','Assign approval_limits (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-925e-7d58-935b-5a580dcbeca4','approval_limits','assign','all','Assign approval_limits (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9262-71d2-949f-df71604a08a4','approval_limits','approve','own','Approve approval_limits (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9266-751a-b1c0-4771c9165e25','approval_limits','approve','team','Approve approval_limits (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9269-79c6-9354-d46571a7ca2d','approval_limits','approve','all','Approve approval_limits (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-926d-7051-b3e5-f6e8c565c574','approval_limits','post','own','Post approval_limits (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-926f-79ef-ae6d-7cb4838e9744','approval_limits','post','team','Post approval_limits (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9273-735c-b85b-114a1e9c59d9','approval_limits','post','all','Post approval_limits (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9276-7224-89c5-53cba52d14ca','approval_limits','cancel','own','Cancel approval_limits (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9279-77c2-afc4-c2f42a43657f','approval_limits','cancel','team','Cancel approval_limits (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-927b-76cc-9e50-104ce6aaf6e5','approval_limits','cancel','all','Cancel approval_limits (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-927e-7526-8471-f57f43659706','approval_limits','export','own','Export approval_limits (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9280-7ea7-abac-c8cfe17bc2af','approval_limits','export','team','Export approval_limits (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9282-7cb0-87e0-22179738ff87','approval_limits','export','all','Export approval_limits (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9286-71a5-908b-7ad342825c4e','approval_limits','administer','own','Administer approval_limits (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9288-7585-a94d-1325bd75e717','approval_limits','administer','team','Administer approval_limits (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-928a-7edd-9b36-8f978574b960','approval_limits','administer','all','Administer approval_limits (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-928d-7b4b-aeec-5a5bb5f720bc','approval_limits','reveal','own','Reveal approval_limits (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-928f-79f7-b092-c75bbd7d92a6','approval_limits','reveal','team','Reveal approval_limits (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9291-7b58-87cd-7b1441307929','approval_limits','reveal','all','Reveal approval_limits (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9294-726e-8103-d7d1e8a868ea','audit_logs','view','own','View audit_logs (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9295-7e97-9598-1574b37d4625','audit_logs','view','team','View audit_logs (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9297-77ae-ab45-4cc7faf93747','audit_logs','view','all','View audit_logs (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-929a-718d-8c32-5444353669cb','audit_logs','create','own','Create audit_logs (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-929b-7dba-ac24-08956ecc32e0','audit_logs','create','team','Create audit_logs (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-929d-7b1e-9f4a-d3af83c49c29','audit_logs','create','all','Create audit_logs (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-929f-7d3b-b4f2-7951ec4e65f2','audit_logs','edit','own','Edit audit_logs (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92a2-70b4-b25a-f04943acfcfa','audit_logs','edit','team','Edit audit_logs (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92a3-7edd-89ab-cf81e0041601','audit_logs','edit','all','Edit audit_logs (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92a5-7e2d-aa03-15a96d950aae','audit_logs','assign','own','Assign audit_logs (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92a8-79c2-9047-91a6624d6510','audit_logs','assign','team','Assign audit_logs (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92aa-78c8-9ec0-897d049507b4','audit_logs','assign','all','Assign audit_logs (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92ac-7706-a0d7-fc30110d26d6','audit_logs','approve','own','Approve audit_logs (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92af-772f-b919-12ebd5750a58','audit_logs','approve','team','Approve audit_logs (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92b1-79ae-a9db-14c780a9bdd5','audit_logs','approve','all','Approve audit_logs (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92b3-7995-bff9-b2c125d5e412','audit_logs','post','own','Post audit_logs (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92b6-7818-9cb5-d879870fdf92','audit_logs','post','team','Post audit_logs (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92b8-75be-8e8f-9a7ae7bdd20d','audit_logs','post','all','Post audit_logs (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92ba-710e-84fa-e1c755297f0b','audit_logs','cancel','own','Cancel audit_logs (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92bd-7035-ac82-76c5f412a849','audit_logs','cancel','team','Cancel audit_logs (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92bf-7112-981b-e8c20289dea7','audit_logs','cancel','all','Cancel audit_logs (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92c0-7c20-a4e6-8719e575615b','audit_logs','export','own','Export audit_logs (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92c3-7385-8ae8-b5e4fca43b71','audit_logs','export','team','Export audit_logs (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92c5-72f5-b7e9-d0f7283b67a7','audit_logs','export','all','Export audit_logs (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92c7-7083-afbe-d15abcfe5590','audit_logs','administer','own','Administer audit_logs (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92c8-7def-8e32-71acd4ac5a2a','audit_logs','administer','team','Administer audit_logs (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92cb-7276-94b7-35ad1367c2a8','audit_logs','administer','all','Administer audit_logs (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92cc-7da5-b5ec-6634bc852619','audit_logs','reveal','own','Reveal audit_logs (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92ce-79df-9bfe-63c5c88d2082','audit_logs','reveal','team','Reveal audit_logs (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92d0-7c31-905b-e72c29758ac9','audit_logs','reveal','all','Reveal audit_logs (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92d2-7b2f-9c01-55b35b2c8835','system_health','view','own','View system_health (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92d4-7641-a0b9-37d18fde115a','system_health','view','team','View system_health (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92d6-721c-9cd8-87fa978f2196','system_health','view','all','View system_health (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92d8-747e-a8ca-384963922788','system_health','create','own','Create system_health (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92da-7122-89a1-46da912d76f9','system_health','create','team','Create system_health (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92db-790a-a2ad-548ba4191d9f','system_health','create','all','Create system_health (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92dd-70f9-a2aa-0d5495616a16','system_health','edit','own','Edit system_health (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92de-7ed9-85ac-39edf0bda599','system_health','edit','team','Edit system_health (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92e0-7f43-951f-81214b87dad7','system_health','edit','all','Edit system_health (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92e2-7edd-b32f-66fc7c5f7a4d','system_health','assign','own','Assign system_health (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92e4-7f81-86f5-3e4ce6bcdccb','system_health','assign','team','Assign system_health (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92e6-7a7a-9862-7caf9d0a354e','system_health','assign','all','Assign system_health (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92e8-76d4-b7b3-30051a94a0c6','system_health','approve','own','Approve system_health (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92ea-7302-8270-739bf54f9d19','system_health','approve','team','Approve system_health (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92eb-7ff7-b969-19fb6dce13b9','system_health','approve','all','Approve system_health (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92ed-7f3f-8f6e-fccd445be368','system_health','post','own','Post system_health (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92ef-7d2b-9c91-ffd51b011b7e','system_health','post','team','Post system_health (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92f1-7ad9-8181-d40f7b8a594f','system_health','post','all','Post system_health (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92f3-796c-9ee2-a219556eb678','system_health','cancel','own','Cancel system_health (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92f5-7876-ad3b-c9b7e76efa26','system_health','cancel','team','Cancel system_health (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92f7-7866-b37e-458c64e85f19','system_health','cancel','all','Cancel system_health (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92f9-76b4-96d2-2d8fa67867db','system_health','export','own','Export system_health (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92fb-7608-a8b9-b83d24863c7a','system_health','export','team','Export system_health (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92fd-7483-a830-b52885303ea7','system_health','export','all','Export system_health (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-92fe-7ee1-8014-75364ec1619f','system_health','administer','own','Administer system_health (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9300-7c2d-bb61-15aa35b5a5b7','system_health','administer','team','Administer system_health (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9302-7cb0-9ecc-dd0033797e7f','system_health','administer','all','Administer system_health (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9304-790e-b858-0252ccbe0fc4','system_health','reveal','own','Reveal system_health (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9306-7483-b3f1-d800681e3b8e','system_health','reveal','team','Reveal system_health (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9308-7312-83ef-68cf913f0e69','system_health','reveal','all','Reveal system_health (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-930a-7235-a4c2-fdc53f76f32c','files','view','own','View files (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-930c-712b-a680-cdca5c077956','files','view','team','View files (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-930e-751a-a86a-f1a04562cd0d','files','view','all','View files (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9311-7512-b81e-5cbeca908082','files','create','own','Create files (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9313-7b85-bab7-1ea2e1347571','files','create','team','Create files (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9316-7b74-bcdb-62792d72e578','files','create','all','Create files (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-931a-7fa1-ab35-1799322f9b8e','files','edit','own','Edit files (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-931f-70f1-9303-76a7e3a08202','files','edit','team','Edit files (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9322-7a10-a5d3-da546afbe9b0','files','edit','all','Edit files (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9325-7fae-a5d2-e601f283d0cb','files','assign','own','Assign files (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9329-775c-8693-35a6250c3bd9','files','assign','team','Assign files (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-932c-7c41-81d9-a5d74e0dd4c9','files','assign','all','Assign files (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-932f-7f2f-951a-2325c4313339','files','approve','own','Approve files (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9332-77e7-b682-73194c785f3e','files','approve','team','Approve files (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9335-71b2-9ee9-ff44abf0b3f8','files','approve','all','Approve files (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9337-7476-ac5f-c331e5be73ab','files','post','own','Post files (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9339-787e-a2d0-04ed161de332','files','post','team','Post files (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-933b-7897-a69d-3aed0757d6a3','files','post','all','Post files (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-933d-7ddb-8c74-3b451099b888','files','cancel','own','Cancel files (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9340-7ad9-9b7b-81ba93d1451b','files','cancel','team','Cancel files (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9342-7dce-b09e-f0d09e7dcaff','files','cancel','all','Cancel files (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9346-71eb-8485-25033ed506b1','files','export','own','Export files (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9349-71be-ad52-904afe40d9dd','files','export','team','Export files (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-934c-716c-b2d5-c1e26031b0cf','files','export','all','Export files (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-934f-7497-949e-3476949b82a1','files','administer','own','Administer files (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9351-7970-baf0-6148097e1320','files','administer','team','Administer files (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9354-713f-b79a-d4f045c6681e','files','administer','all','Administer files (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9356-720c-a3f7-7a5f92cc313e','files','reveal','own','Reveal files (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9358-76d4-bb81-a0ed024453fd','files','reveal','team','Reveal files (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-935a-73a9-a14d-b17a309189f1','files','reveal','all','Reveal files (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-935c-7978-bc7b-0e0e7f6a9ada','leads','view','own','View leads (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-935e-7781-a0c0-23d4add730d7','leads','view','team','View leads (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9360-73a5-8c90-ee821d2956d1','leads','view','all','View leads (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9362-7b53-818a-58302f463c16','leads','create','own','Create leads (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9364-7a76-9f4d-65df6c8d070e','leads','create','team','Create leads (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9366-7849-9678-919f9b858cd8','leads','create','all','Create leads (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9368-7591-be70-c95981660d04','leads','edit','own','Edit leads (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-936a-7c76-b6d2-a01aac0bf34e','leads','edit','team','Edit leads (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-936c-7e9b-b14d-ac8b7ebc1d92','leads','edit','all','Edit leads (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-936f-7031-97e7-a5b7f35dd1bf','leads','assign','own','Assign leads (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9372-71f3-a035-18fb7ec67b9e','leads','assign','team','Assign leads (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9374-78e1-9341-d869294229cc','leads','assign','all','Assign leads (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9377-71b2-8ee9-dffbaeec820a','leads','approve','own','Approve leads (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9379-7c45-81b6-b3c45a6b034a','leads','approve','team','Approve leads (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-937d-78d4-afc1-fbf0a383899f','leads','approve','all','Approve leads (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9380-792b-a98e-9e262bf641e3','leads','post','own','Post leads (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9382-7b4f-be86-9492ef365f99','leads','post','team','Post leads (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9384-7fdf-8888-1e3ab02ee794','leads','post','all','Post leads (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9387-7558-be2f-12e878b04dd6','leads','cancel','own','Cancel leads (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9389-7614-9f7a-6b26b011f7db','leads','cancel','team','Cancel leads (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-938b-77a1-aca0-35426b489d2d','leads','cancel','all','Cancel leads (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-938d-7bd7-b34d-2e583a3e212f','leads','export','own','Export leads (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-938f-7e20-b806-09b85bb948c9','leads','export','team','Export leads (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9391-7fba-9236-4b2cb392b40d','leads','export','all','Export leads (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9394-7a49-9e96-6b3affc19898','leads','administer','own','Administer leads (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9396-7978-bc75-c923646705a6','leads','administer','team','Administer leads (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9398-7ac8-a525-3d263cf85e2d','leads','administer','all','Administer leads (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-939b-75e7-a209-8a0586b996c5','leads','reveal','own','Reveal leads (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-939d-79a5-bcfe-0b30174ffe00','leads','reveal','team','Reveal leads (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-939f-7ce5-89cd-1f29227c090d','leads','reveal','all','Reveal leads (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93a2-76f1-9466-0adafda5bc30','quotations','view','own','View quotations (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93a4-7dbe-9220-c9de9483744e','quotations','view','team','View quotations (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93a6-7db6-91b1-a98fba1eda69','quotations','view','all','View quotations (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93a8-7f68-b72c-7f998d832da2','quotations','create','own','Create quotations (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93aa-7eb0-ad06-bc012df58a34','quotations','create','team','Create quotations (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93ad-7333-a297-24a5ae85b280','quotations','create','all','Create quotations (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93af-7c7a-a454-f6ccd0027995','quotations','edit','own','Edit quotations (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93b2-79ca-8dff-7964efdfc55e','quotations','edit','team','Edit quotations (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93b5-70cc-b7d1-098078fcf3f5','quotations','edit','all','Edit quotations (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93b7-765e-a86c-14608132c26c','quotations','assign','own','Assign quotations (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93b9-7828-b87c-4f0521271e12','quotations','assign','team','Assign quotations (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93bb-7c6e-a32d-12c906611206','quotations','assign','all','Assign quotations (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93be-7333-a7b9-91f19d4e21da','quotations','approve','own','Approve quotations (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93c0-72e1-84b7-5465df790457','quotations','approve','team','Approve quotations (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93c2-712b-b673-5a843e9413bb','quotations','approve','all','Approve quotations (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93c4-70a3-b191-1e201d1d5b24','quotations','post','own','Post quotations (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93c5-7cb0-872f-a0c91118c2b2','quotations','post','team','Post quotations (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93c7-7a0c-9439-61a905482b82','quotations','post','all','Post quotations (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93c9-787e-97b4-75b9df5539ab','quotations','cancel','own','Cancel quotations (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93cb-7db2-9d96-139bcb1c0489','quotations','cancel','team','Cancel quotations (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93cd-7ec4-96ed-25a355691477','quotations','cancel','all','Cancel quotations (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93cf-7cf5-b7fa-6bad1ffcb2df','quotations','export','own','Export quotations (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93d1-7e08-892e-66053a7654d6','quotations','export','team','Export quotations (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93d3-7e1c-9494-dcf53fe8f1df','quotations','export','all','Export quotations (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93d5-7b33-8ba7-e76f72191439','quotations','administer','own','Administer quotations (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93d7-79a1-959d-e82cc7230d85','quotations','administer','team','Administer quotations (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93d9-78d4-a0a4-80b30cd99ddf','quotations','administer','all','Administer quotations (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93db-7981-bff1-238633bf2b43','quotations','reveal','own','Reveal quotations (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93dd-78ac-a998-a8a509cd004c','quotations','reveal','team','Reveal quotations (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93e0-7008-b4b0-41b6d423b888','quotations','reveal','all','Reveal quotations (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93e2-7441-afe3-c2fd56888b86','bookings','view','own','View bookings (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93e4-76e9-91e9-a504e7d5e05d','bookings','view','team','View bookings (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93e7-7c6e-90f4-cdbdaf3a27e2','bookings','view','all','View bookings (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93e9-7eed-8f84-5ca775530eb0','bookings','create','own','Create bookings (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93eb-7ff3-a3b0-564efbcab144','bookings','create','team','Create bookings (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93ee-77c2-9f11-bde86ee51b2d','bookings','create','all','Create bookings (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93f0-7831-a587-49b56d326094','bookings','edit','own','Edit bookings (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93f2-7ad4-a2f8-55618bfbd004','bookings','edit','team','Edit bookings (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93f5-7c39-81c0-5aee907d105f','bookings','edit','all','Edit bookings (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93f8-747a-a0d0-63e100dd8001','bookings','assign','own','Assign bookings (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93fa-7687-b01b-13e03804c16c','bookings','assign','team','Assign bookings (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93fc-7dba-b7ca-62f2939fd6f8','bookings','assign','all','Assign bookings (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-93fe-7b02-b170-af1b45cbda00','bookings','approve','own','Approve bookings (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9400-7af9-9c81-31bd106d784f','bookings','approve','team','Approve bookings (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9402-7d81-9629-8472df0edfce','bookings','approve','all','Approve bookings (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9404-7e7a-b813-f615a2997e37','bookings','post','own','Post bookings (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9407-72e9-b22c-fd822a0145cf','bookings','post','team','Post bookings (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9409-7537-b786-a32f4be69b2f','bookings','post','all','Post bookings (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-940b-75ce-ab8c-a0bd86ca5917','bookings','cancel','own','Cancel bookings (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-940d-72b0-bd96-3f6db2e78ba3','bookings','cancel','team','Cancel bookings (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-940e-7f7c-9de1-c07f5d637d9b','bookings','cancel','all','Cancel bookings (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9411-734b-a9a2-aa6f6fe8c03c','bookings','export','own','Export bookings (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9413-74f5-b6c1-677754427735','bookings','export','team','Export bookings (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9416-715c-b9fb-be0f66c31f62','bookings','export','all','Export bookings (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9418-7a9b-9c9e-21343ec6ba2d','bookings','administer','own','Administer bookings (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-941a-7c08-bb0c-3681b37a7cd6','bookings','administer','team','Administer bookings (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-941c-7ab0-8587-61d8d2569b8b','bookings','administer','all','Administer bookings (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-941f-7062-bb6a-ec6fe08863e0','bookings','reveal','own','Reveal bookings (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9421-7220-aa9f-1af6cc014b22','bookings','reveal','team','Reveal bookings (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9423-7218-ab59-f2e620aa3cd3','bookings','reveal','all','Reveal bookings (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9425-7f74-afba-4d190485b54a','invoices','view','own','View invoices (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9428-76c0-a55f-7cf18a09d630','invoices','view','team','View invoices (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-942a-78ac-bec0-1bbacccec5c3','invoices','view','all','View invoices (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-942c-7d16-9d9e-fed9dc79a887','invoices','create','own','Create invoices (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-942f-725a-abf0-f515eebeb3cf','invoices','create','team','Create invoices (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9431-74c8-98a9-4ea1d0d99452','invoices','create','all','Create invoices (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9433-78f1-89bd-47452ad82f90','invoices','edit','own','Edit invoices (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9435-7a08-9c46-5e4dab0d54e6','invoices','edit','team','Edit invoices (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9437-7a76-aa32-39bf3c000078','invoices','edit','all','Edit invoices (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-943a-7004-9b73-00abc5b9a210','invoices','assign','own','Assign invoices (own)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-943c-70c0-8011-ed4fb3e2179d','invoices','assign','team','Assign invoices (team)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-943d-7fd7-8d47-4e21a3ba981d','invoices','assign','all','Assign invoices (all)','2026-12-16 12:02:23','2026-12-16 12:02:23'),('01a27fe9-9440-7116-8e26-68395c00d593','invoices','approve','own','Approve invoices (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9442-7747-9d31-df8d4c2d64d3','invoices','approve','team','Approve invoices (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9444-7a8b-ae7c-2b2579729ace','invoices','approve','all','Approve invoices (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9446-7a6a-a8b6-4dca6e589ed0','invoices','post','own','Post invoices (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9448-7f6c-85dc-234374b1572d','invoices','post','team','Post invoices (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-944b-7010-8e8f-1fddc43c7db1','invoices','post','all','Post invoices (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-944d-71e3-a98b-3f0aec146e68','invoices','cancel','own','Cancel invoices (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-944f-77c2-bc96-d0fd0c38aae3','invoices','cancel','team','Cancel invoices (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9451-7b68-827c-218c3eafcd95','invoices','cancel','all','Cancel invoices (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9453-7e66-8656-0049d991967e','invoices','export','own','Export invoices (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9456-752f-b640-f826beaa2104','invoices','export','team','Export invoices (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9458-7bae-acc5-e0c5dbf0f949','invoices','export','all','Export invoices (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-945c-7024-935a-83806cd11e5c','invoices','administer','own','Administer invoices (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-945f-76d9-8776-ac7d0767d82d','invoices','administer','team','Administer invoices (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9462-7147-bdc0-375fc9a07cc5','invoices','administer','all','Administer invoices (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9465-713b-80b8-afde8f438128','invoices','reveal','own','Reveal invoices (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9467-7c24-bd9f-7b4798d291ff','invoices','reveal','team','Reveal invoices (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-946a-7a9f-a1a2-582e5b548fe7','invoices','reveal','all','Reveal invoices (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-946d-7902-8cb9-144013dc5fd6','payments','view','own','View payments (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9470-74f1-805e-aee9cd380c7a','payments','view','team','View payments (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9473-7d37-bc8d-f4162b3a9a7e','payments','view','all','View payments (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9476-793f-a759-bf7a3ad34f44','payments','create','own','Create payments (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9479-768f-a3ff-c8552135d224','payments','create','team','Create payments (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-947c-7126-9b88-9a31a0573654','payments','create','all','Create payments (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-947f-714b-a850-0ec3684b02ac','payments','edit','own','Edit payments (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9481-7cc8-85a4-4d1bd31ce45f','payments','edit','team','Edit payments (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9484-7208-ab95-4ccd52d338d7','payments','edit','all','Edit payments (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9487-719d-823f-9027a812d420','payments','assign','own','Assign payments (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9489-7ced-a4af-d0ffaf3ba4ce','payments','assign','team','Assign payments (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-948c-7687-bc99-035fd6b5958e','payments','assign','all','Assign payments (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-948e-7ec8-ad64-d64cf25a8afa','payments','approve','own','Approve payments (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9491-7666-aa40-7e7edbdcad18','payments','approve','team','Approve payments (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9493-7de7-8315-6062bd5d6e64','payments','approve','all','Approve payments (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9497-7cf9-959f-829c84520f56','payments','post','own','Post payments (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-949c-70d4-84ce-727b831e9629','payments','post','team','Post payments (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-949e-7b3b-8868-69c65f77f3ec','payments','post','all','Post payments (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94a0-7635-8d57-f0808975b9d8','payments','cancel','own','Cancel payments (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94a2-7512-9b4a-82f866a2c3a2','payments','cancel','team','Cancel payments (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94a4-733b-8ff6-6be540461862','payments','cancel','all','Cancel payments (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94a6-746a-88fc-6d5dac8c2362','payments','export','own','Export payments (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94a8-7147-b52b-6e5eca4167b9','payments','export','team','Export payments (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94a9-7f8d-a5df-afe2f7db8b7f','payments','export','all','Export payments (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94ab-791e-b146-c1b1cd40ce48','payments','administer','own','Administer payments (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94ad-7306-a04b-36e68cdb2c40','payments','administer','team','Administer payments (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94af-7249-9eed-c36886e027dd','payments','administer','all','Administer payments (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94b1-748b-a61c-deaa2bd004b4','payments','reveal','own','Reveal payments (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94b3-74d9-9298-7b20f6dd2c58','payments','reveal','team','Reveal payments (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94b5-73be-88bf-4c708cb9a88a','payments','reveal','all','Reveal payments (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94b7-77f3-8bbb-7cd8662f2d21','vouchers','view','own','View vouchers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94b9-7845-9944-83964b6e7fa6','vouchers','view','team','View vouchers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94bb-77c2-be0e-82eb8571ddff','vouchers','view','all','View vouchers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94bd-745e-b6ef-99be1e2623df','vouchers','create','own','Create vouchers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94bf-72cc-a926-58631fa27452','vouchers','create','team','Create vouchers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94c0-7d89-a3c0-d59b621274ae','vouchers','create','all','Create vouchers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94c2-7974-be4c-df4361d1ec06','vouchers','edit','own','Edit vouchers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94c4-7ca7-a082-a79c1e3703cf','vouchers','edit','team','Edit vouchers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94c6-7fe3-9091-327231ef0c69','vouchers','edit','all','Edit vouchers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94c8-7bba-8093-37e9393103ec','vouchers','assign','own','Assign vouchers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94ca-7737-a06e-b1ed348dc0f4','vouchers','assign','team','Assign vouchers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94cc-74ac-aeda-6040d4dbe0cb','vouchers','assign','all','Assign vouchers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94cd-7cf9-941f-6e29c5d92f63','vouchers','approve','own','Approve vouchers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94cf-76ac-a650-be556fb2ecf2','vouchers','approve','team','Approve vouchers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94d1-7374-9bc4-584c0629f643','vouchers','approve','all','Approve vouchers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94d3-7876-8eb0-eeaefa2cefe7','vouchers','post','own','Post vouchers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94d6-70c0-b6a7-903c3f6d06ca','vouchers','post','team','Post vouchers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94d8-72bc-bc6a-6f8cf0234054','vouchers','post','all','Post vouchers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94da-75eb-a78b-bf46d825369c','vouchers','cancel','own','Cancel vouchers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94dd-7953-9eb4-c7cab8e726fb','vouchers','cancel','team','Cancel vouchers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94df-791a-84b6-3779ae346baa','vouchers','cancel','all','Cancel vouchers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94e2-711a-a311-c8566cc72354','vouchers','export','own','Export vouchers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94e4-7b33-90d9-e2680464dea2','vouchers','export','team','Export vouchers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94e6-77b2-871e-afa3f0710b3a','vouchers','export','all','Export vouchers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94e9-7083-9b0d-2a4b70e755c3','vouchers','administer','own','Administer vouchers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94eb-793f-8f10-caa3c6517e5d','vouchers','administer','team','Administer vouchers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94ed-7600-bfe8-30ad4f84864e','vouchers','administer','all','Administer vouchers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94ef-7e72-9923-5a2cf772146d','vouchers','reveal','own','Reveal vouchers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94f2-7fbe-b661-4aed67f49e79','vouchers','reveal','team','Reveal vouchers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94f5-7a76-aec6-abd8ea71598e','vouchers','reveal','all','Reveal vouchers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94f8-7d81-b9eb-05aad9d1fe1d','suppliers','view','own','View suppliers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94fa-7f91-aa3f-184fd77be4af','suppliers','view','team','View suppliers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-94fd-78c0-94da-6adba6070da8','suppliers','view','all','View suppliers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9500-7964-8808-3b4e60d76341','suppliers','create','own','Create suppliers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9502-7afd-9e11-ce1da8ada2fc','suppliers','create','team','Create suppliers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9505-7ae9-a55d-dc24aba18a44','suppliers','create','all','Create suppliers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9507-7c5e-a7f2-e10cca5c8eb3','suppliers','edit','own','Edit suppliers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9509-796c-9f58-65787178f6e7','suppliers','edit','team','Edit suppliers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-950c-7d4f-ac67-d412752578a9','suppliers','edit','all','Edit suppliers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-950e-7cc4-ac85-c6cb4cf471f3','suppliers','assign','own','Assign suppliers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9510-7d3f-99a3-73dbc4aa93ff','suppliers','assign','team','Assign suppliers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9513-7b47-8d08-8c1f996cdcfc','suppliers','assign','all','Assign suppliers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9515-7dce-9ee0-8db5f6718a6f','suppliers','approve','own','Approve suppliers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9517-78f9-89e5-2fcda0960a86','suppliers','approve','team','Approve suppliers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-951a-79eb-aca6-9d5fed38cdac','suppliers','approve','all','Approve suppliers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-951c-7d0a-868a-9936747ce097','suppliers','post','own','Post suppliers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-951f-70ac-a9fb-413f32f130f6','suppliers','post','team','Post suppliers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9522-7743-9eb1-e7fa9159a119','suppliers','post','all','Post suppliers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9524-789b-bbe8-3171bfef47be','suppliers','cancel','own','Cancel suppliers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9526-7ef1-966c-b136b33d5d32','suppliers','cancel','team','Cancel suppliers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-952a-71d2-97c1-f9ccbce0c7d2','suppliers','cancel','all','Cancel suppliers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-952c-706a-a0d0-2ef871e65b25','suppliers','export','own','Export suppliers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-952e-7b22-bed4-c3e59b5bf518','suppliers','export','team','Export suppliers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9531-7693-9388-81799a8e915b','suppliers','export','all','Export suppliers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9533-79a5-92e7-cbcea33ef9a7','suppliers','administer','own','Administer suppliers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9536-7e56-956b-8da31558d54a','suppliers','administer','team','Administer suppliers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9538-7ecc-ad62-6d75c8ea95aa','suppliers','administer','all','Administer suppliers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-953a-79ba-a425-9e06b63c6271','suppliers','reveal','own','Reveal suppliers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-953d-75d7-b972-2041144c9b30','suppliers','reveal','team','Reveal suppliers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-953f-719d-b7bd-3e5e3a4a06c8','suppliers','reveal','all','Reveal suppliers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9540-7eed-8a45-d137bd5749b6','reports','view','own','View reports (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9543-784d-98a2-03f75940beb2','reports','view','team','View reports (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9545-7d26-9e41-aefd9a210bc4','reports','view','all','View reports (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9547-76d0-aad8-1fe80bcbfc5d','reports','create','own','Create reports (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9549-7585-948b-8ead1581ebf5','reports','create','team','Create reports (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-954b-7ffb-aba5-1c83728cdc7b','reports','create','all','Create reports (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-954d-7cbc-b3ab-9590ab3205f7','reports','edit','own','Edit reports (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-954f-79ef-a891-76dd2470b91b','reports','edit','team','Edit reports (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9552-7d60-8743-54a857f23d79','reports','edit','all','Edit reports (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9554-79ce-be0e-e567e28ebe1d','reports','assign','own','Assign reports (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9556-7400-80c4-8b36e8e9ba09','reports','assign','team','Assign reports (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9559-769f-bbaa-eaffff4e4814','reports','assign','all','Assign reports (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-955b-7683-b8f9-f245bf4a91a2','reports','approve','own','Approve reports (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-955d-70f1-9b59-acc86e63f739','reports','approve','team','Approve reports (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9560-75ae-b86f-011cd2d43141','reports','approve','all','Approve reports (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9562-733f-a307-e79fffc45cd6','reports','post','own','Post reports (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9564-701c-bcb4-0300e5daa4ea','reports','post','team','Post reports (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9566-7547-bb9a-216dcc1cdf92','reports','post','all','Post reports (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9568-72b0-8370-689e9b23d794','reports','cancel','own','Cancel reports (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-956a-7018-a9f7-df966e9902a0','reports','cancel','team','Cancel reports (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-956c-75c6-84ff-77face485248','reports','cancel','all','Cancel reports (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-956f-7866-90fb-f783ec9210b1','reports','export','own','Export reports (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9571-7656-beb2-d806f45b5fcd','reports','export','team','Export reports (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9574-7174-af3f-d96ba4f5c06c','reports','export','all','Export reports (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9576-7af5-bf35-f2a34adb9bd4','reports','administer','own','Administer reports (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9578-7b3b-a0c9-aa661e3cee71','reports','administer','team','Administer reports (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-957b-7564-8ac0-69866da5439c','reports','administer','all','Administer reports (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-957d-7985-bbcc-a7c0e737fde6','reports','reveal','own','Reveal reports (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-957f-76a7-84f9-e7227e70a5a3','reports','reveal','team','Reveal reports (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9582-775c-b8bd-c0ee31e1d465','reports','reveal','all','Reveal reports (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9585-727e-8b70-22eb8d87fa8d','b2b_portal','view','own','View b2b_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9587-7533-9060-85cf50de0b96','b2b_portal','view','team','View b2b_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-958a-7791-a000-6ec27303aad9','b2b_portal','view','all','View b2b_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-958c-79ba-901e-1758ebbaaf09','b2b_portal','create','own','Create b2b_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-958e-7e41-8d34-97b65745678b','b2b_portal','create','team','Create b2b_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9591-7cb8-a0b1-53239eb10352','b2b_portal','create','all','Create b2b_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9593-7beb-bf4a-c379440a40d9','b2b_portal','edit','own','Edit b2b_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9595-7b81-a58f-cba6e3c9f423','b2b_portal','edit','team','Edit b2b_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9598-7c3d-b1cb-32ef23b7c068','b2b_portal','edit','all','Edit b2b_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-959a-7c83-9e28-ddf150da50dd','b2b_portal','assign','own','Assign b2b_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-959d-705a-927d-6d929688fb1a','b2b_portal','assign','team','Assign b2b_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95a0-7649-ab17-746e9121ab74','b2b_portal','assign','all','Assign b2b_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95a2-786e-9b3f-3f04006968a8','b2b_portal','approve','own','Approve b2b_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95a5-76ed-a5d8-c13680ab4fe6','b2b_portal','approve','team','Approve b2b_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95a7-77ef-a445-b77910ed6be4','b2b_portal','approve','all','Approve b2b_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95a9-7199-859e-26c939ba9ea3','b2b_portal','post','own','Post b2b_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95ab-76ac-a9cf-e4ded400539c','b2b_portal','post','team','Post b2b_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95ad-797c-a6fd-b07321dcd802','b2b_portal','post','all','Post b2b_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95af-7585-affd-4d01fee638c2','b2b_portal','cancel','own','Cancel b2b_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95b0-7f26-816b-030e0e280159','b2b_portal','cancel','team','Cancel b2b_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95b2-7cc0-9987-d3926f0b510d','b2b_portal','cancel','all','Cancel b2b_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95b4-768f-ba20-0c5f40918fe1','b2b_portal','export','own','Export b2b_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95b5-7e04-9a9c-f93e4555484c','b2b_portal','export','team','Export b2b_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95b7-77e7-a0ca-04451a22c508','b2b_portal','export','all','Export b2b_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95b9-7672-a8c4-a1f2ec31bb94','b2b_portal','administer','own','Administer b2b_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95bb-73df-b4ce-fd1331dc7791','b2b_portal','administer','team','Administer b2b_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95bd-7093-9cf3-3b866f37d994','b2b_portal','administer','all','Administer b2b_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95bf-7191-ac68-8f7de7590297','b2b_portal','reveal','own','Reveal b2b_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95c0-7fb6-9d9a-f043001f18e9','b2b_portal','reveal','team','Reveal b2b_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95c2-7bb2-bc9b-f9d4b9bee614','b2b_portal','reveal','all','Reveal b2b_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95c4-766a-ba92-d19ac4148382','b2c_portal','view','own','View b2c_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95c6-763d-8ba6-cbb70c7c5252','b2c_portal','view','team','View b2c_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95c8-73d2-a8cf-dbcd66628bc0','b2c_portal','view','all','View b2c_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95ca-7418-bf20-896a891b1bae','b2c_portal','create','own','Create b2c_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95cc-71ba-9077-6bd312ca1da1','b2c_portal','create','team','Create b2c_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95ce-70a7-a555-a6e40b66b467','b2c_portal','create','all','Create b2c_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95cf-7c51-9932-5932391d18c4','b2c_portal','edit','own','Edit b2c_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95d1-785e-b810-ae18dce8627f','b2c_portal','edit','team','Edit b2c_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95d3-74b0-bff1-16218e88faba','b2c_portal','edit','all','Edit b2c_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95d5-7ec4-86d3-03c09317eb30','b2c_portal','assign','own','Assign b2c_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95d8-70e1-b04d-84ebc5f44698','b2c_portal','assign','team','Assign b2c_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95d9-7f0a-aa36-6bbbfb235a36','b2c_portal','assign','all','Assign b2c_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95dc-706a-8cbf-5bb83bd9b146','b2c_portal','approve','own','Approve b2c_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95dd-7e20-832e-c171915a3b13','b2c_portal','approve','team','Approve b2c_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95df-7a97-a1e6-30122d41e9ab','b2c_portal','approve','all','Approve b2c_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95e1-790a-b280-d4c777644bfa','b2c_portal','post','own','Post b2c_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95e3-7916-addb-e495689c2c7e','b2c_portal','post','team','Post b2c_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95e5-77d7-82b7-c93e964777f7','b2c_portal','post','all','Post b2c_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95e7-769f-af51-8bf1d9f20a98','b2c_portal','cancel','own','Cancel b2c_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95e9-7564-b628-7c548b26d36b','b2c_portal','cancel','team','Cancel b2c_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95eb-73ef-be21-0bba2e6a271b','b2c_portal','cancel','all','Cancel b2c_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95ed-72d4-8505-5d7e17fda11d','b2c_portal','export','own','Export b2c_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95ee-7e5a-825f-7f6503ddc2c6','b2c_portal','export','team','Export b2c_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95f1-7191-af0d-f3542c3cbace','b2c_portal','export','all','Export b2c_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95f2-7d47-aed1-82791fc2f853','b2c_portal','administer','own','Administer b2c_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95f4-7c04-a28f-6bb73fe26bb1','b2c_portal','administer','team','Administer b2c_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95f6-7ae1-b214-862f918434ff','b2c_portal','administer','all','Administer b2c_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95f8-7841-9fb4-bdcd8d4275d5','b2c_portal','reveal','own','Reveal b2c_portal (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95fa-73a5-9391-4e929f95113c','b2c_portal','reveal','team','Reveal b2c_portal (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95fb-7ef9-ba36-1dfb3b9308c5','b2c_portal','reveal','all','Reveal b2c_portal (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95fd-7922-b49a-bb4d2793730e','agents','view','own','View agents (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-95ff-719d-984a-c02627cb94ad','agents','view','team','View agents (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9600-7804-aefa-37148f181393','agents','view','all','View agents (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9601-7e7e-aed4-97d916601687','agents','create','own','Create agents (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9603-7672-80b3-64e65946d6b1','agents','create','team','Create agents (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9605-7a76-a680-cbb140a7d1fb','agents','create','all','Create agents (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9607-7d85-8742-d63ef7d36325','agents','edit','own','Edit agents (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9609-7b78-9925-eb383d54f89d','agents','edit','team','Edit agents (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-960b-771a-9869-742996414c39','agents','edit','all','Edit agents (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-960c-7f12-9449-7a9870845b3d','agents','assign','own','Assign agents (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-960e-7943-866f-c30f40c907ba','agents','assign','team','Assign agents (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9610-72ed-9a8d-8dc0ee21a40b','agents','assign','all','Assign agents (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9611-7a6a-8a6d-fb069a283891','agents','approve','own','Approve agents (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9613-79eb-927a-25d5cc4b5e20','agents','approve','team','Approve agents (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9615-7445-ade8-47d51322601c','agents','approve','all','Approve agents (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9616-7d16-bd85-b199b6b85678','agents','post','own','Post agents (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9618-772f-8ad3-dd1f26eeb9af','agents','post','team','Post agents (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-961a-73d2-b75c-ad8d732bbeed','agents','post','all','Post agents (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-961b-7b0e-8808-652645669fd2','agents','cancel','own','Cancel agents (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-961d-72ed-993b-9bd1192c6879','agents','cancel','team','Cancel agents (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-961e-7ae1-a495-4434c77baf16','agents','cancel','all','Cancel agents (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9620-75ef-8c67-c84c9374e3f3','agents','export','own','Export agents (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9622-7506-ad27-851dc1e6245a','agents','export','team','Export agents (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9623-7e35-859e-d8dd963e9e4f','agents','export','all','Export agents (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9625-74e9-ae8c-a865e6ea1170','agents','administer','own','Administer agents (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9626-7b4b-976b-2c06741d47bf','agents','administer','team','Administer agents (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9628-7ac8-9b4c-24593350230a','agents','administer','all','Administer agents (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-962a-72d4-8722-307ea81ab1c5','agents','reveal','own','Reveal agents (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-962b-7bd7-a571-88636b23184d','agents','reveal','team','Reveal agents (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-962d-7191-9057-17461bf40c39','agents','reveal','all','Reveal agents (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-962e-7d0e-bdef-b2bcfc94872a','customers','view','own','View customers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9630-7b4b-bbed-9403d508d920','customers','view','team','View customers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9632-74ed-b9b6-69bafb96ce2b','customers','view','all','View customers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9634-705a-97ea-d5d5a853cab3','customers','create','own','Create customers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9635-7c93-898b-1807fa948a66','customers','create','team','Create customers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9637-77e7-a902-709fa6de818b','customers','create','all','Create customers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9639-7306-b644-afbd8df24a94','customers','edit','own','Edit customers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-963a-7d1e-8cc3-1c58456a9280','customers','edit','team','Edit customers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-963c-7999-b4e6-ed176f7a91ce','customers','edit','all','Edit customers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-963e-777c-94db-d9841a2bd534','customers','assign','own','Assign customers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9640-7608-a41b-d8c71ef4ed89','customers','assign','team','Assign customers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9642-7456-8687-fa6da681ce1d','customers','assign','all','Assign customers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9644-72b4-9b15-1ec4a00bcc9f','customers','approve','own','Approve customers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9645-7f4b-ae19-933fc066fb24','customers','approve','team','Approve customers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9647-778d-93ea-0094937c1157','customers','approve','all','Approve customers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9649-746a-8606-1ea675aeea53','customers','post','own','Post customers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-964b-739d-a94c-a74cb878044d','customers','post','team','Post customers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-964c-7ec8-a449-d668edf82260','customers','post','all','Post customers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-964e-7937-86bc-5b5c8d287084','customers','cancel','own','Cancel customers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9650-748f-9d1f-46c9624d3780','customers','cancel','team','Cancel customers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9652-7112-ab92-a701eff924e3','customers','cancel','all','Cancel customers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9653-7bbe-a2d4-fff285345884','customers','export','own','Export customers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9655-76dd-a8a6-a16bc0b2360e','customers','export','team','Export customers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9657-7414-9bd2-6e16dce6c1f9','customers','export','all','Export customers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9659-78fd-8970-583d182b1bad','customers','administer','own','Administer customers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-965b-7c66-bd9d-64a4768656b5','customers','administer','team','Administer customers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-965d-7887-b83c-5115cd73270b','customers','administer','all','Administer customers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-965f-76f1-ab88-e212a702c04e','customers','reveal','own','Reveal customers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9661-7522-adbf-9fd8bf3e1b70','customers','reveal','team','Reveal customers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9663-71f7-8358-4768a74ccda1','customers','reveal','all','Reveal customers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9664-7ad0-952f-57dc3ce5fbba','travellers','view','own','View travellers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9666-76c8-9109-c8f10e478147','travellers','view','team','View travellers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9668-70b0-b81e-7b864a8ae7c7','travellers','view','all','View travellers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9669-7bf3-bf46-346a0a1f7cf8','travellers','create','own','Create travellers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-966b-7778-a299-81afb52e65ab','travellers','create','team','Create travellers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-966d-7368-8cd1-d06596d4aa50','travellers','create','all','Create travellers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-966f-7066-98df-c7ed4ec17d3a','travellers','edit','own','Edit travellers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9670-7d58-8853-e198ffb439c5','travellers','edit','team','Edit travellers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9672-79d7-ae9f-e9d4d002abfe','travellers','edit','all','Edit travellers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9674-7893-bb06-ed1562def58e','travellers','assign','own','Assign travellers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9676-7210-b846-3b19dab10e35','travellers','assign','team','Assign travellers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9677-79ca-96e0-c913268ec2a8','travellers','assign','all','Assign travellers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9679-705e-8f97-e4d007fc7573','travellers','approve','own','Approve travellers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-967a-7964-99f4-388d1643be6a','travellers','approve','team','Approve travellers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-967c-773b-9ab0-0035bc4719e5','travellers','approve','all','Approve travellers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-967e-73be-a39c-dccd5e809454','travellers','post','own','Post travellers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9680-7112-9c31-3c0264944426','travellers','post','team','Post travellers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9681-7f70-94a5-7630f3d0c234','travellers','post','all','Post travellers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9683-77fb-b5bd-178aa8ebe195','travellers','cancel','own','Cancel travellers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9684-7d60-a20e-1f0bd340139b','travellers','cancel','team','Cancel travellers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9686-7785-974a-dd876cab36c1','travellers','cancel','all','Cancel travellers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9688-705e-b9d7-b84c2ff4c88e','travellers','export','own','Export travellers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-968a-74a7-b7ab-ce25e1759503','travellers','export','team','Export travellers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-968c-7241-a1eb-718d6a58ad14','travellers','export','all','Export travellers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-968d-7d33-ad9d-cf66f74f4331','travellers','administer','own','Administer travellers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-968f-7c87-9a7c-621c8ce30bf2','travellers','administer','team','Administer travellers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9691-7974-8bbe-37a6b9dbb577','travellers','administer','all','Administer travellers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9693-76f9-be76-7d495382ff87','travellers','reveal','own','Reveal travellers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9695-7224-b0c9-6448279f434c','travellers','reveal','team','Reveal travellers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9697-7004-8da8-fc033a8dc84b','travellers','reveal','all','Reveal travellers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9698-7b12-a147-595f54a60b5f','drivers','view','own','View drivers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-969a-786e-b2a2-7c4e8378fc04','drivers','view','team','View drivers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-969c-753f-b4e8-f0cf61feb070','drivers','view','all','View drivers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-969e-74cc-a053-263da73c107b','drivers','create','own','Create drivers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96a0-70f5-9f92-c3b686fef3ee','drivers','create','team','Create drivers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96a1-7c5a-b200-7f9c6dfc7777','drivers','create','all','Create drivers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96a3-767e-a0ab-39d211e8cd1e','drivers','edit','own','Edit drivers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96a5-7604-9734-89bbc8dc7586','drivers','edit','team','Edit drivers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96a7-7235-a5f5-45d440177372','drivers','edit','all','Edit drivers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96a9-700c-9b7b-5f6ef7d9c4e8','drivers','assign','own','Assign drivers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96aa-7a8b-8941-b0e444c6e43d','drivers','assign','team','Assign drivers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96ac-7b89-b58f-79da0457adb4','drivers','assign','all','Assign drivers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96ae-7a7a-ae96-7bb7ea1970a5','drivers','approve','own','Approve drivers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96b0-7726-b7b9-cd915df1f06b','drivers','approve','team','Approve drivers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96b2-73ce-a2ae-9f00419ae7d3','drivers','approve','all','Approve drivers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96b4-793f-9f01-5bf5bbf0bb74','drivers','post','own','Post drivers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96b6-7887-adcc-a628273793ad','drivers','post','team','Post drivers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96b8-7581-ace0-c0f30d105f79','drivers','post','all','Post drivers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96ba-76d4-8c20-e2dce47e2bd6','drivers','cancel','own','Cancel drivers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96bc-75c2-a266-fad3654cc69d','drivers','cancel','team','Cancel drivers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96be-73eb-8ba1-232cdf337d6e','drivers','cancel','all','Cancel drivers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96c0-75c2-afa2-453c2ed961f0','drivers','export','own','Export drivers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96c2-758d-9cdf-726c621b305a','drivers','export','team','Export drivers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96c4-706e-a883-8123500737cf','drivers','export','all','Export drivers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96c5-789f-bda7-4664e1baae3d','drivers','administer','own','Administer drivers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96c7-7218-adac-34104ca605c7','drivers','administer','team','Administer drivers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96c8-7cb0-b736-0db853b2cd1f','drivers','administer','all','Administer drivers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96ca-73c6-9b53-097d50c330c1','drivers','reveal','own','Reveal drivers (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96cb-7fdb-85c4-979e9813611c','drivers','reveal','team','Reveal drivers (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96cd-7d02-839a-ad3245c49e8e','drivers','reveal','all','Reveal drivers (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96cf-7ef9-b71c-0ef48dffbb78','packages','view','own','View packages (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96d1-7789-8a65-5d662cc291fc','packages','view','team','View packages (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96d3-7164-a71d-9dff276596ce','packages','view','all','View packages (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96d4-793f-8438-f9eef4e84949','packages','create','own','Create packages (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96d6-78bc-9844-f222c3db92f0','packages','create','team','Create packages (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96d8-7400-adc7-541eb44446c7','packages','create','all','Create packages (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96d9-7ed4-8681-8650aba8e145','packages','edit','own','Edit packages (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96dc-70d4-a61c-e93aac148227','packages','edit','team','Edit packages (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96de-7662-815e-9d36815afbe3','packages','edit','all','Edit packages (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96e0-7845-aecf-896636f908cc','packages','assign','own','Assign packages (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96e2-7618-9ba9-63c213bde99a','packages','assign','team','Assign packages (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96e4-71c2-8eeb-c827d8ae3bde','packages','assign','all','Assign packages (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96e5-785a-8f58-dd10403718a6','packages','approve','own','Approve packages (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96e7-728f-b4f9-917955f3e9cb','packages','approve','team','Approve packages (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96e8-7b81-817c-51bc15bf8854','packages','approve','all','Approve packages (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96eb-701c-9cca-ac355445958c','packages','post','own','Post packages (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96ed-7266-a1c2-a8f85194257e','packages','post','team','Post packages (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96ee-7c10-81dd-07bee936d524','packages','post','all','Post packages (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96f0-73b2-8a22-5ac1c3780c0a','packages','cancel','own','Cancel packages (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96f1-7c9b-9340-ca162bafc44b','packages','cancel','team','Cancel packages (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96f3-73b6-9cec-a117786a0778','packages','cancel','all','Cancel packages (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96f4-7e72-9202-4e269aa5cb0e','packages','export','own','Export packages (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96f6-76c0-bee6-9e01fc745139','packages','export','team','Export packages (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96f8-70c0-9047-0b903e52beb8','packages','export','all','Export packages (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96f9-785a-9056-cc77c1f51835','packages','administer','own','Administer packages (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96fb-703d-9f7e-5d138eaf6a56','packages','administer','team','Administer packages (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96fc-75d7-838b-d4125ae3492e','packages','administer','all','Administer packages (all)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96fd-7c35-b4bd-4c1e533238fa','packages','reveal','own','Reveal packages (own)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-96ff-7737-bc18-b262eccfa0c4','packages','reveal','team','Reveal packages (team)','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9701-724d-a2a7-e74d901521fe','packages','reveal','all','Reveal packages (all)','2026-12-16 12:02:24','2026-12-16 12:02:24');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `place_of_supply_rules`
--

DROP TABLE IF EXISTS `place_of_supply_rules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `place_of_supply_rules` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `supply_category` varchar(60) NOT NULL,
  `rule_type` varchar(60) NOT NULL,
  `effective_from` date NOT NULL,
  `effective_to` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `place_of_supply_rules_company_id_foreign` (`company_id`),
  CONSTRAINT `place_of_supply_rules_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `place_of_supply_rules`
--

LOCK TABLES `place_of_supply_rules` WRITE;
/*!40000 ALTER TABLE `place_of_supply_rules` DISABLE KEYS */;
INSERT INTO `place_of_supply_rules` VALUES ('01a27fe9-9f70-7bca-ad16-92bf3142e428','01a27fe9-9079-7bc2-8dec-dc66361d4a78','tour_operator','recipient_state','2024-04-01',NULL,'2026-12-16 12:02:26','2026-12-16 12:02:26');
/*!40000 ALTER TABLE `place_of_supply_rules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_invoice_items`
--

DROP TABLE IF EXISTS `purchase_invoice_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `purchase_invoice_items` (
  `id` char(36) NOT NULL,
  `purchase_invoice_id` char(36) NOT NULL,
  `description` varchar(255) NOT NULL,
  `taxable_value` decimal(14,2) NOT NULL DEFAULT 0.00,
  `tax_code_id` char(36) NOT NULL,
  `cgst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `sgst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `igst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `purchase_invoice_items_purchase_invoice_id_foreign` (`purchase_invoice_id`),
  KEY `purchase_invoice_items_tax_code_id_foreign` (`tax_code_id`),
  CONSTRAINT `purchase_invoice_items_purchase_invoice_id_foreign` FOREIGN KEY (`purchase_invoice_id`) REFERENCES `purchase_invoices` (`id`) ON DELETE CASCADE,
  CONSTRAINT `purchase_invoice_items_tax_code_id_foreign` FOREIGN KEY (`tax_code_id`) REFERENCES `tax_codes` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_invoice_items`
--

LOCK TABLES `purchase_invoice_items` WRITE;
/*!40000 ALTER TABLE `purchase_invoice_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `purchase_invoice_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_invoices`
--

DROP TABLE IF EXISTS `purchase_invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `purchase_invoices` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vendor_id` char(36) NOT NULL,
  `supplier_invoice_no` varchar(60) NOT NULL,
  `invoice_date` date NOT NULL,
  `taxable_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `tax_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `grand_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `itc_status` varchar(20) NOT NULL DEFAULT 'pending',
  `status` varchar(20) NOT NULL DEFAULT 'draft',
  `attachment_id` char(36) DEFAULT NULL,
  `journal_entry_id` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `pi_vendor_inv_unique` (`vendor_id`,`supplier_invoice_no`),
  KEY `purchase_invoices_company_id_foreign` (`company_id`),
  KEY `purchase_invoices_attachment_id_foreign` (`attachment_id`),
  KEY `purchase_invoices_journal_entry_id_index` (`journal_entry_id`),
  CONSTRAINT `purchase_invoices_attachment_id_foreign` FOREIGN KEY (`attachment_id`) REFERENCES `files` (`id`) ON DELETE SET NULL,
  CONSTRAINT `purchase_invoices_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `purchase_invoices_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_invoices`
--

LOCK TABLES `purchase_invoices` WRITE;
/*!40000 ALTER TABLE `purchase_invoices` DISABLE KEYS */;
INSERT INTO `purchase_invoices` VALUES ('01a27fe9-abda-75a9-a18a-85be03a1cee6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a6-7400-9278-e61e5d545b87','PINV-KSH-001','2026-12-15',11600.00,1392.00,12992.00,'eligible','posted',NULL,NULL,'2026-12-16 12:02:30','2026-12-16 12:02:30');
/*!40000 ALTER TABLE `purchase_invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `push_subscriptions`
--

DROP TABLE IF EXISTS `push_subscriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `push_subscriptions` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `endpoint` varchar(500) NOT NULL,
  `platform` varchar(20) NOT NULL DEFAULT 'web',
  `preferences` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`preferences`)),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `push_subscriptions_company_id_index` (`company_id`),
  KEY `push_subscriptions_user_id_index` (`user_id`),
  KEY `push_subscriptions_is_active_index` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `push_subscriptions`
--

LOCK TABLES `push_subscriptions` WRITE;
/*!40000 ALTER TABLE `push_subscriptions` DISABLE KEYS */;
/*!40000 ALTER TABLE `push_subscriptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quotation_approvals`
--

DROP TABLE IF EXISTS `quotation_approvals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `quotation_approvals` (
  `id` char(36) NOT NULL,
  `quotation_id` char(36) NOT NULL,
  `revision_no` smallint(5) unsigned NOT NULL,
  `requested_by` char(36) NOT NULL,
  `approver_id` char(36) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `quotation_approvals_quotation_id_foreign` (`quotation_id`),
  KEY `quotation_approvals_requested_by_foreign` (`requested_by`),
  KEY `quotation_approvals_approver_id_foreign` (`approver_id`),
  CONSTRAINT `quotation_approvals_approver_id_foreign` FOREIGN KEY (`approver_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotation_approvals_quotation_id_foreign` FOREIGN KEY (`quotation_id`) REFERENCES `quotations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `quotation_approvals_requested_by_foreign` FOREIGN KEY (`requested_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotation_approvals`
--

LOCK TABLES `quotation_approvals` WRITE;
/*!40000 ALTER TABLE `quotation_approvals` DISABLE KEYS */;
INSERT INTO `quotation_approvals` VALUES ('01a2800e-7041-7df3-b8a1-e5c8f058969a','01a2800e-616e-7cb8-8e1b-afb540c8dd02',5,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'pending',NULL,'2026-12-16 12:42:39','2026-12-16 12:42:39');
/*!40000 ALTER TABLE `quotation_approvals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quotation_days`
--

DROP TABLE IF EXISTS `quotation_days`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `quotation_days` (
  `id` char(36) NOT NULL,
  `quotation_id` char(36) NOT NULL,
  `day_no` smallint(5) unsigned NOT NULL,
  `day_date` date DEFAULT NULL,
  `destination_name` varchar(120) DEFAULT NULL,
  `title` varchar(200) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `quotation_days_quotation_id_day_no_unique` (`quotation_id`,`day_no`),
  CONSTRAINT `quotation_days_quotation_id_foreign` FOREIGN KEY (`quotation_id`) REFERENCES `quotations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotation_days`
--

LOCK TABLES `quotation_days` WRITE;
/*!40000 ALTER TABLE `quotation_days` DISABLE KEYS */;
INSERT INTO `quotation_days` VALUES ('01a27fe9-aa6f-77f7-a80a-2d4b5b1fefcb','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',1,'2026-12-26','Pahalgam','Srinagar - Pahalgam Transfer','Arrive Srinagar Airport and transfer to Pahalgam visiting saffron fields & apple orchards. Overnight in Pahalgam.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa71-73a5-aaa9-c23cbaeeb87a','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',2,'2026-12-27','Srinagar','Pahalgam Sightseeing & Srinagar Drive','Morning Aru/Betaab Valley sightseeing followed by drive to Srinagar. Check in to hotel.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa72-7b85-8e03-f48a71953cf6','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',3,'2026-12-28','Gulmarg','Gulmarg Meadow Excursion & Shikara Ride','Full-day Gulmarg Gondola valley tour and evening Dal Lake Shikara cruise.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa75-735c-9ffe-0a31c993ab0b','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',4,'2026-12-29','Sonmarg','Sonmarg Meadow of Gold Day Tour','Excursion to Sonmarg glacier valley along Sindh River; return to Srinagar for overnight stay.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa76-764d-be2c-740e0591c761','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',5,'2026-12-30','Srinagar','Departure Drop at Srinagar Airport','After breakfast check out and drop to Srinagar Airport.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aad3-7768-b309-1910881058d8','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',1,'2026-12-31','Pahalgam','Srinagar - Pahalgam Transfer','Arrive Srinagar Airport and transfer to Pahalgam visiting saffron fields & apple orchards. Overnight in Pahalgam.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aad5-7287-a314-86876bcf5a90','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',2,'2027-01-01','Srinagar','Pahalgam Sightseeing & Srinagar Drive','Morning Aru/Betaab Valley sightseeing followed by drive to Srinagar. Check in to hotel.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aad7-7368-b205-954dfd4f3b25','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',3,'2027-01-02','Gulmarg','Gulmarg Meadow Excursion & Shikara Ride','Full-day Gulmarg Gondola valley tour and evening Dal Lake Shikara cruise.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aad8-7b4b-a02d-bdea4199abbe','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',4,'2027-01-03','Sonmarg','Sonmarg Meadow of Gold Day Tour','Excursion to Sonmarg glacier valley along Sindh River; return to Srinagar for overnight stay.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aada-75c2-bf00-43d6faca16f6','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',5,'2027-01-04','Srinagar','Departure Drop at Srinagar Airport','After breakfast check out and drop to Srinagar Airport.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab0e-7c14-aad5-2ece558f83f5','01a27fe9-ab0a-7a1c-8515-48b1ef384267',1,'2027-01-07','Pahalgam','Srinagar - Pahalgam Transfer','Arrive Srinagar Airport and transfer to Pahalgam visiting saffron fields & apple orchards. Overnight in Pahalgam.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab10-7b8d-9170-57007dfc51d8','01a27fe9-ab0a-7a1c-8515-48b1ef384267',2,'2027-01-08','Srinagar','Pahalgam Sightseeing & Srinagar Drive','Morning Aru/Betaab Valley sightseeing followed by drive to Srinagar. Check in to hotel.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab13-748b-96a3-b9501be93498','01a27fe9-ab0a-7a1c-8515-48b1ef384267',3,'2027-01-09','Gulmarg','Gulmarg Meadow Excursion & Shikara Ride','Full-day Gulmarg Gondola valley tour and evening Dal Lake Shikara cruise.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab15-7bbe-a971-7768e42913bc','01a27fe9-ab0a-7a1c-8515-48b1ef384267',4,'2027-01-10','Sonmarg','Sonmarg Meadow of Gold Day Tour','Excursion to Sonmarg glacier valley along Sindh River; return to Srinagar for overnight stay.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab17-7e10-ace0-a68648dabdb5','01a27fe9-ab0a-7a1c-8515-48b1ef384267',5,'2027-01-11','Srinagar','Departure Drop at Srinagar Airport','After breakfast check out and drop to Srinagar Airport.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab58-78d0-b531-1575badbb4fd','01a27fe9-ab56-7abc-93c4-f31dc61e4084',1,'2027-01-20','Munnar','Cochin Arrival to Munnar','Pickup from Cochin Airport and scenic drive to Munnar via Cheeyappara waterfalls.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab59-7ba9-8b18-7b675ac87f0d','01a27fe9-ab56-7abc-93c4-f31dc61e4084',2,'2027-01-21','Munnar','Munnar Tea Gardens & Eravikulam','Explore Mattupetty Dam, Echo Point, Tea Museum and Eravikulam National Park.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab5b-70bc-bb99-7e3470480f2a','01a27fe9-ab56-7abc-93c4-f31dc61e4084',3,'2027-01-22','Thekkady','Munnar to Thekkady Periyar Wildlife','Drive to Thekkady, Periyar boat ride and spice plantation walk.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab5c-7389-ad63-99a64d9519b6','01a27fe9-ab56-7abc-93c4-f31dc61e4084',4,'2027-01-23','Alleppey','Private Kerala Houseboat Stay','Board luxury backwater houseboat at Alleppey with all Kerala meals onboard.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab5d-7862-a2ca-66f0db0b6618','01a27fe9-ab56-7abc-93c4-f31dc61e4084',5,'2027-01-24','Kovalam','Coastal Kovalam Leisure','Drive to Kovalam beach resort for relaxation by the Arabian Sea.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab5e-7c45-832f-228028868a58','01a27fe9-ab56-7abc-93c4-f31dc61e4084',6,'2027-01-25','Trivandrum','Departure Drop','Check out after breakfast and drop at Cochin / Trivandrum Airport.','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a28000-69b4-7f0e-93f1-42d340796dfa','01a28000-6660-7410-b24b-d992dd888692',1,'2026-12-28','Goa','Day 1',NULL,'2026-12-16 12:27:20','2026-12-16 12:27:20'),('01a28000-69b8-7087-8144-1849fe2f3dc5','01a28000-6660-7410-b24b-d992dd888692',2,'2026-12-29','Goa','Day 2',NULL,'2026-12-16 12:27:20','2026-12-16 12:27:20'),('01a28000-69ba-7da5-b28a-5af6fc7bef12','01a28000-6660-7410-b24b-d992dd888692',3,'2026-12-30','Goa','Day 3',NULL,'2026-12-16 12:27:20','2026-12-16 12:27:20'),('01a28000-a547-7737-8798-c6b9958ab907','01a28000-a138-79eb-9970-6c771747bfa2',1,'2026-12-28','Goa','Day 1',NULL,'2026-12-16 12:27:35','2026-12-16 12:27:35'),('01a28000-a54d-7439-a87c-9cbf5c48c543','01a28000-a138-79eb-9970-6c771747bfa2',2,'2026-12-29','Goa','Day 2',NULL,'2026-12-16 12:27:35','2026-12-16 12:27:35'),('01a28000-a54f-79c6-bf21-e6b33cdaf4d6','01a28000-a138-79eb-9970-6c771747bfa2',3,'2026-12-30','Goa','Day 3',NULL,'2026-12-16 12:27:35','2026-12-16 12:27:35'),('01a28002-3c1c-7e83-846b-e3c85e46938a','01a28002-32ad-7753-bd3f-26f2f2fba2fb',1,'2026-12-26','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 1',NULL,'2026-12-16 12:29:19','2026-12-16 12:29:19'),('01a28002-3c23-7649-9a01-da621f573cb1','01a28002-32ad-7753-bd3f-26f2f2fba2fb',2,'2026-12-27','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 2',NULL,'2026-12-16 12:29:19','2026-12-16 12:39:55'),('01a28002-3c26-7d8d-bf14-711ce6890b2b','01a28002-32ad-7753-bd3f-26f2f2fba2fb',3,'2026-12-28','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 3',NULL,'2026-12-16 12:29:19','2026-12-16 12:29:19'),('01a28002-3c29-793b-9a4f-7003c72bf689','01a28002-32ad-7753-bd3f-26f2f2fba2fb',4,'2026-12-29','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 4',NULL,'2026-12-16 12:29:19','2026-12-16 12:29:19'),('01a28002-3c2c-75a9-bc91-089a46471e0a','01a28002-32ad-7753-bd3f-26f2f2fba2fb',5,'2026-12-30','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 5',NULL,'2026-12-16 12:29:19','2026-12-16 12:29:19'),('01a28002-6ca7-74ac-bf12-c0035987419f','01a28002-6807-7ab8-b09d-a5fc5b05d741',1,'2026-12-26','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 1',NULL,'2026-12-16 12:29:32','2026-12-16 12:29:32'),('01a28002-6caa-7ee1-aa6b-6e2e9593e4d4','01a28002-6807-7ab8-b09d-a5fc5b05d741',2,'2026-12-27','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 2',NULL,'2026-12-16 12:29:32','2026-12-16 12:29:32'),('01a28002-6cad-7b81-82ad-f1bc1425d729','01a28002-6807-7ab8-b09d-a5fc5b05d741',3,'2026-12-28','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 3',NULL,'2026-12-16 12:29:32','2026-12-16 12:29:32'),('01a28002-6cb1-795c-b239-dc4d07554ef6','01a28002-6807-7ab8-b09d-a5fc5b05d741',4,'2026-12-29','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 4',NULL,'2026-12-16 12:29:32','2026-12-16 12:29:32'),('01a28002-6cb5-76c0-bf7d-e02dac9db0d8','01a28002-6807-7ab8-b09d-a5fc5b05d741',5,'2026-12-30','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 5',NULL,'2026-12-16 12:29:32','2026-12-16 12:29:32'),('01a28003-d0bf-78bc-a165-8c4251c7fc94','01a27fe9-a730-73e3-927a-da79e1aa6b39',1,'2026-12-16','Goa','Day 1',NULL,'2026-12-16 12:31:03','2026-12-16 12:31:03'),('01a28003-e3ba-7d70-aadb-8c202b871a13','01a28003-e060-76e9-bdc2-78335fa46ff0',1,'2026-12-16','Goa','Day 1',NULL,'2026-12-16 12:31:08','2026-12-16 12:31:08'),('01a28005-3b1f-7181-9b2f-917069e27bff','01a28005-34a4-74a3-9cc7-f69b5b36ae34',1,'2027-01-07','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 1',NULL,'2026-12-16 12:32:36','2026-12-16 12:32:36'),('01a28005-3b24-70fd-a4cc-8473ed9db639','01a28005-34a4-74a3-9cc7-f69b5b36ae34',2,'2027-01-08','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 2',NULL,'2026-12-16 12:32:36','2026-12-16 12:32:36'),('01a28005-3b29-734f-9825-25aac5e5872f','01a28005-34a4-74a3-9cc7-f69b5b36ae34',3,'2027-01-09','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 3',NULL,'2026-12-16 12:32:36','2026-12-16 12:32:36'),('01a28005-3b2d-71a5-988a-f89a54328305','01a28005-34a4-74a3-9cc7-f69b5b36ae34',4,'2027-01-10','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 4',NULL,'2026-12-16 12:32:36','2026-12-16 12:32:36'),('01a28005-3b30-7845-9ac3-3eebbaef39f2','01a28005-34a4-74a3-9cc7-f69b5b36ae34',5,'2027-01-11','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 5',NULL,'2026-12-16 12:32:36','2026-12-16 12:32:36'),('01a28005-3b34-7758-a236-d8b3042437df','01a28005-34a4-74a3-9cc7-f69b5b36ae34',6,'2027-01-12','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','Day 6',NULL,'2026-12-16 12:32:36','2026-12-16 12:32:36'),('01a28006-cdbb-78a3-894f-6a654b5f6874','01a28006-c965-7251-95cc-872d1c3f6d8a',1,'2026-12-28','Goa','Day 1',NULL,'2026-12-16 12:34:19','2026-12-16 12:34:19'),('01a28006-cdbf-76ac-b665-1eec8cc8f32c','01a28006-c965-7251-95cc-872d1c3f6d8a',2,'2026-12-29','Goa','Day 2',NULL,'2026-12-16 12:34:19','2026-12-16 12:34:19'),('01a28006-cdc1-7f16-b18b-27002151d4d1','01a28006-c965-7251-95cc-872d1c3f6d8a',3,'2026-12-30','Goa','Day 3',NULL,'2026-12-16 12:34:19','2026-12-16 12:34:19'),('01a28008-4741-7974-a7f4-6669e1e40c97','01a28008-41da-76c4-8994-2b2a592fc641',1,'2026-12-28','Goa','Day 1',NULL,'2026-12-16 12:35:55','2026-12-16 12:35:55'),('01a28008-4748-7d16-9898-89de773dda33','01a28008-41da-76c4-8994-2b2a592fc641',2,'2026-12-29','Goa','Day 2',NULL,'2026-12-16 12:35:55','2026-12-16 12:35:55'),('01a28008-474b-727e-a337-0352a6e48635','01a28008-41da-76c4-8994-2b2a592fc641',3,'2026-12-30','Goa','Day 3',NULL,'2026-12-16 12:35:55','2026-12-16 12:35:55'),('01a2800e-679d-7968-b1e5-85ad8b69ba3a','01a2800e-616e-7cb8-8e1b-afb540c8dd02',1,'2026-12-28','Goa','Day 1',NULL,'2026-12-16 12:42:37','2026-12-16 12:42:37'),('01a2800e-67a2-75ce-a60c-ef113ef68792','01a2800e-616e-7cb8-8e1b-afb540c8dd02',2,'2026-12-29','Goa','Day 2',NULL,'2026-12-16 12:42:37','2026-12-16 12:42:37'),('01a2800e-67a5-77d7-8753-da36ee5f0641','01a2800e-616e-7cb8-8e1b-afb540c8dd02',3,'2026-12-30','Goa','Day 3',NULL,'2026-12-16 12:42:37','2026-12-16 12:42:37'),('01a28010-0835-71a5-ba45-0fa20af72894','01a28010-046c-7926-bb8a-63f7c1d7e8ec',1,'2026-12-30','ranjeet','Day 2',NULL,'2026-12-16 12:44:24','2026-12-16 12:45:45'),('01a28012-0c3e-7a83-9867-17046062c012','01a28010-046c-7926-bb8a-63f7c1d7e8ec',2,'2026-12-31','Sahid','Day 2',NULL,'2026-12-16 12:46:36','2026-12-16 12:46:44'),('01a28174-7492-74d0-b8ae-61b17eeb9ebb','01a27fe9-a61b-7ae9-936c-e78881fe8674',1,'2027-01-03','Kerala','Day 1',NULL,'2026-12-16 19:13:42','2026-12-16 19:13:42'),('01a28174-7495-7628-93d9-a817072012b8','01a27fe9-a61b-7ae9-936c-e78881fe8674',2,'2027-01-04','Kerala','Day 2',NULL,'2026-12-16 19:13:42','2026-12-16 19:13:42'),('01a28174-7497-7e08-9ad3-7e8970495162','01a27fe9-a61b-7ae9-936c-e78881fe8674',3,'2027-01-05','Kerala','Day 3',NULL,'2026-12-16 19:13:42','2026-12-16 19:13:42'),('01a28174-749a-7326-8920-f151554f21af','01a27fe9-a61b-7ae9-936c-e78881fe8674',4,'2027-01-06','Kerala','Day 4',NULL,'2026-12-16 19:13:42','2026-12-16 19:13:42'),('01a28174-749c-7ef1-b129-2ccb082cd98d','01a27fe9-a61b-7ae9-936c-e78881fe8674',5,'2027-01-07','Kerala','Day 5',NULL,'2026-12-16 19:13:42','2026-12-16 19:13:42'),('01a28174-749f-7543-8a30-33ae0eedb02b','01a27fe9-a61b-7ae9-936c-e78881fe8674',6,'2027-01-08','Kerala','Day 6',NULL,'2026-12-16 19:13:42','2026-12-16 19:13:42'),('01a28587-1eaf-77f7-93f9-8556e6806e73','01a28572-07ce-737c-a3d2-f0d7f63ef774',1,'2026-12-26','Jammu and Kashmir','Day 1',NULL,'2026-12-17 14:12:34','2026-12-17 14:12:34'),('01a28587-1eb3-7a56-b7e5-9b654e7cf520','01a28572-07ce-737c-a3d2-f0d7f63ef774',2,'2026-12-27','Jammu and Kashmir','Day 2',NULL,'2026-12-17 14:12:34','2026-12-17 14:12:34'),('01a28587-1eb6-72cc-b8f8-9db866b507b2','01a28572-07ce-737c-a3d2-f0d7f63ef774',3,'2026-12-28','Jammu and Kashmir','Day 3',NULL,'2026-12-17 14:12:34','2026-12-17 14:12:34'),('01a28587-1eb9-7210-a777-3a0286ca6cf1','01a28572-07ce-737c-a3d2-f0d7f63ef774',4,'2026-12-29','Jammu and Kashmir','Day 4',NULL,'2026-12-17 14:12:34','2026-12-17 14:12:34'),('01a28587-1ebb-7e7a-adea-46e09ae8f6b3','01a28572-07ce-737c-a3d2-f0d7f63ef774',5,'2026-12-30','Jammu and Kashmir','Day 5',NULL,'2026-12-17 14:12:34','2026-12-17 14:12:34');
/*!40000 ALTER TABLE `quotation_days` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quotation_events`
--

DROP TABLE IF EXISTS `quotation_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `quotation_events` (
  `id` char(36) NOT NULL,
  `quotation_id` char(36) NOT NULL,
  `event_type` varchar(40) NOT NULL,
  `actor_id` char(36) DEFAULT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `occurred_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `quotation_events_quotation_id_foreign` (`quotation_id`),
  KEY `quotation_events_actor_id_foreign` (`actor_id`),
  CONSTRAINT `quotation_events_actor_id_foreign` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotation_events_quotation_id_foreign` FOREIGN KEY (`quotation_id`) REFERENCES `quotations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotation_events`
--

LOCK TABLES `quotation_events` WRITE;
/*!40000 ALTER TABLE `quotation_events` DISABLE KEYS */;
INSERT INTO `quotation_events` VALUES ('01a27fff-affd-7e39-9510-bdbfeb0513e3','01a27fe9-aad0-7bf3-a688-2cc992a4f41f','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"email\"}','2026-12-16 12:26:32'),('01a27fff-b4fb-7bef-a651-be4c689df5be','01a27fe9-aad0-7bf3-a688-2cc992a4f41f','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"whatsapp\"}','2026-12-16 12:26:34'),('01a28000-a148-725a-b2f4-663637de47ab','01a28000-a138-79eb-9970-6c771747bfa2','revised','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"from_revision\":1}','2026-12-16 12:27:34'),('01a28000-a89a-7a04-af27-6bd81a69e75b','01a28000-a138-79eb-9970-6c771747bfa2','accepted','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:27:36'),('01a28000-b04d-78ed-abc3-adb111a9629a','01a28000-a138-79eb-9970-6c771747bfa2','withdrawn','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:27:38'),('01a28002-2774-7743-90d3-be7e7cfba2dd','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"email\"}','2026-12-16 12:29:14'),('01a28002-2df7-7445-a4f3-bace07eac486','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"whatsapp\"}','2026-12-16 12:29:16'),('01a28002-311d-7537-bc46-b87e80cb9090','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"whatsapp\"}','2026-12-16 12:29:17'),('01a28002-32c6-786a-a83f-d7d8f989a4d7','01a28002-32ad-7753-bd3f-26f2f2fba2fb','revised','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"from_revision\":1}','2026-12-16 12:29:17'),('01a28002-391c-725e-9a0d-ffa61dcdb5d2','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f','accepted','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:29:19'),('01a28002-3a9b-70e5-bebc-e9de0a6d06e6','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f','withdrawn','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:29:19'),('01a28002-681e-76f5-bd0e-ed13a277b53e','01a28002-6807-7ab8-b09d-a5fc5b05d741','revised','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"from_revision\":2}','2026-12-16 12:29:31'),('01a28002-9df6-77ce-b5b4-73bb54739961','01a28002-6807-7ab8-b09d-a5fc5b05d741','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"email\"}','2026-12-16 12:29:44'),('01a28002-a451-76ed-a974-0277e53e7070','01a28002-6807-7ab8-b09d-a5fc5b05d741','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"whatsapp\"}','2026-12-16 12:29:46'),('01a28003-db45-7760-bbb5-b6976a2d89dd','01a27fe9-a730-73e3-927a-da79e1aa6b39','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"email\"}','2026-12-16 12:31:06'),('01a28003-df9e-7283-a912-ccd081e26c22','01a27fe9-a730-73e3-927a-da79e1aa6b39','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"whatsapp\"}','2026-12-16 12:31:07'),('01a28003-e069-772b-bd30-07db1c5c074f','01a28003-e060-76e9-bdc2-78335fa46ff0','revised','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"from_revision\":1}','2026-12-16 12:31:07'),('01a28004-053a-7ae1-bdcc-ce599c4d7b22','01a28003-e060-76e9-bdc2-78335fa46ff0','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"email\"}','2026-12-16 12:31:16'),('01a28005-2791-77ba-9fa7-df8fca2dc7d5','01a27fe9-ab0a-7a1c-8515-48b1ef384267','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"email\"}','2026-12-16 12:32:31'),('01a28005-2d62-7b26-9925-0a4509630b52','01a27fe9-ab0a-7a1c-8515-48b1ef384267','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"whatsapp\"}','2026-12-16 12:32:32'),('01a28005-34bc-7eb0-b76d-37a5267b8462','01a28005-34a4-74a3-9cc7-f69b5b36ae34','revised','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"from_revision\":1}','2026-12-16 12:32:34'),('01a28005-3640-783d-8e6b-456ef5894158','01a27fe9-ab0a-7a1c-8515-48b1ef384267','accepted','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:32:34'),('01a28005-38f5-789f-a8bc-b5c004c028df','01a27fe9-ab0a-7a1c-8515-48b1ef384267','withdrawn','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:32:35'),('01a28006-c96f-7d58-8503-f7de8da835a9','01a28006-c965-7251-95cc-872d1c3f6d8a','revised','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"from_revision\":2}','2026-12-16 12:34:18'),('01a28006-effc-7404-b7b5-a2c50093fcf3','01a28006-c965-7251-95cc-872d1c3f6d8a','withdrawn','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:34:28'),('01a28008-41e8-771a-8838-8e64d5b9489a','01a28008-41da-76c4-8994-2b2a592fc641','revised','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"from_revision\":3}','2026-12-16 12:35:54'),('01a28008-4cae-71a1-8363-99dc10563694','01a28008-41da-76c4-8994-2b2a592fc641','withdrawn','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:35:57'),('01a2800e-617e-7e10-af53-0dd1f6f59ffb','01a2800e-616e-7cb8-8e1b-afb540c8dd02','revised','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"from_revision\":4}','2026-12-16 12:42:35'),('01a2800e-75e1-763d-aa6b-10ec73b5c8ae','01a2800e-616e-7cb8-8e1b-afb540c8dd02','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"email\"}','2026-12-16 12:42:41'),('01a2800e-7b6b-7c20-a244-c29daddeed0b','01a2800e-616e-7cb8-8e1b-afb540c8dd02','accepted','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:42:42'),('01a28010-0478-7e62-9015-0af0dda0c547','01a28010-046c-7926-bb8a-63f7c1d7e8ec','revised','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"from_revision\":5}','2026-12-16 12:44:23'),('01a2801e-b2a8-7f22-a536-425d38866563','01a28010-046c-7926-bb8a-63f7c1d7e8ec','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"email\"}','2026-12-16 13:00:25'),('01a2801e-bf78-7acc-84a9-5b4f189ac1bd','01a28010-046c-7926-bb8a-63f7c1d7e8ec','sent','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','{\"channel\":\"whatsapp\"}','2026-12-16 13:00:28'),('01a280a7-cc9c-7b81-8ea7-7c0df700df7b','01a28002-6807-7ab8-b09d-a5fc5b05d741','accepted','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'2026-12-16 15:30:10');
/*!40000 ALTER TABLE `quotation_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quotation_items`
--

DROP TABLE IF EXISTS `quotation_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `quotation_items` (
  `id` char(36) NOT NULL,
  `quotation_id` char(36) NOT NULL,
  `day_no` smallint(5) unsigned DEFAULT NULL,
  `event_date` date DEFAULT NULL,
  `hotel_option` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `vendor_id` char(36) DEFAULT NULL,
  `hotel_id` char(36) DEFAULT NULL,
  `vendor_rate_id` char(36) DEFAULT NULL,
  `service_type` varchar(60) NOT NULL,
  `description` varchar(255) NOT NULL,
  `qty` decimal(10,2) NOT NULL DEFAULT 1.00,
  `rooms` smallint(5) unsigned NOT NULL DEFAULT 1,
  `nights` smallint(5) unsigned NOT NULL DEFAULT 1,
  `unit_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `net_cost` decimal(14,2) NOT NULL DEFAULT 0.00,
  `room_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `extra_persons` smallint(5) unsigned NOT NULL DEFAULT 0,
  `adult_count` smallint(5) unsigned NOT NULL DEFAULT 0,
  `extra_person_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `children_no_bed` smallint(5) unsigned NOT NULL DEFAULT 0,
  `child_count` smallint(5) unsigned NOT NULL DEFAULT 0,
  `child_without_bed_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `child_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `markup_percent` decimal(8,2) NOT NULL DEFAULT 0.00,
  `meal_plan` varchar(40) DEFAULT NULL,
  `room_type` varchar(100) DEFAULT NULL,
  `vehicle_category` varchar(100) DEFAULT NULL,
  `season_name` varchar(60) DEFAULT NULL,
  `star_rating` tinyint(3) unsigned DEFAULT NULL,
  `check_in` date DEFAULT NULL,
  `check_out` date DEFAULT NULL,
  `start_time` varchar(20) DEFAULT NULL,
  `end_time` varchar(20) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `discount` decimal(14,2) NOT NULL DEFAULT 0.00,
  `taxable_value` decimal(14,2) NOT NULL DEFAULT 0.00,
  `tax_code_id` char(36) DEFAULT NULL,
  `tax_amount` decimal(14,2) NOT NULL DEFAULT 0.00,
  `total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `cost_snapshot` decimal(14,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `quotation_items_quotation_id_foreign` (`quotation_id`),
  KEY `quotation_items_vendor_id_foreign` (`vendor_id`),
  KEY `quotation_items_hotel_id_foreign` (`hotel_id`),
  KEY `quotation_items_vendor_rate_id_foreign` (`vendor_rate_id`),
  CONSTRAINT `quotation_items_hotel_id_foreign` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotation_items_quotation_id_foreign` FOREIGN KEY (`quotation_id`) REFERENCES `quotations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `quotation_items_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotation_items_vendor_rate_id_foreign` FOREIGN KEY (`vendor_rate_id`) REFERENCES `vendor_rates` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotation_items`
--

LOCK TABLES `quotation_items` WRITE;
/*!40000 ALTER TABLE `quotation_items` DISABLE KEYS */;
INSERT INTO `quotation_items` VALUES ('01a27fe9-a621-7a72-9f16-9aa07e2a12fb','01a27fe9-a61b-7ae9-936c-e78881fe8674',NULL,NULL,0,NULL,NULL,NULL,'hotel','Munnar & Thekkady 4-Star Resorts + Houseboat (5 Nights)',1.00,1,1,62000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,62000.00,NULL,3100.00,65100.00,52000.00,'2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a27fe9-a623-7bb2-bf09-809a3858adb9','01a27fe9-a61b-7ae9-936c-e78881fe8674',NULL,NULL,0,NULL,NULL,NULL,'transport','AC Innova Crysta Disposal (6 Days)',1.00,1,1,18000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,18000.00,NULL,900.00,18900.00,14500.00,'2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a27fe9-a737-7760-a88b-d76ca3719cf4','01a27fe9-a730-73e3-927a-da79e1aa6b39',NULL,NULL,0,NULL,NULL,NULL,'hotel','Goa 4-Star Beach Resort (4 Nights)',1.00,1,1,25000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,25000.00,NULL,1250.00,26250.00,20000.00,'2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a27fe9-aa7d-7ffb-b4cb-82052cb6877c','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',1,'2026-12-26',0,NULL,NULL,NULL,'DayItinerary','Srinagar - Pahalgam Transfer',1.00,1,1,0.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Arrive at Srinagar Airport, transfer to Pahalgam via Saffron fields, Cricket Bat Factory & Apple Garden.',0.00,0.00,NULL,0.00,0.00,0.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa80-7760-86ce-db50781b1cf3','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',1,'2026-12-26',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa82-7af1-8214-aaa8352fd35e','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',1,'2026-12-26',1,NULL,NULL,NULL,'Accommodation','Pahalgam Retreat',1.00,1,1,3200.00,3200.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','DELUXE (1 Double)',NULL,NULL,3,'2026-12-26','2026-12-27','13:00','14:00',NULL,0.00,3200.00,NULL,0.00,3200.00,3200.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa84-76b4-ab5c-de33fdfbc75f','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',1,'2026-12-26',2,NULL,NULL,NULL,'Accommodation','Pineview Heritage Resort',1.00,1,1,5400.00,5400.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','SUPER DELUXE (1 Double)',NULL,NULL,4,'2026-12-26','2026-12-27','13:00','14:00',NULL,0.00,5400.00,NULL,0.00,5400.00,5400.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa86-7049-9ec5-65016b5d7950','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',2,'2026-12-27',0,NULL,NULL,NULL,'Activity','ABC Pahalgam Sightseeing',1.00,1,1,2350.00,2350.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Aru, Betaab Valley & Chandanwari Sightseeing by Local Private Union Cab.',0.00,2350.00,NULL,0.00,2350.00,2350.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa87-7eb0-988e-f8c09ecdb671','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',2,'2026-12-27',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa8a-71be-aec2-fa212f27e29f','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',2,'2026-12-27',1,NULL,NULL,NULL,'Accommodation','Elaf Residency',1.00,1,1,8400.00,8400.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','DELUXE (1 Double)',NULL,NULL,3,'2026-12-27','2026-12-30','13:00','14:00',NULL,0.00,8400.00,NULL,0.00,8400.00,8400.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa8c-74b4-8639-27ed9ac83196','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',2,'2026-12-27',2,NULL,NULL,NULL,'Accommodation','Dal Lake Deluxe Houseboat + Hotel',1.00,1,1,12600.00,12600.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','PREMIUM SUITE (1 Double)',NULL,NULL,4,'2026-12-27','2026-12-30','13:00','14:00',NULL,0.00,12600.00,NULL,0.00,12600.00,12600.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa8e-734f-b6d3-f2d1da33c898','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',3,'2026-12-28',0,NULL,NULL,NULL,'Activity','1 Hr. Shikara Ride (1 Boat)',1.00,1,1,500.00,500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Dal Lake Evening Sunset Shikara Ride.',0.00,500.00,NULL,0.00,500.00,500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa90-7137-819d-509eaa2e9d13','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',3,'2026-12-28',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa91-7c87-ab2f-1720fe476b3a','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',4,'2026-12-29',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-aa93-733f-a5ba-87a180433033','01a27fe9-aa6b-76e5-b9f8-0654121e9f8f',5,'2026-12-30',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab20-74e9-9995-3f9fb0c42883','01a27fe9-ab0a-7a1c-8515-48b1ef384267',1,'2027-01-07',0,NULL,NULL,NULL,'DayItinerary','Srinagar - Pahalgam Transfer',1.00,1,1,0.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Arrive at Srinagar Airport, transfer to Pahalgam via Saffron fields, Cricket Bat Factory & Apple Garden.',0.00,0.00,NULL,0.00,0.00,0.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab23-713f-ab5f-d8e59f7f6b69','01a27fe9-ab0a-7a1c-8515-48b1ef384267',1,'2027-01-07',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab26-705a-a8f2-ff2f73223036','01a27fe9-ab0a-7a1c-8515-48b1ef384267',1,'2027-01-07',1,NULL,NULL,NULL,'Accommodation','Pahalgam Retreat',1.00,1,1,3200.00,3200.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','DELUXE (1 Double)',NULL,NULL,3,'2027-01-07','2027-01-08','13:00','14:00',NULL,0.00,3200.00,NULL,0.00,3200.00,3200.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab29-73ba-ba71-7a48e9339537','01a27fe9-ab0a-7a1c-8515-48b1ef384267',1,'2027-01-07',2,NULL,NULL,NULL,'Accommodation','Pineview Heritage Resort',1.00,1,1,5400.00,5400.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','SUPER DELUXE (1 Double)',NULL,NULL,4,'2027-01-07','2027-01-08','13:00','14:00',NULL,0.00,5400.00,NULL,0.00,5400.00,5400.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab2b-7d91-9834-36ae525680fb','01a27fe9-ab0a-7a1c-8515-48b1ef384267',2,'2027-01-08',0,NULL,NULL,NULL,'Activity','ABC Pahalgam Sightseeing',1.00,1,1,2350.00,2350.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Aru, Betaab Valley & Chandanwari Sightseeing by Local Private Union Cab.',0.00,2350.00,NULL,0.00,2350.00,2350.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab2e-762d-96e9-86de8bcd6fde','01a27fe9-ab0a-7a1c-8515-48b1ef384267',2,'2027-01-08',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab30-7b68-b7ab-96daee522f71','01a27fe9-ab0a-7a1c-8515-48b1ef384267',2,'2027-01-08',1,NULL,NULL,NULL,'Accommodation','Elaf Residency',1.00,1,1,8400.00,8400.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','DELUXE (1 Double)',NULL,NULL,3,'2027-01-08','2027-01-11','13:00','14:00',NULL,0.00,8400.00,NULL,0.00,8400.00,8400.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab33-71d7-83f6-f6b567cc5c53','01a27fe9-ab0a-7a1c-8515-48b1ef384267',2,'2027-01-08',2,NULL,NULL,NULL,'Accommodation','Dal Lake Deluxe Houseboat + Hotel',1.00,1,1,12600.00,12600.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','PREMIUM SUITE (1 Double)',NULL,NULL,4,'2027-01-08','2027-01-11','13:00','14:00',NULL,0.00,12600.00,NULL,0.00,12600.00,12600.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab35-7451-bb8a-5ae68b094408','01a27fe9-ab0a-7a1c-8515-48b1ef384267',3,'2027-01-09',0,NULL,NULL,NULL,'Activity','1 Hr. Shikara Ride (1 Boat)',1.00,1,1,500.00,500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Dal Lake Evening Sunset Shikara Ride.',0.00,500.00,NULL,0.00,500.00,500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab37-78a7-85b6-4a5a364fe272','01a27fe9-ab0a-7a1c-8515-48b1ef384267',3,'2027-01-09',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab3a-76c4-90a1-f2b9579e9137','01a27fe9-ab0a-7a1c-8515-48b1ef384267',4,'2027-01-10',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab3c-7c31-aef9-160078bbfd56','01a27fe9-ab0a-7a1c-8515-48b1ef384267',5,'2027-01-11',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fe9-ab61-7a35-b7d3-25c4cf59993c','01a27fe9-ab56-7abc-93c4-f31dc61e4084',1,NULL,1,NULL,NULL,NULL,'Accommodation','Kerala Deluxe Package (2A/0C)',1.00,1,1,40476.19,33190.48,0.00,0,0,0.00,0,0,0.00,0.00,10.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,40476.19,NULL,2023.81,42500.00,33190.48,'2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a27fff-8eba-7c28-a660-bda87c413181','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'DayItinerary','Srinagar - Pahalgam Transfer',1.00,1,1,0.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,0.00,NULL,0.00,0.00,0.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a27fff-8ebd-7f2b-9e40-f5af2591c5a7','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a27fff-8ec0-753f-bd35-a4f8f354b647','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'Accommodation','Pahalgam Retreat',1.00,1,1,3200.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,3200.00,NULL,0.00,3200.00,3200.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a27fff-8ec2-7f33-b187-a296d56ddcfe','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'Accommodation','Pineview Heritage Resort',1.00,1,1,5400.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,5400.00,NULL,0.00,5400.00,5400.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a27fff-8ec5-7676-b31f-627d391702f7','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'Activity','ABC Pahalgam Sightseeing',1.00,1,1,2350.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,2350.00,NULL,0.00,2350.00,2350.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a27fff-8ec6-7f99-8152-2b63d6e97992','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a27fff-8ec8-7b26-b280-95d5e3e1e449','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'Accommodation','Elaf Residency',1.00,1,1,8400.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,8400.00,NULL,0.00,8400.00,8400.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a27fff-8eca-73fb-a459-032fa5a41f07','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'Accommodation','Dal Lake Deluxe Houseboat + Hotel',1.00,1,1,12600.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,12600.00,NULL,0.00,12600.00,12600.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a27fff-8ecd-7831-b90e-1e66795ebfed','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a27fff-8ecf-7506-8b6b-e7dd172649c3','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a27fff-8ed1-70ed-bf51-4106f5c4ad6b','01a27fe9-aad0-7bf3-a688-2cc992a4f41f',NULL,NULL,0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:26:24','2026-12-16 12:26:24'),('01a28000-9cc0-7778-a53d-7c9cb8366ba2','01a28000-6660-7410-b24b-d992dd888692',NULL,NULL,0,NULL,NULL,NULL,'hotel','New Service',1.00,1,1,5000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,5000.00,NULL,0.00,5000.00,0.00,'2026-12-16 12:27:33','2026-12-16 12:27:33'),('01a28000-a145-700c-b890-0a3170f30164','01a28000-a138-79eb-9970-6c771747bfa2',NULL,NULL,0,NULL,NULL,NULL,'hotel','New Service',1.00,1,1,5000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,5000.00,NULL,0.00,5000.00,0.00,'2026-12-16 12:27:34','2026-12-16 12:27:34'),('01a28002-32b5-7c62-b913-36c72d187238','01a28002-32ad-7753-bd3f-26f2f2fba2fb',1,'2026-12-26',0,NULL,NULL,NULL,'DayItinerary','Srinagar - Pahalgam Transfer',1.00,1,1,0.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Arrive at Srinagar Airport, transfer to Pahalgam via Saffron fields, Cricket Bat Factory & Apple Garden.',0.00,0.00,NULL,0.00,0.00,0.00,'2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-32b7-723d-880a-d042ee4f128c','01a28002-32ad-7753-bd3f-26f2f2fba2fb',1,'2026-12-26',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:29:17','2026-12-16 12:41:28'),('01a28002-32b8-73a5-9486-8c89fc7e96d2','01a28002-32ad-7753-bd3f-26f2f2fba2fb',1,'2026-12-26',1,NULL,NULL,NULL,'Accommodation','Pahalgam Retreat',1.00,1,1,3200.00,3200.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','DELUXE (1 Double)',NULL,NULL,3,'2026-12-26','2026-12-27','13:00','14:00',NULL,0.00,3200.00,NULL,0.00,3200.00,3200.00,'2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-32ba-723d-aa42-c5cd84d661fd','01a28002-32ad-7753-bd3f-26f2f2fba2fb',2,'2026-12-27',0,NULL,NULL,NULL,'Activity','ABC Pahalgam Sightseeing',1.00,1,1,2350.00,2350.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Aru, Betaab Valley & Chandanwari Sightseeing by Local Private Union Cab.',0.00,2350.00,NULL,0.00,2350.00,2350.00,'2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-32ba-7f78-aa42-c5cd8545f5fc','01a28002-32ad-7753-bd3f-26f2f2fba2fb',2,'2026-12-27',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-32bc-7635-8c61-49b2774fc3cc','01a28002-32ad-7753-bd3f-26f2f2fba2fb',2,'2026-12-27',1,NULL,NULL,NULL,'Accommodation','Elaf Residency',1.00,1,1,8400.00,8400.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','DELUXE (1 Double)',NULL,NULL,3,'2026-12-27','2026-12-30','13:00','14:00',NULL,0.00,8400.00,NULL,0.00,8400.00,8400.00,'2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-32bf-7e87-ab9d-bc79e97e3a91','01a28002-32ad-7753-bd3f-26f2f2fba2fb',2,'2026-12-27',2,NULL,NULL,NULL,'Accommodation','Dal Lake Deluxe Houseboat + Hotel',1.00,1,1,12600.00,12600.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','PREMIUM SUITE (1 Double)',NULL,NULL,4,'2026-12-27','2026-12-30','13:00','14:00',NULL,0.00,12600.00,NULL,0.00,12600.00,12600.00,'2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-32c0-7feb-a7d0-f9f62de90f53','01a28002-32ad-7753-bd3f-26f2f2fba2fb',3,'2026-12-28',0,NULL,NULL,NULL,'Activity','1 Hr. Shikara Ride (1 Boat)',1.00,1,1,500.00,500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Dal Lake Evening Sunset Shikara Ride.',0.00,500.00,NULL,0.00,500.00,500.00,'2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-32c1-7d91-8760-51eb9c0c3fb1','01a28002-32ad-7753-bd3f-26f2f2fba2fb',3,'2026-12-28',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-32c2-7fef-9c24-f9b23fc6f0bd','01a28002-32ad-7753-bd3f-26f2f2fba2fb',4,'2026-12-29',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-32c4-70f5-9e42-d8088a68d7cc','01a28002-32ad-7753-bd3f-26f2f2fba2fb',5,'2026-12-30',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:29:17','2026-12-16 12:29:17'),('01a28002-680e-7f4f-849d-f27c33544d58','01a28002-6807-7ab8-b09d-a5fc5b05d741',1,'2026-12-26',0,NULL,NULL,NULL,'DayItinerary','Srinagar - Pahalgam Transfer',1.00,1,1,0.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Arrive at Srinagar Airport, transfer to Pahalgam via Saffron fields, Cricket Bat Factory & Apple Garden.',0.00,0.00,NULL,0.00,0.00,0.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-6810-717c-8313-325a2e701560','01a28002-6807-7ab8-b09d-a5fc5b05d741',1,'2026-12-26',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-6811-7133-a2ce-ecdfd08c4de2','01a28002-6807-7ab8-b09d-a5fc5b05d741',1,'2026-12-26',1,NULL,NULL,NULL,'Accommodation','Pahalgam Retreat',1.00,1,1,3200.00,3200.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','DELUXE (1 Double)',NULL,NULL,3,'2026-12-26','2026-12-27','13:00','14:00',NULL,0.00,3200.00,NULL,0.00,3200.00,3200.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-6812-7228-b114-2d9b67d2f42e','01a28002-6807-7ab8-b09d-a5fc5b05d741',1,'2026-12-26',2,NULL,NULL,NULL,'Accommodation','Pineview Heritage Resort',1.00,1,1,5400.00,5400.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','SUPER DELUXE (1 Double)',NULL,NULL,4,'2026-12-26','2026-12-27','13:00','14:00',NULL,0.00,5400.00,NULL,0.00,5400.00,5400.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-6813-7408-a67d-a9323ea8044d','01a28002-6807-7ab8-b09d-a5fc5b05d741',2,'2026-12-27',0,NULL,NULL,NULL,'Activity','ABC Pahalgam Sightseeing',1.00,1,1,2350.00,2350.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Aru, Betaab Valley & Chandanwari Sightseeing by Local Private Union Cab.',0.00,2350.00,NULL,0.00,2350.00,2350.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-6814-739d-85e6-12b162716f0e','01a28002-6807-7ab8-b09d-a5fc5b05d741',2,'2026-12-27',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-6815-7106-aafb-9d3251a02f0c','01a28002-6807-7ab8-b09d-a5fc5b05d741',2,'2026-12-27',1,NULL,NULL,NULL,'Accommodation','Elaf Residency',1.00,1,1,8400.00,8400.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','DELUXE (1 Double)',NULL,NULL,3,'2026-12-27','2026-12-30','13:00','14:00',NULL,0.00,8400.00,NULL,0.00,8400.00,8400.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-6815-7e04-aafb-9d3252713d6d','01a28002-6807-7ab8-b09d-a5fc5b05d741',2,'2026-12-27',2,NULL,NULL,NULL,'Accommodation','Dal Lake Deluxe Houseboat + Hotel',1.00,1,1,12600.00,12600.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','PREMIUM SUITE (1 Double)',NULL,NULL,4,'2026-12-27','2026-12-30','13:00','14:00',NULL,0.00,12600.00,NULL,0.00,12600.00,12600.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-6816-7db6-a3c6-84661d0a748e','01a28002-6807-7ab8-b09d-a5fc5b05d741',3,'2026-12-28',0,NULL,NULL,NULL,'Activity','1 Hr. Shikara Ride (1 Boat)',1.00,1,1,500.00,500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00','Dal Lake Evening Sunset Shikara Ride.',0.00,500.00,NULL,0.00,500.00,500.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-6817-7fae-815e-401faa2e1ace','01a28002-6807-7ab8-b09d-a5fc5b05d741',3,'2026-12-28',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-681a-7a6a-8204-2d89d140298e','01a28002-6807-7ab8-b09d-a5fc5b05d741',4,'2026-12-29',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28002-681b-7b7c-9725-e107470b458c','01a28002-6807-7ab8-b09d-a5fc5b05d741',5,'2026-12-30',0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,1500.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'13:00','14:00',NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:29:31','2026-12-16 12:29:31'),('01a28003-e067-7585-abdc-a19d91f96123','01a28003-e060-76e9-bdc2-78335fa46ff0',NULL,NULL,0,NULL,NULL,NULL,'hotel','Goa 4-Star Beach Resort (4 Nights)',1.00,1,1,25000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,25000.00,NULL,1250.00,26250.00,20000.00,'2026-12-16 12:31:07','2026-12-16 12:31:07'),('01a28006-58d7-7c49-a838-d411d9db8c9b','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'DayItinerary','Srinagar - Pahalgam Transfer',1.00,1,1,0.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,0.00,NULL,0.00,0.00,0.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58d8-7e45-a597-af8a78731304','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58d9-7c87-a456-2f18d47482be','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Accommodation','Pahalgam Retreat',1.00,1,1,3200.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,3200.00,NULL,0.00,3200.00,3200.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58da-77ba-8dea-3532d1eba2f3','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Accommodation','Pineview Heritage Resort',1.00,1,1,5400.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,5400.00,NULL,0.00,5400.00,5400.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58db-79ca-9f10-ba64ad65c9b4','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Activity','ABC Pahalgam Sightseeing',1.00,1,1,2350.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,2350.00,NULL,0.00,2350.00,2350.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58dc-7974-8d22-3e0f87ea2aa4','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58dd-7614-a711-b4fe016f65dc','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Accommodation','Elaf Residency',1.00,1,1,8400.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,8400.00,NULL,0.00,8400.00,8400.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58de-7018-8cc6-da28f38ec306','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Accommodation','Dal Lake Deluxe Houseboat + Hotel',1.00,1,1,12600.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,12600.00,NULL,0.00,12600.00,12600.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58de-77d2-8cc6-da28f3b02799','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Activity','1 Hr. Shikara Ride (1 Boat)',1.00,1,1,500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,500.00,NULL,0.00,500.00,500.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58df-7035-a18a-29a3fc3e74a9','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58df-77c6-a18a-29a3fc6b56af','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-58df-7f2f-a18a-29a3fceda42d','01a28005-34a4-74a3-9cc7-f69b5b36ae34',NULL,NULL,0,NULL,NULL,NULL,'Transportation - Private','Sedan',1.00,1,1,1500.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,1500.00,NULL,0.00,1500.00,1500.00,'2026-12-16 12:33:49','2026-12-16 12:33:49'),('01a28006-c96d-7312-8f62-2ec993059128','01a28006-c965-7251-95cc-872d1c3f6d8a',NULL,NULL,0,NULL,NULL,NULL,'hotel','New Service',1.00,1,1,5000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,5000.00,NULL,0.00,5000.00,0.00,'2026-12-16 12:34:18','2026-12-16 12:34:18'),('01a28008-41e4-7818-96ce-3d7196f69afa','01a28008-41da-76c4-8994-2b2a592fc641',NULL,NULL,0,NULL,NULL,NULL,'hotel','New Service',1.00,1,1,5000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,5000.00,NULL,0.00,5000.00,0.00,'2026-12-16 12:35:54','2026-12-16 12:35:54'),('01a2800e-617a-7b33-8ba9-f037137eba42','01a2800e-616e-7cb8-8e1b-afb540c8dd02',NULL,NULL,0,NULL,NULL,NULL,'hotel','New Service',1.00,1,1,5000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,5000.00,NULL,0.00,5000.00,0.00,'2026-12-16 12:42:35','2026-12-16 12:42:35'),('01a28011-9678-71f7-8c65-ad0b33cf4c25','01a28010-046c-7926-bb8a-63f7c1d7e8ec',1,'2026-12-30',2,NULL,NULL,NULL,'Accommodation','pahalgam',1.00,1,1,27.60,23.00,0.00,0,0,0.00,0,0,0.00,0.00,20.00,'MAP','Deluxe (1 Double)',NULL,NULL,3,'2026-12-30','2026-12-30','13:00','14:00',NULL,0.00,27.60,NULL,0.00,27.60,23.00,'2026-12-16 12:46:06','2026-12-16 12:46:06'),('01a28013-174b-77ca-8b7e-1935afeaaa95','01a28002-32ad-7753-bd3f-26f2f2fba2fb',1,'2026-12-26',2,NULL,NULL,NULL,'Accommodation','Pineview Heritage Resort',1.00,1,1,5400.00,5400.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,'MAP','Deluxe (1 Double)',NULL,NULL,3,'2026-12-26','2026-12-27','13:00','14:00',NULL,0.00,5400.00,NULL,0.00,5400.00,5400.00,'2026-12-16 12:47:44','2026-12-16 12:47:44'),('01a28572-07d2-7edd-8c12-cbb034fc0a98','01a28572-07ce-737c-a3d2-f0d7f63ef774',1,NULL,0,NULL,NULL,NULL,'Full Package','Jammu and Kashmir (2A/0C)',1.00,1,1,30000.00,30000.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,30000.00,NULL,0.00,30000.00,0.00,'2026-12-17 13:49:32','2026-12-17 13:49:32');
/*!40000 ALTER TABLE `quotation_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quotations`
--

DROP TABLE IF EXISTS `quotations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `quotations` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `quotation_no` varchar(40) NOT NULL,
  `revision_no` smallint(5) unsigned NOT NULL DEFAULT 1,
  `lead_id` char(36) DEFAULT NULL,
  `customer_id` char(36) DEFAULT NULL,
  `agent_id` char(36) DEFAULT NULL,
  `package_id` char(36) DEFAULT NULL,
  `title` varchar(200) DEFAULT NULL,
  `destinations_route` varchar(255) DEFAULT NULL,
  `cover_photo_url` varchar(255) DEFAULT NULL,
  `issue_date` date NOT NULL,
  `valid_until` date NOT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'draft',
  `travel_start` date DEFAULT NULL,
  `travel_end` date DEFAULT NULL,
  `pax_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`pax_snapshot`)),
  `subtotal` decimal(14,2) NOT NULL DEFAULT 0.00,
  `discount_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `taxable_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `tax_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `grand_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `pricing_mode` varchar(20) NOT NULL DEFAULT 'total',
  `gst_mode` varchar(20) NOT NULL DEFAULT 'on_total',
  `base_markup_percent` decimal(8,2) NOT NULL DEFAULT 0.00,
  `extra_markup` decimal(14,2) NOT NULL DEFAULT 0.00,
  `cgst_percent` decimal(6,2) NOT NULL DEFAULT 0.00,
  `sgst_percent` decimal(6,2) NOT NULL DEFAULT 0.00,
  `igst_percent` decimal(6,2) NOT NULL DEFAULT 5.00,
  `tcs_percent` decimal(6,2) NOT NULL DEFAULT 0.00,
  `currency` varchar(10) NOT NULL DEFAULT 'INR',
  `selected_option` tinyint(3) unsigned NOT NULL DEFAULT 1,
  `early_bird_offer` varchar(255) DEFAULT NULL,
  `terms` text DEFAULT NULL,
  `inclusions` text DEFAULT NULL,
  `exclusions` text DEFAULT NULL,
  `payment_schedule` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`payment_schedule`)),
  `cancellation_policy` text DEFAULT NULL,
  `prepared_by` char(36) NOT NULL,
  `approver_id` char(36) DEFAULT NULL,
  `accepted_at` timestamp NULL DEFAULT NULL,
  `accepted_revision` smallint(5) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `quotations_company_id_quotation_no_revision_no_unique` (`company_id`,`quotation_no`,`revision_no`),
  KEY `quotations_lead_id_foreign` (`lead_id`),
  KEY `quotations_customer_id_foreign` (`customer_id`),
  KEY `quotations_agent_id_foreign` (`agent_id`),
  KEY `quotations_package_id_foreign` (`package_id`),
  KEY `quotations_prepared_by_foreign` (`prepared_by`),
  KEY `quotations_approver_id_foreign` (`approver_id`),
  KEY `quotations_company_id_status_index` (`company_id`,`status`),
  CONSTRAINT `quotations_agent_id_foreign` FOREIGN KEY (`agent_id`) REFERENCES `agents` (`id`),
  CONSTRAINT `quotations_approver_id_foreign` FOREIGN KEY (`approver_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotations_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `quotations_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  CONSTRAINT `quotations_lead_id_foreign` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`),
  CONSTRAINT `quotations_package_id_foreign` FOREIGN KEY (`package_id`) REFERENCES `packages` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotations_prepared_by_foreign` FOREIGN KEY (`prepared_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotations`
--

LOCK TABLES `quotations` WRITE;
/*!40000 ALTER TABLE `quotations` DISABLE KEYS */;
INSERT INTO `quotations` VALUES ('01a27fe9-a61b-7ae9-936c-e78881fe8674','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/B2B/0001',1,'01a27fe9-a611-74f1-a875-c4f5af1ec3e0',NULL,'01a27fe9-a53b-7c35-a528-e849a82a390e',NULL,NULL,NULL,NULL,'2026-12-16','2026-12-26','sent','2027-01-03','2027-01-08',NULL,80000.00,0.00,80000.00,4000.00,84000.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,'50% advance on confirmation; balance 7 days before departure.',NULL,NULL,NULL,NULL,'01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6',NULL,NULL,NULL,'2026-12-16 12:02:28','2026-12-16 12:02:28',NULL),('01a27fe9-a730-73e3-927a-da79e1aa6b39','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/DEMO/0001',1,'01a27fe9-a72a-7ecc-9ad6-725aa81556e7','01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,NULL,NULL,NULL,NULL,'2026-12-16','2026-12-30','sent',NULL,NULL,NULL,25000.00,0.00,25000.00,1250.00,26250.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,NULL,NULL,NULL,NULL,NULL,'01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c',NULL,NULL,NULL,'2026-12-16 12:02:28','2026-12-16 12:02:28',NULL),('01a27fe9-aa6b-76e5-b9f8-0654121e9f8f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/QRY/105394',1,'01a27fe9-aa53-7af5-996c-9e9868d7216d',NULL,'01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','01a27fe9-a9de-7c04-86a3-24e3533d70ff','Kashmir Deluxe 4 Night / 5 Days Package','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar',NULL,'2026-12-16','2026-12-26','withdrawn','2026-12-26','2026-12-30','\"2A\\/0C\\/0I\"',26976.19,0.00,26976.19,1348.81,28325.00,'total','on_total',0.00,5026.19,0.00,0.00,5.00,0.00,'INR',1,'Complimentary Shikara Ride for B2B Partner Bookings','50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 / Check-out 11:00.','4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\nPrivate Sedan AC Transfers & Sightseeing\n1 Hour Shikara Ride on Dal Lake\nAll Toll, Parking & Driver Allowance','Airfare / Train Tickets unless added\nGulmarg Gondola Phase 1 & 2 Tickets\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\nPersonal expenses, heater charges & tips',NULL,'30+ days prior: 15% retention\n15-29 days prior: 40% retention\nWithin 14 days / No-show: 100% non-refundable','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'2026-12-16 12:29:19',1,'2026-12-16 12:02:29','2026-12-16 12:29:19',NULL),('01a27fe9-aad0-7bf3-a688-2cc992a4f41f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/QRY/105393',1,'01a27fe9-aac1-7651-b54d-70952eee1819',NULL,'01a27fe9-a9a3-7097-8834-4c92b1a71db0','01a27fe9-a9de-7c04-86a3-24e3533d70ff','Kashmir Deluxe 4 Night / 5 Days Package','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1400&q=80','2026-12-16','2026-12-26','sent','2026-12-31','2027-01-05','\"6A\\/0C\\/0I\"',42950.00,0.00,42950.00,2147.50,45097.50,'total','on_total',0.00,3500.00,0.00,0.00,5.00,0.00,'INR',1,'Complimentary Shikara Ride for B2B Partner Bookings','50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 / Check-out 11:00.','4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\nPrivate Sedan AC Transfers & Sightseeing\n1 Hour Shikara Ride on Dal Lake\nAll Toll, Parking & Driver Allowance','Airfare / Train Tickets unless added\nGulmarg Gondola Phase 1 & 2 Tickets\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\nPersonal expenses, heater charges & tips',NULL,'30+ days prior: 15% retention\n15-29 days prior: 40% retention\nWithin 14 days / No-show: 100% non-refundable','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,NULL,NULL,'2026-12-16 12:02:29','2026-12-16 12:32:05',NULL),('01a27fe9-ab0a-7a1c-8515-48b1ef384267','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/QRY/105392',1,'01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc','01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,'01a27fe9-a9de-7c04-86a3-24e3533d70ff','Kashmir Deluxe 4 Night / 5 Days Package','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar',NULL,'2026-12-16','2026-12-26','withdrawn','2027-01-07','2027-01-12','\"2A\\/1C\\/0I\"',25450.00,0.00,25450.00,1272.50,26722.50,'total','on_total',0.00,3500.00,0.00,0.00,5.00,0.00,'INR',1,'Free Upgrade to Houseboat on Early Confirmation','50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 / Check-out 11:00.','4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\nPrivate Sedan AC Transfers & Sightseeing\n1 Hour Shikara Ride on Dal Lake\nAll Toll, Parking & Driver Allowance','Airfare / Train Tickets unless added\nGulmarg Gondola Phase 1 & 2 Tickets\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\nPersonal expenses, heater charges & tips',NULL,'30+ days prior: 15% retention\n15-29 days prior: 40% retention\nWithin 14 days / No-show: 100% non-refundable','01a27fe9-a386-7045-8e99-750f02bf370c',NULL,'2026-12-16 12:32:34',1,'2026-12-16 12:02:29','2026-12-16 12:32:35',NULL),('01a27fe9-ab56-7abc-93c4-f31dc61e4084','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/QRY/105391',1,'01a27fe9-ab49-78b8-a5bc-3688e124de21','01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,'01a27fe9-a9e1-767e-b6de-ea90718da705','Kerala Curated Package','Kerala',NULL,'2026-12-16','2026-12-26','approved','2027-01-20','2027-01-25','\"2A\\/0C\\/0I\"',40476.19,0.00,40476.19,2023.81,42500.00,'total','on_total',0.00,3500.00,0.00,0.00,5.00,0.00,'INR',1,'Free Upgrade to Houseboat on Early Confirmation','50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 / Check-out 11:00.','4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\nPrivate Sedan AC Transfers & Sightseeing\n1 Hour Shikara Ride on Dal Lake\nAll Toll, Parking & Driver Allowance','Airfare / Train Tickets unless added\nGulmarg Gondola Phase 1 & 2 Tickets\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\nPersonal expenses, heater charges & tips',NULL,'30+ days prior: 15% retention\n15-29 days prior: 40% retention\nWithin 14 days / No-show: 100% non-refundable','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,'2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a28000-6660-7410-b24b-d992dd888692','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/26-27/0001',1,'01a27fe9-ab8f-724d-b095-bba458561d89',NULL,NULL,NULL,'Goa Custom Package','Goa',NULL,'2026-12-16','2026-12-23','draft','2026-12-28','2026-12-30','{\"adults\":1,\"children\":0,\"infants\":0}',5000.00,0.00,5000.00,0.00,5000.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,'Standard booking & cancellation terms apply.',NULL,NULL,NULL,NULL,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,'2026-12-16 12:27:19','2026-12-16 12:27:33',NULL),('01a28000-a138-79eb-9970-6c771747bfa2','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/26-27/0001',2,'01a27fe9-ab8f-724d-b095-bba458561d89',NULL,NULL,NULL,'Goa Custom Package','Goa',NULL,'2026-12-16','2026-12-23','withdrawn','2026-12-28','2026-12-30','{\"adults\":1,\"children\":0,\"infants\":0}',5000.00,0.00,5000.00,0.00,5000.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,'Standard booking & cancellation terms apply.',NULL,NULL,NULL,NULL,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:27:36',2,'2026-12-16 12:27:34','2026-12-16 12:27:38',NULL),('01a28002-32ad-7753-bd3f-26f2f2fba2fb','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/QRY/105394',2,'01a27fe9-aa53-7af5-996c-9e9868d7216d',NULL,'01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','01a27fe9-a9de-7c04-86a3-24e3533d70ff','Kashmir Deluxe 4 Night / 5 Days Package','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar','https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1400&q=80','2026-12-16','2026-12-26','draft','2026-12-26','2026-12-30','\"2A\\/0C\\/0I\"',26976.19,0.00,26976.19,1348.81,28325.00,'total','on_total',0.00,5026.19,0.00,0.00,5.00,0.00,'INR',1,'Complimentary Shikara Ride for B2B Partner Bookings','50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 / Check-out 11:00.','4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\nPrivate Sedan AC Transfers & Sightseeing\n1 Hour Shikara Ride on Dal Lake\nAll Toll, Parking & Driver Allowance','Airfare / Train Tickets unless added\nGulmarg Gondola Phase 1 & 2 Tickets\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\nPersonal expenses, heater charges & tips',NULL,'30+ days prior: 15% retention\n15-29 days prior: 40% retention\nWithin 14 days / No-show: 100% non-refundable','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,'2026-12-16 12:29:17','2026-12-16 12:47:03',NULL),('01a28002-6807-7ab8-b09d-a5fc5b05d741','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/QRY/105394',3,'01a27fe9-aa53-7af5-996c-9e9868d7216d',NULL,'01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','01a27fe9-a9de-7c04-86a3-24e3533d70ff','Kashmir Deluxe 4 Night / 5 Days Package','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar',NULL,'2026-12-16','2026-12-26','accepted','2026-12-26','2026-12-30','\"2A\\/0C\\/0I\"',26976.19,0.00,26976.19,1348.81,28325.00,'total','on_total',0.00,5026.19,0.00,0.00,5.00,0.00,'INR',1,'Complimentary Shikara Ride for B2B Partner Bookings','50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 / Check-out 11:00.','4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\nPrivate Sedan AC Transfers & Sightseeing\n1 Hour Shikara Ride on Dal Lake\nAll Toll, Parking & Driver Allowance','Airfare / Train Tickets unless added\nGulmarg Gondola Phase 1 & 2 Tickets\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\nPersonal expenses, heater charges & tips',NULL,'30+ days prior: 15% retention\n15-29 days prior: 40% retention\nWithin 14 days / No-show: 100% non-refundable','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 15:30:10',3,'2026-12-16 12:29:31','2026-12-16 15:30:10',NULL),('01a28003-e060-76e9-bdc2-78335fa46ff0','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/DEMO/0001',2,'01a27fe9-a72a-7ecc-9ad6-725aa81556e7','01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,NULL,NULL,NULL,NULL,'2026-12-16','2026-12-30','sent',NULL,NULL,NULL,25000.00,0.00,25000.00,1250.00,26250.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,NULL,NULL,NULL,NULL,NULL,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,'2026-12-16 12:31:07','2026-12-16 12:31:16',NULL),('01a28005-34a4-74a3-9cc7-f69b5b36ae34','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/QRY/105392',2,'01a27fe9-aafb-7bdb-aa0d-dfa6d89cb5cc','01a27fe9-a717-7b33-8055-04b90cd412c5',NULL,'01a27fe9-a9de-7c04-86a3-24e3533d70ff','Kashmir Deluxe 4 Night / 5 Days Package','Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar',NULL,'2026-12-16','2026-12-26','draft','2027-01-07','2027-01-12','\"2A\\/1C\\/0I\"',39950.00,0.00,39950.00,0.00,39950.00,'total','on_total',0.00,3500.00,0.00,0.00,5.00,0.00,'INR',1,'Free Upgrade to Houseboat on Early Confirmation','50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 / Check-out 11:00.','4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\nPrivate Sedan AC Transfers & Sightseeing\n1 Hour Shikara Ride on Dal Lake\nAll Toll, Parking & Driver Allowance','Airfare / Train Tickets unless added\nGulmarg Gondola Phase 1 & 2 Tickets\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\nPersonal expenses, heater charges & tips',NULL,'30+ days prior: 15% retention\n15-29 days prior: 40% retention\nWithin 14 days / No-show: 100% non-refundable','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,'2026-12-16 12:32:34','2026-12-16 12:33:49',NULL),('01a28006-c965-7251-95cc-872d1c3f6d8a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/26-27/0001',3,'01a27fe9-ab8f-724d-b095-bba458561d89',NULL,NULL,NULL,'Goa Custom Package','Goa',NULL,'2026-12-16','2026-12-23','withdrawn','2026-12-28','2026-12-30','{\"adults\":1,\"children\":0,\"infants\":0}',5000.00,0.00,5000.00,0.00,5000.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,'Standard booking & cancellation terms apply.',NULL,NULL,NULL,NULL,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,'2026-12-16 12:34:18','2026-12-16 12:34:28',NULL),('01a28008-41da-76c4-8994-2b2a592fc641','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/26-27/0001',4,'01a27fe9-ab8f-724d-b095-bba458561d89',NULL,NULL,NULL,'Goa Custom Package','Goa',NULL,'2026-12-16','2026-12-23','withdrawn','2026-12-28','2026-12-30','{\"adults\":1,\"children\":0,\"infants\":0}',5000.00,0.00,5000.00,0.00,5000.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,'Standard booking & cancellation terms apply.',NULL,NULL,NULL,NULL,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,'2026-12-16 12:35:54','2026-12-16 12:35:57',NULL),('01a2800e-616e-7cb8-8e1b-afb540c8dd02','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/26-27/0001',5,'01a27fe9-ab8f-724d-b095-bba458561d89',NULL,NULL,NULL,'Goa Custom Package','Goa',NULL,'2026-12-16','2026-12-23','accepted','2026-12-28','2026-12-30','{\"adults\":1,\"children\":0,\"infants\":0}',5000.00,0.00,5000.00,0.00,5000.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,'Standard booking & cancellation terms apply.',NULL,NULL,NULL,NULL,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'2026-12-16 12:42:42',5,'2026-12-16 12:42:35','2026-12-16 12:42:42',NULL),('01a28010-046c-7926-bb8a-63f7c1d7e8ec','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/26-27/0001',6,'01a27fe9-ab8f-724d-b095-bba458561d89',NULL,NULL,NULL,'Goa Custom Package','Goa','https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1400&q=80','2026-12-16','2026-12-23','sent','2026-12-28','2026-12-30','{\"adults\":1,\"children\":0,\"infants\":0}',0.00,0.00,0.00,0.00,0.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,'Standard booking & cancellation terms apply.',NULL,NULL,NULL,NULL,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,'2026-12-16 12:44:23','2026-12-16 13:00:25',NULL),('01a28572-07ce-737c-a3d2-f0d7f63ef774','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/QT/26-27/0002',1,'01a27fe9-aa53-7af5-996c-9e9868d7216d',NULL,'01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','01a27ff9-e223-7b8d-a31b-9e9d79eacd83','goa-loyal','Jammu and Kashmir',NULL,'2026-12-18','2026-12-25','draft','2026-12-26','2026-12-30','{\"adults\":2,\"children\":0,\"infants\":0}',30000.00,0.00,30000.00,0.00,30000.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,'50% advance on confirmation; balance 7 days prior to departure.',NULL,NULL,NULL,NULL,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,NULL,NULL,'2026-12-17 13:49:32','2026-12-17 13:49:32',NULL);
/*!40000 ALTER TABLE `quotations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `receipt_allocations`
--

DROP TABLE IF EXISTS `receipt_allocations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `receipt_allocations` (
  `id` char(36) NOT NULL,
  `receipt_id` char(36) NOT NULL,
  `invoice_id` char(36) NOT NULL,
  `allocated_amount` decimal(14,2) NOT NULL,
  `allocated_by` char(36) NOT NULL,
  `allocated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `receipt_allocations_receipt_id_index` (`receipt_id`),
  KEY `receipt_allocations_invoice_id_index` (`invoice_id`),
  CONSTRAINT `receipt_allocations_invoice_id_foreign` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`),
  CONSTRAINT `receipt_allocations_receipt_id_foreign` FOREIGN KEY (`receipt_id`) REFERENCES `receipts` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `receipt_allocations`
--

LOCK TABLES `receipt_allocations` WRITE;
/*!40000 ALTER TABLE `receipt_allocations` DISABLE KEYS */;
/*!40000 ALTER TABLE `receipt_allocations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `receipts`
--

DROP TABLE IF EXISTS `receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `receipts` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `receipt_no` varchar(50) NOT NULL,
  `receipt_date` date NOT NULL,
  `party_type` varchar(20) NOT NULL,
  `party_id` char(36) NOT NULL,
  `booking_id` char(36) DEFAULT NULL,
  `amount` decimal(14,2) NOT NULL,
  `unallocated_amount` decimal(14,2) NOT NULL,
  `mode` varchar(30) NOT NULL,
  `bank_account_id` char(36) DEFAULT NULL,
  `gateway_ref` varchar(100) DEFAULT NULL,
  `is_advance` tinyint(1) NOT NULL DEFAULT 0,
  `status` varchar(20) NOT NULL DEFAULT 'posted',
  `journal_entry_id` char(36) DEFAULT NULL,
  `created_by` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `receipts_company_id_receipt_no_unique` (`company_id`,`receipt_no`),
  UNIQUE KEY `receipts_gateway_ref_unique` (`gateway_ref`),
  KEY `receipts_company_id_index` (`company_id`),
  KEY `receipts_receipt_date_index` (`receipt_date`),
  KEY `receipts_party_id_index` (`party_id`),
  KEY `receipts_booking_id_index` (`booking_id`),
  KEY `receipts_bank_account_id_index` (`bank_account_id`),
  KEY `receipts_journal_entry_id_index` (`journal_entry_id`),
  KEY `receipts_created_by_index` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `receipts`
--

LOCK TABLES `receipts` WRITE;
/*!40000 ALTER TABLE `receipts` DISABLE KEYS */;
INSERT INTO `receipts` VALUES ('01a27fe9-a63a-7eed-8d9a-0439f84795d4','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/RCP/B2B/0001','2026-12-14','agent','01a27fe9-a53b-7c35-a528-e849a82a390e','01a27fe9-a628-78e5-a578-7f95a8d9800e',40000.00,0.00,'neft',NULL,NULL,1,'posted',NULL,'01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a27fe9-a741-7408-8d29-5a6b5f192b29','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/RCP/DEMO/0001','2026-12-16','customer','01a27fe9-a717-7b33-8055-04b90cd412c5','01a27fe9-a73b-7641-a4e0-27cee23a9470',10000.00,10000.00,'upi',NULL,NULL,1,'posted',NULL,'01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','2026-12-16 12:02:28','2026-12-16 14:25:30'),('01a27fe9-aab1-7462-af69-ae40bba81d18','01a27fe9-9079-7bc2-8dec-dc66361d4a78','JT/RCP/QRY/105394','2026-12-15','agent','01a27fe9-a99e-7fb6-a1bc-b9a6935d946d','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',15000.00,0.00,'neft',NULL,NULL,1,'posted',NULL,'01a27fe9-a466-7049-a2bf-46afc2d492fb','2026-12-16 12:02:29','2026-12-16 12:02:29');
/*!40000 ALTER TABLE `receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refunds`
--

DROP TABLE IF EXISTS `refunds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `refunds` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `party_type` varchar(20) NOT NULL,
  `party_id` char(36) DEFAULT NULL,
  `amount` decimal(14,2) NOT NULL,
  `reason` varchar(500) NOT NULL,
  `mode` varchar(30) NOT NULL DEFAULT 'bank_transfer',
  `bank_account_id` char(36) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `requested_by` char(36) NOT NULL,
  `approved_by` char(36) DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `journal_entry_id` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `refunds_company_id_index` (`company_id`),
  KEY `refunds_booking_id_index` (`booking_id`),
  KEY `refunds_party_id_index` (`party_id`),
  KEY `refunds_bank_account_id_index` (`bank_account_id`),
  KEY `refunds_journal_entry_id_index` (`journal_entry_id`),
  CONSTRAINT `refunds_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refunds`
--

LOCK TABLES `refunds` WRITE;
/*!40000 ALTER TABLE `refunds` DISABLE KEYS */;
/*!40000 ALTER TABLE `refunds` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `report_definitions`
--

DROP TABLE IF EXISTS `report_definitions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `report_definitions` (
  `id` char(36) NOT NULL,
  `key` varchar(60) NOT NULL,
  `name` varchar(120) NOT NULL,
  `category` varchar(40) NOT NULL DEFAULT 'operational',
  `filters_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`filters_json`)),
  `calculation_definition` text NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `report_definitions_key_unique` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `report_definitions`
--

LOCK TABLES `report_definitions` WRITE;
/*!40000 ALTER TABLE `report_definitions` DISABLE KEYS */;
INSERT INTO `report_definitions` VALUES ('01a27fe9-9f86-7de7-a7d2-eff7d3c21f6a','lead-funnel','Lead Funnel & Conversion','crm','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Counts leads by status stage within date window; scoped by owner/team.','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f8b-708b-86a4-c1d110093cf6','source-conversion','Lead Source Conversion','crm','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Groups leads by lead_source and computes conversion % to converted status.','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f8e-72ed-a748-832673e940b3','quotation-pipeline','Quotation Pipeline','sales','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Latest quotation revisions grouped by status; quotation totals are never revenue.','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f92-7581-9ba9-7b237f5674ad','bookings-summary','Bookings by Status & Destination','operations','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Confirmed/active bookings excluding cancelled from confirmed counts.','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f96-7208-9157-7b3d6db8ec8a','agent-performance','B2B Agent Performance','b2b','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','B2B bookings, invoiced value, receipts, and outstanding credit exposure per agent.','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f9a-7024-a1cd-5cd007080e0d','customer-history','Customer Booking History','crm','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Customer bookings and settled receipts summary.','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f9d-77ce-b774-c657ee6fc3c6','employee-performance','Employee Performance','crm','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Leads owned and converted bookings per employee.','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9fa0-7b74-af21-48e44aba29d6','collections','Collections Report','finance','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Posted receipts grouped by mode and date.','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9fa4-7d7c-a330-69684532e299','receivables','Receivables Summary','finance','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Open posted sales invoices net of allocations and credit notes.','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9fa7-7e9b-8c03-2db1fbc89778','payables','Payables Summary','finance','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Open posted purchase invoices net of vendor payments and debit notes.','2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9fab-7391-a2e4-f63e35ae9bf9','booking-profitability','Booking Profitability','finance','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Net selling value minus direct booking costs (overheads not auto-allocated); requires cost-visibility permission.','2026-12-16 12:02:26','2026-12-16 12:02:26');
/*!40000 ALTER TABLE `report_definitions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reservations`
--

DROP TABLE IF EXISTS `reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `reservations` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `booking_service_id` char(36) DEFAULT NULL,
  `supplier_id` char(36) DEFAULT NULL,
  `hotel_id` char(36) DEFAULT NULL,
  `room_type` varchar(100) DEFAULT NULL,
  `check_in` date NOT NULL,
  `check_out` date NOT NULL,
  `rooms` smallint(5) unsigned NOT NULL DEFAULT 1,
  `meal_plan` varchar(40) DEFAULT NULL,
  `guest_names` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`guest_names`)),
  `rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `confirmation_no` varchar(80) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'draft',
  `confirmed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `reservations_company_id_foreign` (`company_id`),
  KEY `reservations_booking_service_id_foreign` (`booking_service_id`),
  KEY `reservations_supplier_id_foreign` (`supplier_id`),
  KEY `reservations_hotel_id_foreign` (`hotel_id`),
  KEY `reservations_booking_id_status_index` (`booking_id`,`status`),
  CONSTRAINT `reservations_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reservations_booking_service_id_foreign` FOREIGN KEY (`booking_service_id`) REFERENCES `booking_services` (`id`) ON DELETE SET NULL,
  CONSTRAINT `reservations_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `reservations_hotel_id_foreign` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`) ON DELETE SET NULL,
  CONSTRAINT `reservations_supplier_id_foreign` FOREIGN KEY (`supplier_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reservations`
--

LOCK TABLES `reservations` WRITE;
/*!40000 ALTER TABLE `reservations` DISABLE KEYS */;
INSERT INTO `reservations` VALUES ('01a27fe9-abb1-7bdb-9bfc-1fce97a6f2ce','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'01a27fe9-a9a6-7400-9278-e61e5d545b87','01a27fe9-a9ad-70b0-b550-9aa8e0711c1d','Deluxe Double','2026-12-26','2026-12-27',1,'MAP',NULL,3200.00,'PR-CNF-9901','confirmed','2026-12-15 12:02:30','2026-12-16 12:02:30','2026-12-16 12:02:30'),('01a27fe9-abb4-7133-9343-6a706baf541c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'01a27fe9-a9a6-7400-9278-e61e5d545b87','01a27fe9-a9af-756c-a18f-b8a05d634c3d','Deluxe Double','2026-12-27','2026-12-30',1,'MAP',NULL,8400.00,'QA-CONF-101','confirmed','2026-12-16 13:03:20','2026-12-16 12:02:30','2026-12-16 13:03:20'),('01a28021-50b7-7672-81f6-d384809b8223','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a628-78e5-a578-7f95a8d9800e',NULL,NULL,NULL,NULL,'2026-12-28','2027-01-02',1,NULL,NULL,0.00,'QA-B2B-202','confirmed','2026-12-16 13:04:09','2026-12-16 13:03:16','2026-12-16 13:04:09'),('01a28026-afd9-7cb8-81ee-0a19e5f8bd35','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'01a27fe9-a9a6-7400-9278-e61e5d545b87','01a27fe9-a9b4-7f4f-bc7c-fa8a7a3d97c6','Super Deluxe','2026-12-28','2026-12-30',2,NULL,NULL,0.00,NULL,'rejected',NULL,'2026-12-16 13:09:08','2026-12-16 13:09:10');
/*!40000 ALTER TABLE `reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `role_permissions` (
  `role_id` char(36) NOT NULL,
  `permission_id` char(36) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`role_id`,`permission_id`),
  KEY `role_permissions_permission_id_foreign` (`permission_id`),
  CONSTRAINT `role_permissions_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `role_permissions_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permissions`
--

LOCK TABLES `role_permissions` WRITE;
/*!40000 ALTER TABLE `role_permissions` DISABLE KEYS */;
INSERT INTO `role_permissions` VALUES ('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9084-796c-8417-38a77e265556','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9088-7726-8db4-d95e5c41ea00','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-908c-7a14-a2c8-608350c5bee7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9091-7d64-b239-ae39491a3f33','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9096-7b47-894a-c296c41393cf','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-909b-76f1-b3e9-dc39f92b9d88','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-909f-7f74-9487-6be1836906e9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90a4-7c49-91ec-9feec32d975e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90a9-72f9-add2-96e436e583f3','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90ae-7712-80df-9971780aaec9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90b3-7b12-a6e5-af44a9741c95','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90b9-724d-a1b0-ef5d632ca35b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90bd-7a10-8f0d-ea939528251e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90c3-7560-9722-22e25910ace8','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90c8-7147-bc15-304eaea7dcf9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90cc-7251-bfd8-d0acd9b5deac','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90d1-7231-ab3f-00e4303cb4ef','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90d6-762d-b429-8155ab8108fc','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90db-75be-aa1e-449f53076605','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90e0-7ed9-8701-bd648129e508','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90e6-7041-bb4f-c51cf6afce75','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90ea-7da5-8275-cc7e6bee062c','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90ef-75a1-be66-02ef5f7dfc2f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90f3-75a1-ab2e-bf5bc98628fe','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90f7-7f74-95e5-4c9cdbd79bda','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-90fc-7fe3-a79c-0cc07c743da4','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9100-7e31-b11b-c27088620276','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9105-7702-9e65-a531b447a6bd','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-910b-7c00-af0e-ad71daf5bbeb','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9111-7d60-b2b1-d553e0762da8','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9116-7def-a810-2e270074a54d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-911d-76f1-bf5a-d91f8c7aeb4c','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9124-7e62-a28c-a07790f92078','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-912a-7d22-9dec-3d20eb8a846d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9130-746e-be0f-1765387af2f9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9135-7989-93ce-00e46db64b40','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-913c-70a7-86b7-c9e55a0669a7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9142-7e3d-94de-be7fe9ac9a49','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9148-7c1c-b3a5-33d43dbcbc31','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-914e-7c2d-94c2-516a6790b291','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9155-730e-99cc-0b8c29bd329a','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-915c-7da1-9f51-c7366c5f9b6b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9166-72a3-9687-0ed80f018d70','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9171-7e7a-a3ae-c3d4fe24fee6','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-917c-7716-a26a-a237714e168d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9187-70fd-816e-a7731e0c461f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9193-7389-9aab-ffb8c029ea98','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-919c-714b-92ec-366f9561939e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-91aa-7ac8-830e-29ff3217d1f7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-91b9-7178-bdf7-448649f0ee37','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-91c7-7cc8-98ca-0858d128404e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-91d4-7839-9a64-a8cb78d9593b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-91df-7958-92e3-af771ba6648e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-91ea-75f7-952b-b9e932e8c6df','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-91f5-7887-b188-5d037df3171b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9200-7b9d-8621-c149d69a221a','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-920a-7deb-a5ab-87e994d706fd','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9215-764d-85c2-9fcaa9de92dd','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9221-7e49-bc3f-30b3a8ab9c34','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-922e-7968-b6d3-713badc54812','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-923b-7be3-ab74-f2f9ef6726fc','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9247-7737-9d04-ff95b20df2ab','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9252-7d70-a2a0-ced9897cf870','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-925e-7d58-935b-5a580dcbeca4','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9269-79c6-9354-d46571a7ca2d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9273-735c-b85b-114a1e9c59d9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-927b-76cc-9e50-104ce6aaf6e5','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9282-7cb0-87e0-22179738ff87','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-928a-7edd-9b36-8f978574b960','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9291-7b58-87cd-7b1441307929','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9297-77ae-ab45-4cc7faf93747','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-929d-7b1e-9f4a-d3af83c49c29','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92a3-7edd-89ab-cf81e0041601','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92aa-78c8-9ec0-897d049507b4','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92b1-79ae-a9db-14c780a9bdd5','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92b8-75be-8e8f-9a7ae7bdd20d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92bf-7112-981b-e8c20289dea7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92c5-72f5-b7e9-d0f7283b67a7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92cb-7276-94b7-35ad1367c2a8','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92d0-7c31-905b-e72c29758ac9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92d6-721c-9cd8-87fa978f2196','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92db-790a-a2ad-548ba4191d9f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92e0-7f43-951f-81214b87dad7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92e6-7a7a-9862-7caf9d0a354e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92eb-7ff7-b969-19fb6dce13b9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92f1-7ad9-8181-d40f7b8a594f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92f7-7866-b37e-458c64e85f19','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-92fd-7483-a830-b52885303ea7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9302-7cb0-9ecc-dd0033797e7f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9308-7312-83ef-68cf913f0e69','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-930e-751a-a86a-f1a04562cd0d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9316-7b74-bcdb-62792d72e578','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9322-7a10-a5d3-da546afbe9b0','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-932c-7c41-81d9-a5d74e0dd4c9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9335-71b2-9ee9-ff44abf0b3f8','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-933b-7897-a69d-3aed0757d6a3','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9342-7dce-b09e-f0d09e7dcaff','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-934c-716c-b2d5-c1e26031b0cf','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9354-713f-b79a-d4f045c6681e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-935a-73a9-a14d-b17a309189f1','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9360-73a5-8c90-ee821d2956d1','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9366-7849-9678-919f9b858cd8','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-936c-7e9b-b14d-ac8b7ebc1d92','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9374-78e1-9341-d869294229cc','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-937d-78d4-afc1-fbf0a383899f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9384-7fdf-8888-1e3ab02ee794','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-938b-77a1-aca0-35426b489d2d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9391-7fba-9236-4b2cb392b40d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9398-7ac8-a525-3d263cf85e2d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-939f-7ce5-89cd-1f29227c090d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93a6-7db6-91b1-a98fba1eda69','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93ad-7333-a297-24a5ae85b280','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93b5-70cc-b7d1-098078fcf3f5','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93bb-7c6e-a32d-12c906611206','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93c2-712b-b673-5a843e9413bb','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93c7-7a0c-9439-61a905482b82','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93cd-7ec4-96ed-25a355691477','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93d3-7e1c-9494-dcf53fe8f1df','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93d9-78d4-a0a4-80b30cd99ddf','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93e0-7008-b4b0-41b6d423b888','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93e7-7c6e-90f4-cdbdaf3a27e2','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93ee-77c2-9f11-bde86ee51b2d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93f5-7c39-81c0-5aee907d105f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-93fc-7dba-b7ca-62f2939fd6f8','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9402-7d81-9629-8472df0edfce','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9409-7537-b786-a32f4be69b2f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-940e-7f7c-9de1-c07f5d637d9b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9416-715c-b9fb-be0f66c31f62','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-941c-7ab0-8587-61d8d2569b8b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9423-7218-ab59-f2e620aa3cd3','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-942a-78ac-bec0-1bbacccec5c3','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9431-74c8-98a9-4ea1d0d99452','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9437-7a76-aa32-39bf3c000078','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-943d-7fd7-8d47-4e21a3ba981d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9444-7a8b-ae7c-2b2579729ace','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-944b-7010-8e8f-1fddc43c7db1','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9451-7b68-827c-218c3eafcd95','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9458-7bae-acc5-e0c5dbf0f949','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9462-7147-bdc0-375fc9a07cc5','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-946a-7a9f-a1a2-582e5b548fe7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9473-7d37-bc8d-f4162b3a9a7e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-947c-7126-9b88-9a31a0573654','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9484-7208-ab95-4ccd52d338d7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-948c-7687-bc99-035fd6b5958e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9493-7de7-8315-6062bd5d6e64','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-949e-7b3b-8868-69c65f77f3ec','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94a4-733b-8ff6-6be540461862','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94a9-7f8d-a5df-afe2f7db8b7f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94af-7249-9eed-c36886e027dd','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94b5-73be-88bf-4c708cb9a88a','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94bb-77c2-be0e-82eb8571ddff','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94c0-7d89-a3c0-d59b621274ae','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94c6-7fe3-9091-327231ef0c69','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94cc-74ac-aeda-6040d4dbe0cb','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94d1-7374-9bc4-584c0629f643','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94d8-72bc-bc6a-6f8cf0234054','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94df-791a-84b6-3779ae346baa','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94e6-77b2-871e-afa3f0710b3a','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94ed-7600-bfe8-30ad4f84864e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94f5-7a76-aec6-abd8ea71598e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-94fd-78c0-94da-6adba6070da8','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9505-7ae9-a55d-dc24aba18a44','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-950c-7d4f-ac67-d412752578a9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9513-7b47-8d08-8c1f996cdcfc','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-951a-79eb-aca6-9d5fed38cdac','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9522-7743-9eb1-e7fa9159a119','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-952a-71d2-97c1-f9ccbce0c7d2','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9531-7693-9388-81799a8e915b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9538-7ecc-ad62-6d75c8ea95aa','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-953f-719d-b7bd-3e5e3a4a06c8','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9545-7d26-9e41-aefd9a210bc4','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-954b-7ffb-aba5-1c83728cdc7b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9552-7d60-8743-54a857f23d79','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9559-769f-bbaa-eaffff4e4814','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9560-75ae-b86f-011cd2d43141','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9566-7547-bb9a-216dcc1cdf92','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-956c-75c6-84ff-77face485248','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9574-7174-af3f-d96ba4f5c06c','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-957b-7564-8ac0-69866da5439c','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9582-775c-b8bd-c0ee31e1d465','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-958a-7791-a000-6ec27303aad9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9591-7cb8-a0b1-53239eb10352','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9598-7c3d-b1cb-32ef23b7c068','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95a0-7649-ab17-746e9121ab74','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95a7-77ef-a445-b77910ed6be4','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95ad-797c-a6fd-b07321dcd802','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95b2-7cc0-9987-d3926f0b510d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95b7-77e7-a0ca-04451a22c508','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95bd-7093-9cf3-3b866f37d994','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95c2-7bb2-bc9b-f9d4b9bee614','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95c8-73d2-a8cf-dbcd66628bc0','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95ce-70a7-a555-a6e40b66b467','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95d3-74b0-bff1-16218e88faba','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95d9-7f0a-aa36-6bbbfb235a36','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95df-7a97-a1e6-30122d41e9ab','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95e5-77d7-82b7-c93e964777f7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95eb-73ef-be21-0bba2e6a271b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95f1-7191-af0d-f3542c3cbace','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95f6-7ae1-b214-862f918434ff','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-95fb-7ef9-ba36-1dfb3b9308c5','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9600-7804-aefa-37148f181393','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9605-7a76-a680-cbb140a7d1fb','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-960b-771a-9869-742996414c39','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9610-72ed-9a8d-8dc0ee21a40b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9615-7445-ade8-47d51322601c','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-961a-73d2-b75c-ad8d732bbeed','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-961e-7ae1-a495-4434c77baf16','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9623-7e35-859e-d8dd963e9e4f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9628-7ac8-9b4c-24593350230a','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-962d-7191-9057-17461bf40c39','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9632-74ed-b9b6-69bafb96ce2b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9637-77e7-a902-709fa6de818b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-963c-7999-b4e6-ed176f7a91ce','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9642-7456-8687-fa6da681ce1d','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9647-778d-93ea-0094937c1157','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-964c-7ec8-a449-d668edf82260','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9652-7112-ab92-a701eff924e3','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9657-7414-9bd2-6e16dce6c1f9','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-965d-7887-b83c-5115cd73270b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9663-71f7-8358-4768a74ccda1','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9668-70b0-b81e-7b864a8ae7c7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-966d-7368-8cd1-d06596d4aa50','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9672-79d7-ae9f-e9d4d002abfe','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9677-79ca-96e0-c913268ec2a8','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-967c-773b-9ab0-0035bc4719e5','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9681-7f70-94a5-7630f3d0c234','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9686-7785-974a-dd876cab36c1','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-968c-7241-a1eb-718d6a58ad14','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9691-7974-8bbe-37a6b9dbb577','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9697-7004-8da8-fc033a8dc84b','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-969c-753f-b4e8-f0cf61feb070','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96a1-7c5a-b200-7f9c6dfc7777','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96a7-7235-a5f5-45d440177372','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96ac-7b89-b58f-79da0457adb4','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96b2-73ce-a2ae-9f00419ae7d3','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96b8-7581-ace0-c0f30d105f79','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96be-73eb-8ba1-232cdf337d6e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96c4-706e-a883-8123500737cf','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96c8-7cb0-b736-0db853b2cd1f','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96cd-7d02-839a-ad3245c49e8e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96d3-7164-a71d-9dff276596ce','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96d8-7400-adc7-541eb44446c7','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96de-7662-815e-9d36815afbe3','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96e4-71c2-8eeb-c827d8ae3bde','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96e8-7b81-817c-51bc15bf8854','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96ee-7c10-81dd-07bee936d524','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96f3-73b6-9cec-a117786a0778','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96f8-70c0-9047-0b903e52beb8','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-96fc-75d7-838b-d4125ae3492e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9701-724d-a2a7-e74d901521fe','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9084-796c-8417-38a77e265556','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-90a4-7c49-91ec-9feec32d975e','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-90b3-7b12-a6e5-af44a9741c95','2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-90e6-7041-bb4f-c51cf6afce75','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9116-7def-a810-2e270074a54d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9155-730e-99cc-0b8c29bd329a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9166-72a3-9687-0ed80f018d70','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-91c7-7cc8-98ca-0858d128404e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-923b-7be3-ab74-f2f9ef6726fc','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9252-7d70-a2a0-ced9897cf870','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9269-79c6-9354-d46571a7ca2d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9297-77ae-ab45-4cc7faf93747','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-92c5-72f5-b7e9-d0f7283b67a7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-92d6-721c-9cd8-87fa978f2196','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-930e-751a-a86a-f1a04562cd0d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9316-7b74-bcdb-62792d72e578','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-934c-716c-b2d5-c1e26031b0cf','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9360-73a5-8c90-ee821d2956d1','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9374-78e1-9341-d869294229cc','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-937d-78d4-afc1-fbf0a383899f','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9391-7fba-9236-4b2cb392b40d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-93a6-7db6-91b1-a98fba1eda69','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-93c2-712b-b673-5a843e9413bb','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-93d3-7e1c-9494-dcf53fe8f1df','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-93e7-7c6e-90f4-cdbdaf3a27e2','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9402-7d81-9629-8472df0edfce','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-940e-7f7c-9de1-c07f5d637d9b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9416-715c-b9fb-be0f66c31f62','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-942a-78ac-bec0-1bbacccec5c3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9444-7a8b-ae7c-2b2579729ace','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9458-7bae-acc5-e0c5dbf0f949','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9473-7d37-bc8d-f4162b3a9a7e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9493-7de7-8315-6062bd5d6e64','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-94a9-7f8d-a5df-afe2f7db8b7f','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-94bb-77c2-be0e-82eb8571ddff','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-94d1-7374-9bc4-584c0629f643','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-94e6-77b2-871e-afa3f0710b3a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-94fd-78c0-94da-6adba6070da8','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9531-7693-9388-81799a8e915b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9545-7d26-9e41-aefd9a210bc4','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9574-7174-af3f-d96ba4f5c06c','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9600-7804-aefa-37148f181393','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9615-7445-ade8-47d51322601c','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9623-7e35-859e-d8dd963e9e4f','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9632-74ed-b9b6-69bafb96ce2b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9657-7414-9bd2-6e16dce6c1f9','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9668-70b0-b81e-7b864a8ae7c7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9697-7004-8da8-fc033a8dc84b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-96d3-7164-a71d-9dff276596ce','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-96d8-7400-adc7-541eb44446c7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-96de-7662-815e-9d36815afbe3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-96e8-7b81-817c-51bc15bf8854','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-96f8-70c0-9047-0b903e52beb8','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9701-724d-a2a7-e74d901521fe','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9084-796c-8417-38a77e265556','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-90b1-7dd7-8df7-58862f83abf6','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-930e-751a-a86a-f1a04562cd0d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9316-7b74-bcdb-62792d72e578','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9360-73a5-8c90-ee821d2956d1','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9366-7849-9678-919f9b858cd8','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-936c-7e9b-b14d-ac8b7ebc1d92','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9374-78e1-9341-d869294229cc','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9391-7fba-9236-4b2cb392b40d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-93a6-7db6-91b1-a98fba1eda69','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-93ad-7333-a297-24a5ae85b280','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-93b5-70cc-b7d1-098078fcf3f5','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-93c2-712b-b673-5a843e9413bb','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-93d3-7e1c-9494-dcf53fe8f1df','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-93e7-7c6e-90f4-cdbdaf3a27e2','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-93ee-77c2-9f11-bde86ee51b2d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-93f5-7c39-81c0-5aee907d105f','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9416-715c-b9fb-be0f66c31f62','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9545-7d26-9e41-aefd9a210bc4','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9574-7174-af3f-d96ba4f5c06c','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9600-7804-aefa-37148f181393','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9632-74ed-b9b6-69bafb96ce2b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9637-77e7-a902-709fa6de818b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-963c-7999-b4e6-ed176f7a91ce','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9657-7414-9bd2-6e16dce6c1f9','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9668-70b0-b81e-7b864a8ae7c7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-966d-7368-8cd1-d06596d4aa50','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9672-79d7-ae9f-e9d4d002abfe','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-96d3-7164-a71d-9dff276596ce','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-96d8-7400-adc7-541eb44446c7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-96de-7662-815e-9d36815afbe3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-96f8-70c0-9047-0b903e52beb8','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9701-724d-a2a7-e74d901521fe','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9083-7072-b28f-f4dd44027127','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-930c-712b-a680-cdca5c077956','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9313-7b85-bab7-1ea2e1347571','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-935e-7781-a0c0-23d4add730d7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9364-7a76-9f4d-65df6c8d070e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-936a-7c76-b6d2-a01aac0bf34e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9372-71f3-a035-18fb7ec67b9e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-938f-7e20-b806-09b85bb948c9','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-93a4-7dbe-9220-c9de9483744e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-93aa-7eb0-ad06-bc012df58a34','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-93b2-79ca-8dff-7964efdfc55e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-93c0-72e1-84b7-5465df790457','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-93d1-7e08-892e-66053a7654d6','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-93e4-76e9-91e9-a504e7d5e05d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-93eb-7ff3-a3b0-564efbcab144','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-93f2-7ad4-a2f8-55618bfbd004','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9543-784d-98a2-03f75940beb2','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9571-7656-beb2-d806f45b5fcd','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9630-7b4b-bbed-9403d508d920','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9635-7c93-898b-1807fa948a66','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-963a-7d1e-8cc3-1c58456a9280','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9666-76c8-9109-c8f10e478147','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-966b-7778-a299-81afb52e65ab','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9670-7d58-8853-e198ffb439c5','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-96d3-7164-a71d-9dff276596ce','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-96d8-7400-adc7-541eb44446c7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-96de-7662-815e-9d36815afbe3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9701-724d-a2a7-e74d901521fe','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-9080-7c00-b107-e556016340f5','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-930a-7235-a4c2-fdc53f76f32c','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-9311-7512-b81e-5cbeca908082','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-935c-7978-bc7b-0e0e7f6a9ada','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-9362-7b53-818a-58302f463c16','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-9368-7591-be70-c95981660d04','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-93a2-76f1-9466-0adafda5bc30','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-93a8-7f68-b72c-7f998d832da2','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-93af-7c7a-a454-f6ccd0027995','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-93e2-7441-afe3-c2fd56888b86','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-93e9-7eed-8f84-5ca775530eb0','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-962e-7d0e-bdef-b2bcfc94872a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-9634-705a-97ea-d5d5a853cab3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-9639-7306-b644-afbd8df24a94','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-9664-7ad0-952f-57dc3ce5fbba','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-9669-7bf3-bf46-346a0a1f7cf8','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-966f-7066-98df-c7ed4ec17d3a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-96d3-7164-a71d-9dff276596ce','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9083-7072-b28f-f4dd44027127','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-930c-712b-a680-cdca5c077956','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9313-7b85-bab7-1ea2e1347571','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-935e-7781-a0c0-23d4add730d7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9364-7a76-9f4d-65df6c8d070e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-936a-7c76-b6d2-a01aac0bf34e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9372-71f3-a035-18fb7ec67b9e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-93a4-7dbe-9220-c9de9483744e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-93aa-7eb0-ad06-bc012df58a34','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-93b2-79ca-8dff-7964efdfc55e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-93c0-72e1-84b7-5465df790457','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-93e4-76e9-91e9-a504e7d5e05d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-93eb-7ff3-a3b0-564efbcab144','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-93f2-7ad4-a2f8-55618bfbd004','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9543-784d-98a2-03f75940beb2','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9571-7656-beb2-d806f45b5fcd','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-958a-7791-a000-6ec27303aad9','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-95a7-77ef-a445-b77910ed6be4','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-95bd-7093-9cf3-3b866f37d994','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9600-7804-aefa-37148f181393','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9605-7a76-a680-cbb140a7d1fb','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-960b-771a-9869-742996414c39','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9615-7445-ade8-47d51322601c','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9623-7e35-859e-d8dd963e9e4f','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9628-7ac8-9b4c-24593350230a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9632-74ed-b9b6-69bafb96ce2b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9668-70b0-b81e-7b864a8ae7c7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-9083-7072-b28f-f4dd44027127','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-930c-712b-a680-cdca5c077956','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-9313-7b85-bab7-1ea2e1347571','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-93e7-7c6e-90f4-cdbdaf3a27e2','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-93f5-7c39-81c0-5aee907d105f','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-94bb-77c2-be0e-82eb8571ddff','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-94c0-7d89-a3c0-d59b621274ae','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-94c6-7fe3-9091-327231ef0c69','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-94fd-78c0-94da-6adba6070da8','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-9505-7ae9-a55d-dc24aba18a44','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-950c-7d4f-ac67-d412752578a9','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-9632-74ed-b9b6-69bafb96ce2b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-963c-7999-b4e6-ed176f7a91ce','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-9668-70b0-b81e-7b864a8ae7c7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-966d-7368-8cd1-d06596d4aa50','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-9672-79d7-ae9f-e9d4d002abfe','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-9697-7004-8da8-fc033a8dc84b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-969c-753f-b4e8-f0cf61feb070','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-96a1-7c5a-b200-7f9c6dfc7777','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-96a7-7235-a5f5-45d440177372','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-96cd-7d02-839a-ad3245c49e8e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-96d3-7164-a71d-9dff276596ce','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-96de-7662-815e-9d36815afbe3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-9701-724d-a2a7-e74d901521fe','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9084-796c-8417-38a77e265556','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-930e-751a-a86a-f1a04562cd0d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9316-7b74-bcdb-62792d72e578','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-93e7-7c6e-90f4-cdbdaf3a27e2','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-93f5-7c39-81c0-5aee907d105f','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9402-7d81-9629-8472df0edfce','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-940e-7f7c-9de1-c07f5d637d9b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9416-715c-b9fb-be0f66c31f62','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-94bb-77c2-be0e-82eb8571ddff','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-94c0-7d89-a3c0-d59b621274ae','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-94c6-7fe3-9091-327231ef0c69','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-94d1-7374-9bc4-584c0629f643','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-94df-791a-84b6-3779ae346baa','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-94e6-77b2-871e-afa3f0710b3a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-94fd-78c0-94da-6adba6070da8','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9505-7ae9-a55d-dc24aba18a44','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-950c-7d4f-ac67-d412752578a9','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-951a-79eb-aca6-9d5fed38cdac','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9531-7693-9388-81799a8e915b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9543-784d-98a2-03f75940beb2','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9571-7656-beb2-d806f45b5fcd','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9600-7804-aefa-37148f181393','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9632-74ed-b9b6-69bafb96ce2b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9668-70b0-b81e-7b864a8ae7c7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9697-7004-8da8-fc033a8dc84b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-969c-753f-b4e8-f0cf61feb070','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-96a1-7c5a-b200-7f9c6dfc7777','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-96a7-7235-a5f5-45d440177372','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-96cd-7d02-839a-ad3245c49e8e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-96d3-7164-a71d-9dff276596ce','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-96d8-7400-adc7-541eb44446c7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-96de-7662-815e-9d36815afbe3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9701-724d-a2a7-e74d901521fe','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9084-796c-8417-38a77e265556','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-923b-7be3-ab74-f2f9ef6726fc','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-930e-751a-a86a-f1a04562cd0d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9316-7b74-bcdb-62792d72e578','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-934c-716c-b2d5-c1e26031b0cf','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-942a-78ac-bec0-1bbacccec5c3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9431-74c8-98a9-4ea1d0d99452','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9437-7a76-aa32-39bf3c000078','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9444-7a8b-ae7c-2b2579729ace','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-944b-7010-8e8f-1fddc43c7db1','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9451-7b68-827c-218c3eafcd95','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9458-7bae-acc5-e0c5dbf0f949','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9473-7d37-bc8d-f4162b3a9a7e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-947c-7126-9b88-9a31a0573654','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9484-7208-ab95-4ccd52d338d7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9493-7de7-8315-6062bd5d6e64','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-949e-7b3b-8868-69c65f77f3ec','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-94a4-733b-8ff6-6be540461862','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-94a9-7f8d-a5df-afe2f7db8b7f','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-94bb-77c2-be0e-82eb8571ddff','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-94c0-7d89-a3c0-d59b621274ae','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-94c6-7fe3-9091-327231ef0c69','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-94d1-7374-9bc4-584c0629f643','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-94d8-72bc-bc6a-6f8cf0234054','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-94df-791a-84b6-3779ae346baa','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-94e6-77b2-871e-afa3f0710b3a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-94fd-78c0-94da-6adba6070da8','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-951a-79eb-aca6-9d5fed38cdac','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9531-7693-9388-81799a8e915b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-953f-719d-b7bd-3e5e3a4a06c8','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9545-7d26-9e41-aefd9a210bc4','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9574-7174-af3f-d96ba4f5c06c','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9600-7804-aefa-37148f181393','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9615-7445-ade8-47d51322601c','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9623-7e35-859e-d8dd963e9e4f','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9632-74ed-b9b6-69bafb96ce2b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9657-7414-9bd2-6e16dce6c1f9','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-9084-796c-8417-38a77e265556','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-930e-751a-a86a-f1a04562cd0d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-9316-7b74-bcdb-62792d72e578','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-942a-78ac-bec0-1bbacccec5c3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-9431-74c8-98a9-4ea1d0d99452','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-9437-7a76-aa32-39bf3c000078','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-944b-7010-8e8f-1fddc43c7db1','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-9458-7bae-acc5-e0c5dbf0f949','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-9473-7d37-bc8d-f4162b3a9a7e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-947c-7126-9b88-9a31a0573654','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-9484-7208-ab95-4ccd52d338d7','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-949e-7b3b-8868-69c65f77f3ec','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-94a9-7f8d-a5df-afe2f7db8b7f','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-94bb-77c2-be0e-82eb8571ddff','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-94c0-7d89-a3c0-d59b621274ae','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-94c6-7fe3-9091-327231ef0c69','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-94d8-72bc-bc6a-6f8cf0234054','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-94e6-77b2-871e-afa3f0710b3a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-9545-7d26-9e41-aefd9a210bc4','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-9574-7174-af3f-d96ba4f5c06c','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9084-796c-8417-38a77e265556','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9088-7726-8db4-d95e5c41ea00','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-908c-7a14-a2c8-608350c5bee7','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9091-7d64-b239-ae39491a3f33','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9096-7b47-894a-c296c41393cf','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-909b-76f1-b3e9-dc39f92b9d88','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-909f-7f74-9487-6be1836906e9','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90a4-7c49-91ec-9feec32d975e','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90a9-72f9-add2-96e436e583f3','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90ae-7712-80df-9971780aaec9','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90b0-74b0-b534-b64385369d8a','2026-12-16 17:39:15','2026-12-16 17:39:15'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90b3-7b12-a6e5-af44a9741c95','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90b9-724d-a1b0-ef5d632ca35b','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90bd-7a10-8f0d-ea939528251e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90c3-7560-9722-22e25910ace8','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90c8-7147-bc15-304eaea7dcf9','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90cc-7251-bfd8-d0acd9b5deac','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90d1-7231-ab3f-00e4303cb4ef','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90d6-762d-b429-8155ab8108fc','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90db-75be-aa1e-449f53076605','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90e0-7ed9-8701-bd648129e508','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90e6-7041-bb4f-c51cf6afce75','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90ea-7da5-8275-cc7e6bee062c','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90ef-75a1-be66-02ef5f7dfc2f','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90f3-75a1-ab2e-bf5bc98628fe','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90f7-7f74-95e5-4c9cdbd79bda','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-90fc-7fe3-a79c-0cc07c743da4','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9100-7e31-b11b-c27088620276','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9105-7702-9e65-a531b447a6bd','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-910b-7c00-af0e-ad71daf5bbeb','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9111-7d60-b2b1-d553e0762da8','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9116-7def-a810-2e270074a54d','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-911d-76f1-bf5a-d91f8c7aeb4c','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9124-7e62-a28c-a07790f92078','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-912a-7d22-9dec-3d20eb8a846d','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9130-746e-be0f-1765387af2f9','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9135-7989-93ce-00e46db64b40','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-913c-70a7-86b7-c9e55a0669a7','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9142-7e3d-94de-be7fe9ac9a49','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9148-7c1c-b3a5-33d43dbcbc31','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-914e-7c2d-94c2-516a6790b291','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9155-730e-99cc-0b8c29bd329a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-915c-7da1-9f51-c7366c5f9b6b','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9166-72a3-9687-0ed80f018d70','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9171-7e7a-a3ae-c3d4fe24fee6','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-917c-7716-a26a-a237714e168d','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9187-70fd-816e-a7731e0c461f','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9193-7389-9aab-ffb8c029ea98','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-919c-714b-92ec-366f9561939e','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-91aa-7ac8-830e-29ff3217d1f7','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-91b9-7178-bdf7-448649f0ee37','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-91c7-7cc8-98ca-0858d128404e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-91d4-7839-9a64-a8cb78d9593b','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-91df-7958-92e3-af771ba6648e','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-91ea-75f7-952b-b9e932e8c6df','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-91f5-7887-b188-5d037df3171b','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9200-7b9d-8621-c149d69a221a','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-920a-7deb-a5ab-87e994d706fd','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9215-764d-85c2-9fcaa9de92dd','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9221-7e49-bc3f-30b3a8ab9c34','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-922e-7968-b6d3-713badc54812','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-923b-7be3-ab74-f2f9ef6726fc','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9247-7737-9d04-ff95b20df2ab','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9252-7d70-a2a0-ced9897cf870','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-925e-7d58-935b-5a580dcbeca4','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9269-79c6-9354-d46571a7ca2d','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9273-735c-b85b-114a1e9c59d9','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-927b-76cc-9e50-104ce6aaf6e5','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9282-7cb0-87e0-22179738ff87','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-928a-7edd-9b36-8f978574b960','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9291-7b58-87cd-7b1441307929','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9297-77ae-ab45-4cc7faf93747','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-929d-7b1e-9f4a-d3af83c49c29','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92a3-7edd-89ab-cf81e0041601','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92aa-78c8-9ec0-897d049507b4','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92b1-79ae-a9db-14c780a9bdd5','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92b8-75be-8e8f-9a7ae7bdd20d','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92bf-7112-981b-e8c20289dea7','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92c5-72f5-b7e9-d0f7283b67a7','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92cb-7276-94b7-35ad1367c2a8','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92d0-7c31-905b-e72c29758ac9','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92d6-721c-9cd8-87fa978f2196','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92db-790a-a2ad-548ba4191d9f','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92e0-7f43-951f-81214b87dad7','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92e6-7a7a-9862-7caf9d0a354e','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92eb-7ff7-b969-19fb6dce13b9','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92f1-7ad9-8181-d40f7b8a594f','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92f7-7866-b37e-458c64e85f19','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-92fd-7483-a830-b52885303ea7','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9302-7cb0-9ecc-dd0033797e7f','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9308-7312-83ef-68cf913f0e69','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-930e-751a-a86a-f1a04562cd0d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9316-7b74-bcdb-62792d72e578','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9322-7a10-a5d3-da546afbe9b0','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-932c-7c41-81d9-a5d74e0dd4c9','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9335-71b2-9ee9-ff44abf0b3f8','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-933b-7897-a69d-3aed0757d6a3','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9342-7dce-b09e-f0d09e7dcaff','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-934c-716c-b2d5-c1e26031b0cf','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9354-713f-b79a-d4f045c6681e','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-935a-73a9-a14d-b17a309189f1','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9360-73a5-8c90-ee821d2956d1','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9366-7849-9678-919f9b858cd8','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-936c-7e9b-b14d-ac8b7ebc1d92','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9374-78e1-9341-d869294229cc','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-937d-78d4-afc1-fbf0a383899f','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9384-7fdf-8888-1e3ab02ee794','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-938b-77a1-aca0-35426b489d2d','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9391-7fba-9236-4b2cb392b40d','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9398-7ac8-a525-3d263cf85e2d','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-939f-7ce5-89cd-1f29227c090d','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-93a6-7db6-91b1-a98fba1eda69','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-93ad-7333-a297-24a5ae85b280','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-93b5-70cc-b7d1-098078fcf3f5','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-93bb-7c6e-a32d-12c906611206','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-93c2-712b-b673-5a843e9413bb','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-93c7-7a0c-9439-61a905482b82','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-93cd-7ec4-96ed-25a355691477','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-93d3-7e1c-9494-dcf53fe8f1df','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-93d9-78d4-a0a4-80b30cd99ddf','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-93e0-7008-b4b0-41b6d423b888','2026-12-16 17:40:02','2026-12-16 17:40:02'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-930a-7235-a4c2-fdc53f76f32c','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-9311-7512-b81e-5cbeca908082','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-93a2-76f1-9466-0adafda5bc30','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-93e2-7441-afe3-c2fd56888b86','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-93e9-7eed-8f84-5ca775530eb0','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-9425-7f74-afba-4d190485b54a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-9585-727e-8b70-22eb8d87fa8d','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-958c-79ba-901e-1758ebbaaf09','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-95b4-768f-ba20-0c5f40918fe1','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-95fd-7922-b49a-bb4d2793730e','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-962e-7d0e-bdef-b2bcfc94872a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-9634-705a-97ea-d5d5a853cab3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-9664-7ad0-952f-57dc3ce5fbba','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-9669-7bf3-bf46-346a0a1f7cf8','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9719-7a0c-b83b-c8a916b678d1','01a27fe9-930a-7235-a4c2-fdc53f76f32c','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9719-7a0c-b83b-c8a916b678d1','01a27fe9-93a2-76f1-9466-0adafda5bc30','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9719-7a0c-b83b-c8a916b678d1','01a27fe9-93e2-7441-afe3-c2fd56888b86','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9719-7a0c-b83b-c8a916b678d1','01a27fe9-9425-7f74-afba-4d190485b54a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9719-7a0c-b83b-c8a916b678d1','01a27fe9-95c4-766a-ba92-d19ac4148382','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9719-7a0c-b83b-c8a916b678d1','01a27fe9-962e-7d0e-bdef-b2bcfc94872a','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9719-7a0c-b83b-c8a916b678d1','01a27fe9-9664-7ad0-952f-57dc3ce5fbba','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9719-7a0c-b83b-c8a916b678d1','01a27fe9-9669-7bf3-bf46-346a0a1f7cf8','2026-12-16 12:02:25','2026-12-16 12:02:25');
/*!40000 ALTER TABLE `role_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `roles` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `is_system` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roles_company_id_name_unique` (`company_id`,`name`),
  UNIQUE KEY `roles_company_id_slug_unique` (`company_id`,`slug`),
  CONSTRAINT `roles_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES ('01a27fe9-9704-71a5-984c-4a11a0ba3b6e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Super Admin','super_admin','Full system administration (cannot erase audit logs)',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9706-7a56-a03c-58dcd48f01c9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Managing Director','managing_director','Executive oversight, approvals, and BI reporting',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9708-7b16-af7a-699acce75bb1','01a27fe9-9079-7bc2-8dec-dc66361d4a78','CRM Manager','crm_manager','Leads, quotations, team performance, and CRM operations',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-970a-749b-863a-aefd0189b61b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Sales Manager','sales_manager','Team pipeline management and discount approvals',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-970b-7d85-ac33-b41e13f7e703','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Sales Executive','sales_executive','Own leads, quotations, and bookings',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-970d-7a56-b4f9-0cda434c28c1','01a27fe9-9079-7bc2-8dec-dc66361d4a78','B2B Manager','b2b_manager','B2B agent network and partner bookings',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-970f-76e1-93c8-2f453195ed2e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Reservation Executive','reservation_executive','Booking confirmations, suppliers, and vouchers',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9711-72a3-abde-cc15e477b8a5','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Operations Manager','operations_manager','Operations oversight, supplier coordination, and vouchers',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9712-7ef5-88ef-d41852fe804a','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Accounts Manager','accounts_manager','Invoices, payments, posting, cancellations, and limits',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9714-7bd2-83c5-c8512f2e2a20','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Accountant','accountant','Invoices, receipts, and financial posting',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9716-7620-b97f-8a593ade098e','01a27fe9-9079-7bc2-8dec-dc66361d4a78','HR/Admin','hr_admin','User onboarding, employee records, and office administration',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9718-717c-a055-ab59f98a6af6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','B2B Agent','b2b_agent','External B2B partner portal access (own scope)',1,'2026-12-16 12:02:24','2026-12-16 12:02:24'),('01a27fe9-9719-7a0c-b83b-c8a916b678d1','01a27fe9-9079-7bc2-8dec-dc66361d4a78','B2C Customer','b2c_customer','External customer portal access (own scope)',1,'2026-12-16 12:02:24','2026-12-16 12:02:24');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales_targets`
--

DROP TABLE IF EXISTS `sales_targets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sales_targets` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `employee_id` char(36) NOT NULL,
  `period` varchar(30) NOT NULL,
  `target_type` varchar(30) NOT NULL,
  `target_value` decimal(14,2) NOT NULL,
  `achieved_value` decimal(14,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `sales_targets_company_id_index` (`company_id`),
  KEY `sales_targets_employee_id_index` (`employee_id`),
  KEY `sales_targets_period_index` (`period`),
  CONSTRAINT `sales_targets_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales_targets`
--

LOCK TABLES `sales_targets` WRITE;
/*!40000 ALTER TABLE `sales_targets` DISABLE KEYS */;
INSERT INTO `sales_targets` VALUES ('01a27fe9-abf3-7cfd-ab6b-ac0afa41b5fb','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a3a1-7014-9577-2b7077bf27ed','2026-12','revenue',500000.00,215000.00,'2026-12-16 12:02:30','2026-12-16 12:02:30'),('01a28071-f6a6-77b2-b95f-d5f3f102c0ea','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a46f-7558-82a8-9b063740e15f','2026-12','revenue',100000.00,0.00,'2026-12-16 14:31:22','2026-12-16 14:31:22');
/*!40000 ALTER TABLE `sales_targets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saved_reports`
--

DROP TABLE IF EXISTS `saved_reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `saved_reports` (
  `id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `report_key` varchar(60) NOT NULL,
  `name` varchar(120) NOT NULL,
  `filters_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`filters_json`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `saved_reports_user_id_index` (`user_id`),
  KEY `saved_reports_report_key_index` (`report_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saved_reports`
--

LOCK TABLES `saved_reports` WRITE;
/*!40000 ALTER TABLE `saved_reports` DISABLE KEYS */;
/*!40000 ALTER TABLE `saved_reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` char(36) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES ('SrJdC3tISnuGGQAqV14JYv76rPqPWNpyEoxrHSjO',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.151.1 Chrome/150.0.7871.250 Electron/43.8.13 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoibDhMckRGdmxPSEF6YVVCRHFVRDA3ZnY5OXVvVWlCTVVnSjZoZkxYVSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==',1797728063),('YPWvgv2XJwqMw9oU69k1UGMoFjdTAkYquIReDQe6',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoidkxHV29wM0xYZ0NFSjMySVBsTXVRZlZwQVF4SzBiekRzM0ZLRXF2OCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==',1797728059);
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subscription_payments`
--

DROP TABLE IF EXISTS `subscription_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `subscription_payments` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `subscription_id` char(36) DEFAULT NULL,
  `plan_id` char(36) NOT NULL,
  `billing_cycle` varchar(20) NOT NULL DEFAULT 'monthly',
  `gateway` varchar(30) NOT NULL,
  `order_id` varchar(120) DEFAULT NULL,
  `payment_id` varchar(120) DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'INR',
  `status` varchar(30) NOT NULL DEFAULT 'created',
  `raw_response` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`raw_response`)),
  `paid_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `subscription_payments_subscription_id_foreign` (`subscription_id`),
  KEY `subscription_payments_plan_id_foreign` (`plan_id`),
  KEY `subscription_payments_company_id_status_index` (`company_id`,`status`),
  KEY `subscription_payments_order_id_index` (`order_id`),
  CONSTRAINT `subscription_payments_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `subscription_payments_plan_id_foreign` FOREIGN KEY (`plan_id`) REFERENCES `subscription_plans` (`id`),
  CONSTRAINT `subscription_payments_subscription_id_foreign` FOREIGN KEY (`subscription_id`) REFERENCES `company_subscriptions` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subscription_payments`
--

LOCK TABLES `subscription_payments` WRITE;
/*!40000 ALTER TABLE `subscription_payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `subscription_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subscription_plans`
--

DROP TABLE IF EXISTS `subscription_plans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `subscription_plans` (
  `id` char(36) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price_monthly` decimal(12,2) NOT NULL DEFAULT 0.00,
  `price_yearly` decimal(12,2) NOT NULL DEFAULT 0.00,
  `trial_days` smallint(5) unsigned NOT NULL DEFAULT 7,
  `max_users` int(10) unsigned NOT NULL DEFAULT 5,
  `max_leads_per_month` int(10) unsigned NOT NULL DEFAULT 500,
  `modules` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`modules`)),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` smallint(5) unsigned NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `subscription_plans_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subscription_plans`
--

LOCK TABLES `subscription_plans` WRITE;
/*!40000 ALTER TABLE `subscription_plans` DISABLE KEYS */;
INSERT INTO `subscription_plans` VALUES ('01a2814c-15a7-7c3d-a25d-1605d32f8cb0','Basic','basic','Essential CRM for small travel agencies: Leads, Customers, Quotations & Bookings.',999.00,9990.00,7,3,300,'[\"leads\",\"customers\",\"packages\",\"quotations\",\"bookings\"]',1,1,'2026-12-16 18:29:36','2026-12-16 18:29:36',NULL),('01a2814c-15aa-752b-9357-405d66596ae9','Standard','standard','Growing agencies: includes Accounting, GST Invoicing & Online Lead Capture.',2499.00,24990.00,14,10,2000,'[\"leads\",\"customers\",\"packages\",\"quotations\",\"bookings\",\"accounting\",\"online_leads\",\"reports\"]',1,2,'2026-12-16 18:29:36','2026-12-16 18:37:15','2026-12-16 18:37:15'),('01a2814c-15ac-7dd7-abec-bad8b6f82283','Premium','premium','Full Enterprise Suite: Marketing, Website CMS, B2B/B2C Portals & Unlimited Users.',4999.00,49990.00,14,0,0,'[\"leads\",\"customers\",\"packages\",\"quotations\",\"bookings\",\"accounting\",\"online_leads\",\"marketing\",\"website\",\"b2b_portal\",\"b2c_portal\",\"reports\"]',1,3,'2026-12-16 18:29:36','2026-12-16 18:29:36',NULL);
/*!40000 ALTER TABLE `subscription_plans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `support_ticket_messages`
--

DROP TABLE IF EXISTS `support_ticket_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `support_ticket_messages` (
  `id` char(36) NOT NULL,
  `ticket_id` char(36) NOT NULL,
  `sender_type` varchar(20) NOT NULL,
  `sender_id` char(36) NOT NULL,
  `body` text NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `support_ticket_messages_ticket_id_index` (`ticket_id`),
  CONSTRAINT `support_ticket_messages_ticket_id_foreign` FOREIGN KEY (`ticket_id`) REFERENCES `support_tickets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `support_ticket_messages`
--

LOCK TABLES `support_ticket_messages` WRITE;
/*!40000 ALTER TABLE `support_ticket_messages` DISABLE KEYS */;
INSERT INTO `support_ticket_messages` VALUES ('01a27fe9-a64a-7c1c-ad69-80c47dd2021a','01a27fe9-a644-73be-a70b-75da17ccb576','agent','01a27fe9-a53b-7c35-a528-e849a82a390e','Please confirm 11:00 AM early check-in at Srinagar hotel for Mehta group.','2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a28070-ec37-7989-9f32-a0b4e50a50f1','01a27fe9-a644-73be-a70b-75da17ccb576','staff','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','hi','2026-12-16 14:30:13','2026-12-16 14:30:13');
/*!40000 ALTER TABLE `support_ticket_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `support_tickets`
--

DROP TABLE IF EXISTS `support_tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `support_tickets` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `ticket_no` varchar(40) NOT NULL,
  `requester_type` varchar(20) NOT NULL,
  `requester_id` char(36) NOT NULL,
  `subject` varchar(200) NOT NULL,
  `category` varchar(40) NOT NULL DEFAULT 'general',
  `status` varchar(20) NOT NULL DEFAULT 'open',
  `assigned_to` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `support_tickets_company_id_ticket_no_unique` (`company_id`,`ticket_no`),
  KEY `support_tickets_company_id_index` (`company_id`),
  KEY `support_tickets_requester_id_index` (`requester_id`),
  KEY `support_tickets_status_index` (`status`),
  KEY `support_tickets_assigned_to_index` (`assigned_to`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `support_tickets`
--

LOCK TABLES `support_tickets` WRITE;
/*!40000 ALTER TABLE `support_tickets` DISABLE KEYS */;
INSERT INTO `support_tickets` VALUES ('01a27fe9-a644-73be-a70b-75da17ccb576','01a27fe9-9079-7bc2-8dec-dc66361d4a78','TKT-B2BDEMO1','agent','01a27fe9-a53b-7c35-a528-e849a82a390e','Early check-in request for JT/BK/B2B/0001','booking','closed','01a27fe9-a531-761c-a1a9-89886e7790ab','2026-12-16 12:02:28','2026-12-16 14:30:27');
/*!40000 ALTER TABLE `support_tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_settings`
--

DROP TABLE IF EXISTS `system_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `system_settings` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `key` varchar(120) NOT NULL,
  `value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`value`)),
  `updated_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `system_settings_company_id_key_unique` (`company_id`,`key`),
  CONSTRAINT `system_settings_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_settings`
--

LOCK TABLES `system_settings` WRITE;
/*!40000 ALTER TABLE `system_settings` DISABLE KEYS */;
INSERT INTO `system_settings` VALUES ('01a27fe9-9abf-7ae1-9eef-5ddd7a843186','01a27fe9-9079-7bc2-8dec-dc66361d4a78','mfa_privileged_roles','{\"roles\":[\"super_admin\",\"managing_director\",\"accounts_manager\"],\"required\":false}','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 12:02:25','2026-12-16 12:02:25'),('01a27fe9-9f76-7b4f-af5d-52199b4681de','01a27fe9-9079-7bc2-8dec-dc66361d4a78','revenue_recognition_basis','\"invoiced_posted\"',NULL,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f7d-757c-9615-21a04a9fc695','01a27fe9-9079-7bc2-8dec-dc66361d4a78','retention_policy_statutory_years','\"8\"',NULL,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f80-7c18-aaf0-7cbbb8060bf6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','retention_policy_audit_immutable','\"true\"',NULL,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a2813e-d9dd-7656-8265-294b1952f4ee','01a27fe9-9079-7bc2-8dec-dc66361d4a78','website_settings','{\"company_name\":\"JUST Tours\",\"logo_url\":null,\"favicon_url\":null,\"contact_phone\":null,\"contact_email\":null,\"whatsapp_number\":null,\"query_email\":null,\"contact_address\":null,\"meta_title\":null,\"meta_keywords\":null,\"meta_description\":null,\"header_script\":null,\"footer_script\":null,\"facebook_url\":null,\"instagram_url\":null,\"youtube_url\":null}','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 18:15:09','2026-12-16 18:15:09');
/*!40000 ALTER TABLE `system_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tax_codes`
--

DROP TABLE IF EXISTS `tax_codes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tax_codes` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `code` varchar(40) NOT NULL,
  `sac` varchar(16) NOT NULL,
  `rate` decimal(5,2) NOT NULL,
  `component_rule` varchar(40) NOT NULL DEFAULT 'intra_cgst_sgst_inter_igst',
  `supply_category` varchar(60) NOT NULL DEFAULT 'tour_operator',
  `effective_from` date NOT NULL,
  `effective_to` date DEFAULT NULL,
  `ca_approved` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tax_codes_company_id_code_unique` (`company_id`,`code`),
  CONSTRAINT `tax_codes_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tax_codes`
--

LOCK TABLES `tax_codes` WRITE;
/*!40000 ALTER TABLE `tax_codes` DISABLE KEYS */;
INSERT INTO `tax_codes` VALUES ('01a27fe9-9f65-78b8-91e7-e49cedec12e1','01a27fe9-9079-7bc2-8dec-dc66361d4a78','GST-TOUR-5','998552',5.00,'intra_cgst_sgst_inter_igst','tour_operator','2024-04-01',NULL,0,1,'2026-12-16 12:02:26','2026-12-16 12:02:26'),('01a27fe9-9f69-73ba-a7c9-9b89b80f6e6b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','GST-SVC-18','998559',18.00,'intra_cgst_sgst_inter_igst','travel_services','2024-04-01',NULL,0,1,'2026-12-16 12:02:26','2026-12-16 12:02:26');
/*!40000 ALTER TABLE `tax_codes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tax_transactions`
--

DROP TABLE IF EXISTS `tax_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tax_transactions` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `source_type` varchar(40) NOT NULL,
  `source_id` char(36) NOT NULL,
  `tax_code_id` char(36) NOT NULL,
  `taxable_value` decimal(14,2) NOT NULL DEFAULT 0.00,
  `cgst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `sgst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `igst` decimal(14,2) NOT NULL DEFAULT 0.00,
  `cess` decimal(14,2) NOT NULL DEFAULT 0.00,
  `itc_eligible` tinyint(1) NOT NULL DEFAULT 0,
  `reversal_amount` decimal(14,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `tax_transactions_company_id_foreign` (`company_id`),
  KEY `tax_transactions_tax_code_id_foreign` (`tax_code_id`),
  KEY `tax_transactions_source_type_source_id_index` (`source_type`,`source_id`),
  CONSTRAINT `tax_transactions_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `tax_transactions_tax_code_id_foreign` FOREIGN KEY (`tax_code_id`) REFERENCES `tax_codes` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tax_transactions`
--

LOCK TABLES `tax_transactions` WRITE;
/*!40000 ALTER TABLE `tax_transactions` DISABLE KEYS */;
INSERT INTO `tax_transactions` VALUES ('01a28067-4416-7b5c-add1-d0541e396b4c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','invoice','01a28019-0589-7262-9ac5-8729e769ff0e','01a27fe9-9f65-78b8-91e7-e49cedec12e1',5000.00,0.00,0.00,0.00,0.00,0,0.00,'2026-12-16 14:19:41','2026-12-16 14:19:41');
/*!40000 ALTER TABLE `tax_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tour_completions`
--

DROP TABLE IF EXISTS `tour_completions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tour_completions` (
  `id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `remarks` text DEFAULT NULL,
  `checks` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`checks`)),
  `completed_by` char(36) NOT NULL,
  `completed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `tour_completions_booking_id_unique` (`booking_id`),
  KEY `tour_completions_completed_by_foreign` (`completed_by`),
  CONSTRAINT `tour_completions_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`),
  CONSTRAINT `tour_completions_completed_by_foreign` FOREIGN KEY (`completed_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tour_completions`
--

LOCK TABLES `tour_completions` WRITE;
/*!40000 ALTER TABLE `tour_completions` DISABLE KEYS */;
INSERT INTO `tour_completions` VALUES ('01a28023-333c-7420-ad52-901af7bb769f','01a27fe9-a628-78e5-a578-7f95a8d9800e','All services delivered',NULL,'01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 13:05:20');
/*!40000 ALTER TABLE `tour_completions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transport_assignments`
--

DROP TABLE IF EXISTS `transport_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `transport_assignments` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `vehicle_category` varchar(60) NOT NULL,
  `vehicle_id` char(36) DEFAULT NULL,
  `driver_id` char(36) DEFAULT NULL,
  `supplier_id` char(36) DEFAULT NULL,
  `pickup` varchar(200) NOT NULL,
  `drop` varchar(200) NOT NULL,
  `start_at` datetime NOT NULL,
  `end_at` datetime NOT NULL,
  `agreed_cost` decimal(14,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `transport_assignments_company_id_foreign` (`company_id`),
  KEY `transport_assignments_booking_id_foreign` (`booking_id`),
  KEY `transport_assignments_supplier_id_foreign` (`supplier_id`),
  KEY `transport_assignments_driver_id_start_at_end_at_index` (`driver_id`,`start_at`,`end_at`),
  KEY `transport_assignments_vehicle_id_start_at_end_at_index` (`vehicle_id`,`start_at`,`end_at`),
  CONSTRAINT `transport_assignments_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `transport_assignments_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `transport_assignments_driver_id_foreign` FOREIGN KEY (`driver_id`) REFERENCES `drivers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `transport_assignments_supplier_id_foreign` FOREIGN KEY (`supplier_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL,
  CONSTRAINT `transport_assignments_vehicle_id_foreign` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transport_assignments`
--

LOCK TABLES `transport_assignments` WRITE;
/*!40000 ALTER TABLE `transport_assignments` DISABLE KEYS */;
INSERT INTO `transport_assignments` VALUES ('01a27fe9-abb7-7620-bcbf-dda9b94113ea','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9','Sedan','01a27fe9-a9b7-7f37-9f69-e57fcba4af41','01a27fe9-abab-7c51-a76b-96de303e9104','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','Srinagar Airport (SXR)','Pahalgam Retreat','2026-12-26 11:30:00','2026-12-26 15:30:00',7500.00,'2026-12-16 12:02:30','2026-12-16 12:02:30'),('01a28021-a8de-7737-ab4a-16235c3d905d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a628-78e5-a578-7f95a8d9800e','suv',NULL,NULL,NULL,'Dubai Airport (DXB)','Atlantis The Palm','2026-12-28 10:00:00','2026-12-28 12:00:00',0.00,'2026-12-16 13:03:39','2026-12-16 13:03:39'),('01a28026-c14b-75ce-9219-3b9e4d94f4d9','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9','suv','01a27fe9-a9b7-7f37-9f69-e57fcba4af41','01a27fe9-abab-7c51-a76b-96de303e9104',NULL,'Srinagar Hotel','Gulmarg Gondola','2026-12-29 08:30:00','2026-12-29 17:30:00',0.00,'2026-12-16 13:09:13','2026-12-16 13:09:13');
/*!40000 ALTER TABLE `transport_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `travellers`
--

DROP TABLE IF EXISTS `travellers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `travellers` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `customer_id` char(36) NOT NULL,
  `full_name` varchar(180) NOT NULL,
  `dob` date DEFAULT NULL,
  `nationality` varchar(80) NOT NULL DEFAULT 'Indian',
  `document_ref` text DEFAULT NULL,
  `document_expiry` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `travellers_company_id_foreign` (`company_id`),
  KEY `travellers_customer_id_foreign` (`customer_id`),
  CONSTRAINT `travellers_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `travellers_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `travellers`
--

LOCK TABLES `travellers` WRITE;
/*!40000 ALTER TABLE `travellers` DISABLE KEYS */;
INSERT INTO `travellers` VALUES ('01a28041-6fca-785a-99c7-de2334192536','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a28040-fcdb-7210-917b-2b61e4a535b8','QA Traveller One',NULL,'Indian','eyJpdiI6ImVMcEJtMk1XajFycW1XRHYvcENrWlE9PSIsInZhbHVlIjoidWVKdGZ4dmx2MTMrKzFvQ1Q2TDYvZz09IiwibWFjIjoiMzJiZDgwMzlkN2UxMjljYzVjNzJkMWM4NDNlMzQ2YjZlNzNjZjZhNzE0MGUxZGVhYjAxNjU4NDUyODRkZWI3NSIsInRhZyI6IiJ9','2030-12-31','2026-12-16 13:38:21','2026-12-16 13:38:21',NULL);
/*!40000 ALTER TABLE `travellers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_roles`
--

DROP TABLE IF EXISTS `user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_roles` (
  `user_id` char(36) NOT NULL,
  `role_id` char(36) NOT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`user_id`,`role_id`),
  KEY `user_roles_role_id_foreign` (`role_id`),
  CONSTRAINT `user_roles_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_roles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_roles`
--

LOCK TABLES `user_roles` WRITE;
/*!40000 ALTER TABLE `user_roles` DISABLE KEYS */;
INSERT INTO `user_roles` VALUES ('01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','01a27fe9-9704-71a5-984c-4a11a0ba3b6e',1,'2026-12-16 12:02:25','2026-12-16 18:29:36'),('01a27fe9-a386-7045-8e99-750f02bf370c','01a27fe9-970b-7d85-ac33-b41e13f7e703',1,'2026-12-16 12:02:27','2026-12-16 12:02:27'),('01a27fe9-a466-7049-a2bf-46afc2d492fb','01a27fe9-9712-7ef5-88ef-d41852fe804a',1,'2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a27fe9-a531-761c-a1a9-89886e7790ab','01a27fe9-9716-7620-b97f-8a593ade098e',1,'2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','01a27fe9-9718-717c-a055-ab59f98a6af6',1,'2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','01a27fe9-9719-7a0c-b83b-c8a916b678d1',1,'2026-12-16 12:02:28','2026-12-16 12:02:28'),('01a2803a-463c-772b-b2c5-9085541740ca','01a27fe9-9718-717c-a055-ab59f98a6af6',1,'2026-12-16 13:30:32','2026-12-16 13:30:32'),('01a2811c-cd3d-7978-a9b0-18dd80b2d126','01a27fe9-9718-717c-a055-ab59f98a6af6',1,'2026-12-16 17:37:58','2026-12-16 17:37:58');
/*!40000 ALTER TABLE `user_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(191) NOT NULL,
  `mobile` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `is_platform_admin` tinyint(1) NOT NULL DEFAULT 0,
  `mfa_enabled` tinyint(1) NOT NULL DEFAULT 0,
  `last_login_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  UNIQUE KEY `users_mobile_unique` (`mobile`),
  KEY `users_company_id_status_index` (`company_id`,`status`),
  CONSTRAINT `users_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Super Administrator','admin@justtours.in','+919876543210','$2y$12$3CJnvFSRKN5W5vMUdRkadOTKUspfBb6qtJDv1RouB2SWJVACiZWPK','active',1,0,'2026-12-21 16:11:10',NULL,'2026-12-16 12:02:25','2026-12-21 16:11:10',NULL),('01a27fe9-a386-7045-8e99-750f02bf370c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Arjun Mehta (Sales)','sales@justtours.in','9876543211','$2y$12$z.I0umuED.QZSUgKWxWJYOskiQQejcBjdRbFgH3feYd7DyxGVlURG','active',0,0,'2026-12-21 16:09:12',NULL,'2026-12-16 12:02:27','2026-12-21 16:09:12',NULL),('01a27fe9-a466-7049-a2bf-46afc2d492fb','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Sneha Iyer (Accounts)','accounts@justtours.in','9876543212','$2y$12$W7vD4spSe2RYa.jCHGJH3eOn0iAkyPbcXXc3kY/HEk3Nz15mF2aey','active',0,0,'2026-12-16 15:41:27',NULL,'2026-12-16 12:02:28','2026-12-16 15:41:27',NULL),('01a27fe9-a531-761c-a1a9-89886e7790ab','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Kavita Rao (HR)','hr@justtours.in','9876543213','$2y$12$3PUG4JeSc.SOrnwXGw.WTeLU01Ic8QDXHeKWhzEsJzNckGEA88TvG','active',0,0,'2026-12-16 17:37:21',NULL,'2026-12-16 12:02:28','2026-12-16 17:37:21',NULL),('01a27fe9-a5f8-7fd7-bc6f-679b29ded3d6','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Horizon Travels (B2B)','agent@justtours.in','9876543214','$2y$12$O/qg596GQqnYHTR5l03Uw.LeZaK2fOies1wJQN0NYKzuybp2QoYu2','active',0,0,'2026-12-21 16:09:08',NULL,'2026-12-16 12:02:28','2026-12-21 16:09:08',NULL),('01a27fe9-a709-7af1-a2e2-a5e0ccb8d82c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Riya Sharma (Guest)','customer@justtours.in','9876543215','$2y$12$Bn4TSX/KueDasXOr9urqpu6WAlnRk9E2UzJ9L2Yhq5gYEMG5C3Csq','active',0,0,'2026-12-21 16:09:09',NULL,'2026-12-16 12:02:28','2026-12-21 16:09:09',NULL),('01a2803a-463c-772b-b2c5-9085541740ca','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Rohan QA','qa-agent@example.com',NULL,'$2y$12$QsH41ZxPp9vqROInCP0DbOwtSXBGcjRmuyyrBYkQffB/NQDRkuDyu','active',0,0,NULL,NULL,'2026-12-16 13:30:32','2026-12-16 13:30:32',NULL),('01a2811c-cd3d-7978-a9b0-18dd80b2d126','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Test Contact','test7926@agency.in',NULL,'$2y$12$7d5AjPl/JEsSpc4ScXVVUu7eZvWYy6xtcQmhGoebE6j9iTupcNrp2','active',0,0,NULL,NULL,'2026-12-16 17:37:58','2026-12-16 17:37:58',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vehicles`
--

DROP TABLE IF EXISTS `vehicles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vehicles` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vendor_id` char(36) NOT NULL,
  `category` varchar(60) NOT NULL,
  `registration_no` varchar(30) NOT NULL,
  `capacity` int(10) unsigned NOT NULL DEFAULT 4,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `vehicles_company_id_registration_no_unique` (`company_id`,`registration_no`),
  KEY `vehicles_vendor_id_foreign` (`vendor_id`),
  CONSTRAINT `vehicles_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `vehicles_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vehicles`
--

LOCK TABLES `vehicles` WRITE;
/*!40000 ALTER TABLE `vehicles` DISABLE KEYS */;
INSERT INTO `vehicles` VALUES ('01a27fe9-a9b7-7f37-9f69-e57fcba4af41','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','Sedan (Dzire / Etios)','JK01-AB-4410',4,'active','2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a9b9-7f3b-94ae-c245ec97c226','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','Innova Crysta','JK01-CD-8821',6,'active','2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a9bb-7a14-9cb1-f19615c5a319','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','Tempo Traveller 12-Seater','JK01-EF-9012',12,'active','2026-12-16 12:02:29','2026-12-16 12:02:29',NULL);
/*!40000 ALTER TABLE `vehicles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendor_bank_changes`
--

DROP TABLE IF EXISTS `vendor_bank_changes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vendor_bank_changes` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vendor_id` char(36) NOT NULL,
  `old_bank_masked` varchar(60) DEFAULT NULL,
  `new_bank_masked` varchar(60) NOT NULL,
  `new_bank_ref_encrypted` text NOT NULL,
  `old_ifsc` varchar(11) DEFAULT NULL,
  `new_ifsc` varchar(11) NOT NULL,
  `requested_by` char(36) NOT NULL,
  `verified_by` char(36) DEFAULT NULL,
  `approval_id` char(36) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `vendor_bank_changes_company_id_foreign` (`company_id`),
  KEY `vendor_bank_changes_vendor_id_foreign` (`vendor_id`),
  KEY `vendor_bank_changes_requested_by_foreign` (`requested_by`),
  KEY `vendor_bank_changes_verified_by_foreign` (`verified_by`),
  KEY `vendor_bank_changes_approval_id_foreign` (`approval_id`),
  CONSTRAINT `vendor_bank_changes_approval_id_foreign` FOREIGN KEY (`approval_id`) REFERENCES `approvals` (`id`) ON DELETE SET NULL,
  CONSTRAINT `vendor_bank_changes_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `vendor_bank_changes_requested_by_foreign` FOREIGN KEY (`requested_by`) REFERENCES `users` (`id`),
  CONSTRAINT `vendor_bank_changes_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE CASCADE,
  CONSTRAINT `vendor_bank_changes_verified_by_foreign` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_bank_changes`
--

LOCK TABLES `vendor_bank_changes` WRITE;
/*!40000 ALTER TABLE `vendor_bank_changes` DISABLE KEYS */;
INSERT INTO `vendor_bank_changes` VALUES ('01a28053-b7d8-7e8b-8650-b8ef66f2e56d','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a28052-e680-7b33-9ac1-0c654894ae60','•••••••••••6655','•••••••••••••3344','eyJpdiI6IjNiSEdUUkxaTXJLVXNUMytzZXJrR1E9PSIsInZhbHVlIjoiVXcwcVpRZEZXQUdSRW5BMm5TRXQra2dEZUpBa3dTakFyRHJsNVV3NGdVQT0iLCJtYWMiOiJkMmNkYTY2MDk4MmMwMTk0ZGZiNzc5NTY0OTgzYTMzZjJhNzQwNGY5YzRjNTcyMmVmOTA5NmYzZWQ5YzhmMmIyIiwidGFnIjoiIn0=','HDFC0001234','ICIC0005678','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3',NULL,'01a28053-b7ce-75ef-b137-79783a4174bd','pending','2026-12-16 13:58:19','2026-12-16 13:58:19');
/*!40000 ALTER TABLE `vendor_bank_changes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendor_performance`
--

DROP TABLE IF EXISTS `vendor_performance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vendor_performance` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vendor_id` char(36) NOT NULL,
  `service_confirmations` int(10) unsigned NOT NULL DEFAULT 0,
  `incidents` int(10) unsigned NOT NULL DEFAULT 0,
  `rating` decimal(3,2) NOT NULL DEFAULT 5.00,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `vendor_performance_company_id_foreign` (`company_id`),
  KEY `vendor_performance_vendor_id_foreign` (`vendor_id`),
  CONSTRAINT `vendor_performance_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `vendor_performance_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_performance`
--

LOCK TABLES `vendor_performance` WRITE;
/*!40000 ALTER TABLE `vendor_performance` DISABLE KEYS */;
INSERT INTO `vendor_performance` VALUES ('01a28053-f113-73ef-b0ef-c8251ae2204f','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a28052-e680-7b33-9ac1-0c654894ae60',1,0,4.00,'QA Test: Good service and punctual transfers.','2026-12-16 13:58:34','2026-12-16 13:58:34');
/*!40000 ALTER TABLE `vendor_performance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendor_rates`
--

DROP TABLE IF EXISTS `vendor_rates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vendor_rates` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vendor_id` char(36) NOT NULL,
  `rate_type` varchar(20) NOT NULL DEFAULT 'general',
  `hotel_id` char(36) DEFAULT NULL,
  `room_category` varchar(100) DEFAULT NULL,
  `meal_plan` varchar(20) DEFAULT NULL,
  `vehicle_category` varchar(100) DEFAULT NULL,
  `activity_name` varchar(120) DEFAULT NULL,
  `season_name` varchar(60) DEFAULT NULL,
  `pricing_unit` varchar(30) DEFAULT NULL,
  `service` varchar(120) NOT NULL,
  `rate` decimal(14,2) NOT NULL,
  `child_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `extra_person_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `child_with_bed_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `child_without_bed_rate` decimal(14,2) NOT NULL DEFAULT 0.00,
  `effective_from` date NOT NULL,
  `effective_to` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `vr_vendor_svc_dates_idx` (`vendor_id`,`service`,`effective_from`,`effective_to`),
  KEY `vendor_rates_hotel_id_foreign` (`hotel_id`),
  KEY `vr_hotel_room_plan_idx` (`company_id`,`hotel_id`,`room_category`,`meal_plan`),
  KEY `vr_type_dates_idx` (`company_id`,`rate_type`,`effective_from`,`effective_to`),
  CONSTRAINT `vendor_rates_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `vendor_rates_hotel_id_foreign` FOREIGN KEY (`hotel_id`) REFERENCES `hotels` (`id`) ON DELETE SET NULL,
  CONSTRAINT `vendor_rates_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_rates`
--

LOCK TABLES `vendor_rates` WRITE;
/*!40000 ALTER TABLE `vendor_rates` DISABLE KEYS */;
INSERT INTO `vendor_rates` VALUES ('01a28053-cf28-76d9-9dec-be418932533c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a28052-e680-7b33-9ac1-0c654894ae60','general',NULL,NULL,NULL,NULL,NULL,NULL,NULL,'Deluxe Room',4500.00,0.00,0.00,0.00,0.00,'2026-12-20',NULL,'2026-12-16 13:58:25','2026-12-16 13:58:25'),('01a285a7-4cd7-7c97-8fe1-a2bb38536237','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','transport',NULL,NULL,NULL,'Innova Crysta',NULL,'Off Season','per_day','Innova Crysta (Off Season)',222.00,0.00,0.00,0.00,0.00,'2026-12-18','2027-01-08','2026-12-17 14:47:43','2026-12-17 14:47:43'),('01a285a7-4ced-7947-9923-d6cbdf1d1d93','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','transport',NULL,NULL,NULL,'Innova Crysta',NULL,'Mid Season','per_day','Innova Crysta (Mid Season)',2222.00,0.00,0.00,0.00,0.00,'2026-12-18','2027-01-08','2026-12-17 14:47:43','2026-12-17 14:47:43'),('01a285a7-4cf5-70f1-b0b7-40599a865a0b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','transport',NULL,NULL,NULL,'Innova Crysta',NULL,'Peak Season','per_day','Innova Crysta (Peak Season)',3333.00,0.00,0.00,0.00,0.00,'2026-12-18','2027-01-08','2026-12-17 14:47:43','2026-12-17 14:47:43');
/*!40000 ALTER TABLE `vendor_rates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendors`
--

DROP TABLE IF EXISTS `vendors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vendors` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `vendor_code` varchar(40) NOT NULL,
  `name` varchar(200) NOT NULL,
  `category` varchar(60) NOT NULL,
  `contact` varchar(150) NOT NULL,
  `mobile` varchar(20) NOT NULL,
  `email` varchar(191) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `gstin` varchar(15) DEFAULT NULL,
  `pan` varchar(10) DEFAULT NULL,
  `bank_ref` text DEFAULT NULL,
  `ifsc` varchar(11) DEFAULT NULL,
  `payment_terms` varchar(120) DEFAULT NULL,
  `kyc_status` varchar(30) NOT NULL DEFAULT 'pending',
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `vendors_company_id_vendor_code_unique` (`company_id`,`vendor_code`),
  UNIQUE KEY `vendors_gstin_unique` (`gstin`),
  KEY `vendors_company_id_category_status_index` (`company_id`,`category`,`status`),
  CONSTRAINT `vendors_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendors`
--

LOCK TABLES `vendors` WRITE;
/*!40000 ALTER TABLE `vendors` DISABLE KEYS */;
INSERT INTO `vendors` VALUES ('01a27fe9-a9a6-7400-9278-e61e5d545b87','01a27fe9-9079-7bc2-8dec-dc66361d4a78','VND-KSH-01','Pahalgam Retreat & Houseboats','hotel','Tariq Lone','9419011223','reservations@pahalgamretreat.in',NULL,NULL,NULL,NULL,NULL,NULL,'approved','active','2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a27fe9-a9a8-79b2-92dd-8ce22ed60af1','01a27fe9-9079-7bc2-8dec-dc66361d4a78','VND-CAB-01','Kashmir Valley Fleet Solutions','transport','Bilal Ahmad','9419099887','dispatch@kashmirfleet.in',NULL,NULL,NULL,NULL,NULL,NULL,'approved','active','2026-12-16 12:02:29','2026-12-16 12:02:29',NULL),('01a28052-e680-7b33-9ac1-0c654894ae60','01a27fe9-9079-7bc2-8dec-dc66361d4a78','VND-QA-01','QA Grand Resort & Spa','hotel','Vikram QA Updated','+919876501234','qa-vendor@example.com',NULL,'27AABCU9603R1ZM','AABCU9603R','eyJpdiI6IlpxNlU1ditSRlkvb3FLcWQ2NUVrbEE9PSIsInZhbHVlIjoicFJLNjdILzgzWTZhOG1GTHpUYk5pZz09IiwibWFjIjoiMWJlNDA2MTM5NjA4MTVlYjQ5MTBjOWI2YmYzOTFhZWZkMTczZGM4YWM4YjljZjAxOTg4ZDc0ZmQ5OWU3NTIxZiIsInRhZyI6IiJ9','HDFC0001234','Net 30','verified','active','2026-12-16 13:57:26','2026-12-16 14:03:53','2026-12-16 14:03:53');
/*!40000 ALTER TABLE `vendors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vouchers`
--

DROP TABLE IF EXISTS `vouchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vouchers` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `booking_id` char(36) NOT NULL,
  `reservation_id` char(36) DEFAULT NULL,
  `voucher_no` varchar(40) NOT NULL,
  `voucher_type` varchar(40) NOT NULL DEFAULT 'hotel',
  `file_id` char(36) DEFAULT NULL,
  `issued_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` varchar(20) NOT NULL DEFAULT 'issued',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `vouchers_company_id_voucher_no_unique` (`company_id`,`voucher_no`),
  KEY `vouchers_booking_id_foreign` (`booking_id`),
  KEY `vouchers_reservation_id_foreign` (`reservation_id`),
  KEY `vouchers_file_id_foreign` (`file_id`),
  CONSTRAINT `vouchers_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `vouchers_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `vouchers_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `files` (`id`) ON DELETE SET NULL,
  CONSTRAINT `vouchers_reservation_id_foreign` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vouchers`
--

LOCK TABLES `vouchers` WRITE;
/*!40000 ALTER TABLE `vouchers` DISABLE KEYS */;
INSERT INTO `vouchers` VALUES ('01a27fe9-aab5-7a9b-9fbd-212056bc3c6c','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'JT/VCH/QRY/105394','package',NULL,'2026-12-16 12:02:29','issued','2026-12-16 12:02:29','2026-12-16 12:02:29'),('01a28022-1541-7b70-8f70-a0558ee85d10','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-a628-78e5-a578-7f95a8d9800e',NULL,'JT/VCH/26-27/0001','hotel',NULL,'2026-12-16 13:04:07','issued','2026-12-16 13:04:07','2026-12-16 13:04:07'),('01a28027-117d-7722-8b66-f6a167aaab55','01a27fe9-9079-7bc2-8dec-dc66361d4a78','01a27fe9-aa9d-73db-bac5-3ff9dcb52cc9',NULL,'JT/VCH/26-27/0002','activity',NULL,'2026-12-16 13:09:33','issued','2026-12-16 13:09:33','2026-12-16 13:09:33');
/*!40000 ALTER TABLE `vouchers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `website_banners`
--

DROP TABLE IF EXISTS `website_banners`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `website_banners` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(180) NOT NULL,
  `subtitle` varchar(240) DEFAULT NULL,
  `photo_url` varchar(500) DEFAULT NULL,
  `cta_link` varchar(300) DEFAULT NULL,
  `sort_order` int(10) unsigned NOT NULL DEFAULT 0,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `website_banners_company_id_foreign` (`company_id`),
  KEY `website_banners_created_by_foreign` (`created_by`),
  CONSTRAINT `website_banners_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `website_banners_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `website_banners`
--

LOCK TABLES `website_banners` WRITE;
/*!40000 ALTER TABLE `website_banners` DISABLE KEYS */;
/*!40000 ALTER TABLE `website_banners` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `website_blogs`
--

DROP TABLE IF EXISTS `website_blogs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `website_blogs` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(200) NOT NULL,
  `slug` varchar(200) NOT NULL,
  `photo_url` varchar(500) DEFAULT NULL,
  `excerpt` text DEFAULT NULL,
  `content` longtext DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `website_blogs_slug_unique` (`slug`),
  KEY `website_blogs_company_id_foreign` (`company_id`),
  KEY `website_blogs_created_by_foreign` (`created_by`),
  CONSTRAINT `website_blogs_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `website_blogs_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `website_blogs`
--

LOCK TABLES `website_blogs` WRITE;
/*!40000 ALTER TABLE `website_blogs` DISABLE KEYS */;
/*!40000 ALTER TABLE `website_blogs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `website_cms_pages`
--

DROP TABLE IF EXISTS `website_cms_pages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `website_cms_pages` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(180) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `page_type` varchar(40) NOT NULL DEFAULT 'page',
  `photo_url` varchar(500) DEFAULT NULL,
  `content` longtext DEFAULT NULL,
  `meta_title` varchar(200) DEFAULT NULL,
  `meta_description` text DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `website_cms_pages_slug_unique` (`slug`),
  KEY `website_cms_pages_created_by_foreign` (`created_by`),
  KEY `website_cms_pages_company_id_status_index` (`company_id`,`status`),
  CONSTRAINT `website_cms_pages_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `website_cms_pages_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `website_cms_pages`
--

LOCK TABLES `website_cms_pages` WRITE;
/*!40000 ALTER TABLE `website_cms_pages` DISABLE KEYS */;
INSERT INTO `website_cms_pages` VALUES ('01a28140-e593-7eac-8578-c9e41c52745b','01a27fe9-9079-7bc2-8dec-dc66361d4a78','Test Page Updated','test-page-bxgw','page',NULL,NULL,NULL,NULL,'active','01a27fe9-9aa1-7ced-bf8e-93fc64b98fc3','2026-12-16 18:17:23','2026-12-16 18:17:55','2026-12-16 18:17:55');
/*!40000 ALTER TABLE `website_cms_pages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `website_destinations`
--

DROP TABLE IF EXISTS `website_destinations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `website_destinations` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(180) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `tagline` varchar(240) DEFAULT NULL,
  `photo_url` varchar(500) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT 1,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `website_destinations_company_id_foreign` (`company_id`),
  KEY `website_destinations_created_by_foreign` (`created_by`),
  CONSTRAINT `website_destinations_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `website_destinations_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `website_destinations`
--

LOCK TABLES `website_destinations` WRITE;
/*!40000 ALTER TABLE `website_destinations` DISABLE KEYS */;
/*!40000 ALTER TABLE `website_destinations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `website_gallery_photos`
--

DROP TABLE IF EXISTS `website_gallery_photos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `website_gallery_photos` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `title` varchar(180) NOT NULL,
  `category` varchar(80) DEFAULT NULL,
  `photo_url` varchar(500) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `website_gallery_photos_company_id_foreign` (`company_id`),
  KEY `website_gallery_photos_created_by_foreign` (`created_by`),
  CONSTRAINT `website_gallery_photos_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `website_gallery_photos_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `website_gallery_photos`
--

LOCK TABLES `website_gallery_photos` WRITE;
/*!40000 ALTER TABLE `website_gallery_photos` DISABLE KEYS */;
/*!40000 ALTER TABLE `website_gallery_photos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `website_package_themes`
--

DROP TABLE IF EXISTS `website_package_themes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `website_package_themes` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(160) NOT NULL,
  `photo_url` varchar(500) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `website_package_themes_company_id_foreign` (`company_id`),
  KEY `website_package_themes_created_by_foreign` (`created_by`),
  CONSTRAINT `website_package_themes_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `website_package_themes_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `website_package_themes`
--

LOCK TABLES `website_package_themes` WRITE;
/*!40000 ALTER TABLE `website_package_themes` DISABLE KEYS */;
/*!40000 ALTER TABLE `website_package_themes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `website_testimonials`
--

DROP TABLE IF EXISTS `website_testimonials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `website_testimonials` (
  `id` char(36) NOT NULL,
  `company_id` char(36) NOT NULL,
  `name` varchar(180) NOT NULL,
  `destination` varchar(160) DEFAULT NULL,
  `photo_url` varchar(500) DEFAULT NULL,
  `rating` tinyint(3) unsigned NOT NULL DEFAULT 5,
  `quote` text NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `created_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `website_testimonials_company_id_foreign` (`company_id`),
  KEY `website_testimonials_created_by_foreign` (`created_by`),
  CONSTRAINT `website_testimonials_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `website_testimonials_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `website_testimonials`
--

LOCK TABLES `website_testimonials` WRITE;
/*!40000 ALTER TABLE `website_testimonials` DISABLE KEYS */;
/*!40000 ALTER TABLE `website_testimonials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'laravel'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-22  3:13:51
