-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: crmtravel_export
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
INSERT INTO `accounting_periods` VALUES ('01a29bc7-f864-713f-8e0d-54e769036376','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Apr 2026','2026-04-01','2026-04-30',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f867-7d0e-8d73-16d64f47d904','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','May 2026','2026-05-01','2026-05-31',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f86b-7fce-9af0-623a03e8d326','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Jun 2026','2026-06-01','2026-06-30',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f86f-709f-9fe9-3a64467f96b1','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Jul 2026','2026-07-01','2026-07-31',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f872-7c31-911d-f41483a4bf54','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Aug 2026','2026-08-01','2026-08-31',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f876-78f1-ba9a-82b55f636ab3','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Sep 2026','2026-09-01','2026-09-30',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f879-7d4f-9b99-07fd40852914','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Oct 2026','2026-10-01','2026-10-31',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f87c-7f12-b287-027e9ac14f90','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Nov 2026','2026-11-01','2026-11-30',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f880-7a6a-8cda-00363293ab75','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Dec 2026','2026-12-01','2026-12-31',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f883-7e1c-8b98-a0e31726f008','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Jan 2027','2027-01-01','2027-01-31',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f887-75b2-89f2-e2f147de6ac2','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Feb 2027','2027-02-01','2027-02-28',0,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f88b-74b4-9c94-a262bd06039c','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f85e-751e-bd78-6365502cb910','Mar 2027','2027-03-01','2027-03-31',0,'2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `accounts` VALUES ('01a29bc7-f890-701c-a6e6-4d5ea0185a86','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','1000','Assets',NULL,'asset','debit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f892-7ac8-848c-c52d79f2759e','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','1100','Cash on Hand','01a29bc7-f890-701c-a6e6-4d5ea0185a86','asset','debit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f897-7d1e-943f-c18933e70285','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','1200','Bank Current Account','01a29bc7-f890-701c-a6e6-4d5ea0185a86','asset','debit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f89a-7ab4-96d3-2b5c8f5b7e47','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','1300','Accounts Receivable (Control)','01a29bc7-f890-701c-a6e6-4d5ea0185a86','asset','debit',1,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f89d-7824-95da-75b527019adc','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','1400','Input CGST Receivable','01a29bc7-f890-701c-a6e6-4d5ea0185a86','asset','debit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f89f-7b68-8eb0-c46fe65fdf64','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','1410','Input SGST Receivable','01a29bc7-f890-701c-a6e6-4d5ea0185a86','asset','debit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8a2-7522-ab77-e2a6bde28b88','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','1420','Input IGST Receivable','01a29bc7-f890-701c-a6e6-4d5ea0185a86','asset','debit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8a5-7800-b5b2-30d202d3e3e3','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','2000','Liabilities',NULL,'liability','credit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8aa-70fd-aa4c-56a538befd9c','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','2100','Accounts Payable (Control)','01a29bc7-f8a5-7800-b5b2-30d202d3e3e3','liability','credit',1,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8ae-73ba-8e16-7c01fd40632e','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','2200','Customer & Agent Advances','01a29bc7-f8a5-7800-b5b2-30d202d3e3e3','liability','credit',1,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8b1-7a9b-afd8-524959b1cfb5','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','2300','Output CGST Payable','01a29bc7-f8a5-7800-b5b2-30d202d3e3e3','liability','credit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8b4-7431-9808-238fd42be110','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','2310','Output SGST Payable','01a29bc7-f8a5-7800-b5b2-30d202d3e3e3','liability','credit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8b6-7ac0-992d-9f14fbdcc873','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','2320','Output IGST Payable','01a29bc7-f8a5-7800-b5b2-30d202d3e3e3','liability','credit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8b9-716c-bdd7-54341cf48680','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','3000','Equity',NULL,'equity','credit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8bb-73e7-b310-f91a61d8bf4e','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','3100','Share Capital','01a29bc7-f8b9-716c-bdd7-54341cf48680','equity','credit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8bd-785a-a375-ec93857aa8dc','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','3200','Retained Earnings','01a29bc7-f8b9-716c-bdd7-54341cf48680','equity','credit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8bf-77d2-ae09-606230c9095d','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','4000','Income',NULL,'income','credit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8c1-73be-8488-04825b675833','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','4100','Tour Package Sales','01a29bc7-f8bf-77d2-ae09-606230c9095d','income','credit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8c2-7ef9-9f08-def703261039','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','4200','Service & Handling Fee Income','01a29bc7-f8bf-77d2-ae09-606230c9095d','income','credit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8c5-753b-b872-49b260d0be55','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','5000','Expenses',NULL,'expense','debit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8c7-7370-aa04-f11c3056e223','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','5100','Hotel & Accommodation Cost','01a29bc7-f8c5-753b-b872-49b260d0be55','expense','debit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8c8-7fae-a80b-0a545362d231','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','5200','Transport & Fleet Cost','01a29bc7-f8c5-753b-b872-49b260d0be55','expense','debit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8ca-7db6-b56d-5b854e6176a3','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','5300','Approved Overhead Expenses','01a29bc7-f8c5-753b-b872-49b260d0be55','expense','debit',0,1,'awaiting CA approval',1,'2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `agent_rates` VALUES ('01a29bc7-fdc3-7337-9fcf-77c30da2bf41','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-fc96-75b6-8cb9-a04ef07df7a4','\"Domestic FIT & Group Packages \\u2014 8% B2B Net Margin \\/ 15-Day Credit\"','2026-11-22','2027-12-22','2026-12-21 21:55:04','2026-12-21 21:55:04');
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
INSERT INTO `agent_user_links` VALUES ('01a29bc7-fdbf-71ef-8089-c549576fbd71','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-fdb7-76f9-82f1-5cd3b2a8524f','01a29bc7-fc96-75b6-8cb9-a04ef07df7a4','admin','2026-12-21 21:55:04','2026-12-21 21:55:04');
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
INSERT INTO `agents` VALUES ('01a29bc7-fc96-75b6-8cb9-a04ef07df7a4','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','AGT-DEMO-01','Horizon Travels Pvt Ltd','Horizon Travels','Vikram Joshi','9876543214','agent@justtours.in',NULL,NULL,NULL,NULL,NULL,NULL,'retail',0.00,0.00,250000.00,15,'verified','active','2026-12-21 21:55:04','2026-12-21 21:55:04',NULL);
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
INSERT INTO `attribution_rules` VALUES ('01a29bc7-f8fc-7b8d-a744-0ee1cae28143','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','lead_owner_at_conversion','Lead Owner at Conversion',1,'{\"field\":\"lead.owner_user_id\",\"exclude_cancelled\":true}','2026-12-21 21:55:03','2026-12-21 21:55:03');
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
/*!50003 CREATE*/ /*!50003 TRIGGER prevent_audit_logs_update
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
/*!50003 CREATE*/ /*!50003 TRIGGER prevent_audit_logs_delete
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
INSERT INTO `booking_services` VALUES ('01a29bc7-fde5-787e-ac13-6e5a5c0144b2','01a29bc7-fddf-7c8b-96b4-ae3e31caafc1',NULL,'package','Kashmir Srinagar-Gulmarg-Pahalgam 5N/6D (6 Pax)',NULL,98000.00,126000.00,NULL,'2026-12-21 21:55:04','2026-12-21 21:55:04');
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
INSERT INTO `bookings` VALUES ('01a29bc7-fddf-7c8b-96b4-ae3e31caafc1','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JT/BK/B2B/0001','b2b',NULL,NULL,NULL,NULL,'01a29bc7-fc96-75b6-8cb9-a04ef07df7a4','2026-12-19','2027-01-03','2027-01-08',NULL,120000.00,0.00,6000.00,126000.00,40000.00,40000.00,86000.00,NULL,'partially_paid','confirmed',NULL,1,'2026-12-21 21:55:04','2026-12-21 21:55:04',NULL),('01a29bc7-ff20-7fca-b0b5-f6b43fbe7cce','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JT/BK/DEMO/0001','b2c',NULL,NULL,NULL,'01a29bc7-ff0b-7fb6-91ab-989ad5a4ca73',NULL,'2026-12-22','2027-01-11','2027-01-15',NULL,30000.00,0.00,1500.00,31500.00,10000.00,10000.00,21500.00,NULL,'partially_paid','confirmed',NULL,1,'2026-12-21 21:55:05','2026-12-21 21:55:05',NULL);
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
INSERT INTO `companies` VALUES ('01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JUST Tours & Travels Private Limited','JUST Tours','AABCJ1234K','27AABCJ1234K1Z5','401, Corporate Hub, Andheri East, Mumbai, Maharashtra 400069','27','INR','{\"bank_name\":\"HDFC Bank\",\"account_name\":\"JUST Tours & Travels Pvt Ltd\",\"account_number\":\"50200012345678\",\"ifsc\":\"HDFC0000145\",\"branch\":\"Andheri East, Mumbai\"}',NULL,1,'active',NULL,1,'2026-12-21 21:55:00','2026-12-21 21:55:00');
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
INSERT INTO `company_subscriptions` VALUES ('01a29bc7-f842-782d-a97d-4fb748416596','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f83c-7693-9ea5-16982955dd61','yearly','active','2026-12-21 21:55:03','2027-12-21 21:55:03',1,'2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `customer_user_links` VALUES ('01a29bc7-ff11-7d60-9e07-5f4a5f65e194','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-ff03-76f9-94d6-f5f44c87c446','01a29bc7-ff0b-7fb6-91ab-989ad5a4ca73','2026-12-21 21:55:05','2026-12-21 21:55:05');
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
INSERT INTO `customers` VALUES ('01a29bc7-ff0b-7fb6-91ab-989ad5a4ca73','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','CUST-DEMO-01','Riya Sharma','9876543215','customer@justtours.in',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'whatsapp','active',NULL,'01a29bc7-ff03-76f9-94d6-f5f44c87c446','2026-12-21 21:55:05','2026-12-21 21:55:05',NULL);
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
INSERT INTO `employees` VALUES ('01a29bc7-f7fb-7516-b855-026b69ca8c7f','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-f7f0-72f9-a157-b3c694035e41','JT-0001',NULL,NULL,NULL,'Administration','System Administrator',NULL,NULL,NULL,NULL,NULL,'active','2026-12-21 21:55:03','2026-12-21 21:55:03',NULL),('01a29bc7-fa45-7c72-8dd3-6ee8a7d53bff','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-fa3f-71f7-a62b-1293d79a7aac','JT-0002','Arjun Mehta (Sales)','9876543211','sales@justtours.in','Sales','Sales Executive',NULL,NULL,NULL,'sales_executive',NULL,'active','2026-12-21 21:55:03','2026-12-21 21:55:03',NULL),('01a29bc7-fb69-7bce-915d-2fa4a83d714e','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-fb64-73fb-a0b1-c658df924e54','JT-0003','Sneha Iyer (Accounts)','9876543212','accounts@justtours.in','Finance','Accounts Manager',NULL,NULL,NULL,'accounts_manager',NULL,'active','2026-12-21 21:55:04','2026-12-21 21:55:04',NULL),('01a29bc7-fc92-7389-88c2-65809771f0d0','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','01a29bc7-fc88-7d26-849a-41e148a4c860','JT-0004','Kavita Rao (HR)','9876543213','hr@justtours.in','HR','HR Manager',NULL,NULL,NULL,'hr_admin',NULL,'active','2026-12-21 21:55:04','2026-12-21 21:55:04',NULL);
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
INSERT INTO `financial_years` VALUES ('01a29bc7-f85e-751e-bd78-6365502cb910','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','2026-27','2026-04-01','2027-03-31','open','2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `invoices` VALUES ('01a29bc7-fde9-7ab4-9701-4c5b47a89944','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JT/INV/B2B/0001','tax_invoice','2026-12-20',NULL,'01a29bc7-fc96-75b6-8cb9-a04ef07df7a4','01a29bc7-fddf-7c8b-96b4-ae3e31caafc1','27',120000.00,6000.00,126000.00,'2027-01-04','partially_paid',NULL,'2026-12-19 21:55:04','2026-12-21 21:55:04','2026-12-21 21:55:04');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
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
/*!50003 CREATE*/ /*!50003 TRIGGER prevent_posted_journal_update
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
/*!50003 CREATE*/ /*!50003 TRIGGER prevent_posted_journal_delete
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
INSERT INTO `lead_sources` VALUES ('01a29bc7-f818-7e14-b8a2-307eab222e14','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Website',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f81b-73c2-bc67-b7fbf5a7c38c','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Phone',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f81e-76b4-929d-9e7e62562408','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','WhatsApp',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f820-74b0-b3fc-fa1edd8f3497','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Walk-in',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f821-7fd7-a8d5-f9af47f8ff09','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Agent',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f823-7c51-a581-0ef649b590eb','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Campaign',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f826-7256-bd7b-cb9f31a91d28','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Google Ads',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f827-7de3-a10b-99ee86947811','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Facebook',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f829-7845-bf0d-a1bc94af5534','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Instagram',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f82b-7f1a-a4e7-4e8b0c8d9722','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Justdial',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f82e-75c6-9a5c-15cc6943bcfa','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','TravelTriangle',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f830-7116-9f95-2357e4a2254c','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','IndiaMART',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f832-71f3-b81c-2ec9dea6bfbc','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Webhook',1,'2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `leads` VALUES ('01a29bc7-fdc8-79b6-874a-3f51dc2b1298','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JT/LD/B2B/0001','B2B','01a29bc7-fc96-75b6-8cb9-a04ef07df7a4',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'Mehta Family (Kerala 5N/6D)','9822011223','ops@horizontravels.in',NULL,NULL,'2027-01-09','2027-01-14',4,1,0,NULL,NULL,NULL,NULL,90000.00,'Munnar + Alleppey houseboat, 2 Deluxe rooms + Innova Crysta','medium','quoted',NULL,NULL,NULL,NULL,NULL,1,'2026-12-21 21:55:04','2026-12-21 21:55:04',NULL),('01a29bc7-fdcd-7368-af2b-316b7565224d','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JT/LD/B2B/0002','B2B','01a29bc7-fc96-75b6-8cb9-a04ef07df7a4',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'Desai Corporate Offsite (20 Pax)','9822099887','ops@horizontravels.in',NULL,NULL,'2027-01-26','2027-01-29',20,0,0,NULL,NULL,NULL,NULL,450000.00,'Jim Corbett 3N/4D conference + safari','medium','new',NULL,NULL,NULL,NULL,NULL,1,'2026-12-21 21:55:04','2026-12-21 21:55:04',NULL),('01a29bc7-ff15-7a2d-b2f2-4dc86098b28c','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JT/LD/DEMO/0001','B2C',NULL,'01a29bc7-ff0b-7fb6-91ab-989ad5a4ca73',NULL,NULL,NULL,NULL,NULL,NULL,NULL,'Riya Sharma','9876543215','customer@justtours.in',NULL,NULL,NULL,NULL,2,0,0,NULL,NULL,NULL,NULL,NULL,'Goa Beach Resort 4N/5D','medium','quoted',NULL,NULL,NULL,NULL,NULL,1,'2026-12-21 21:55:05','2026-12-21 21:55:05',NULL);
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
INSERT INTO `leave_types` VALUES ('01a29bc7-f8f2-7574-8439-3456e154e655','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','CL','Casual Leave',12,1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8f5-7702-865a-505d95290b17','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','SL','Sick Leave',10,1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8f8-7d06-b016-31b985adfed5','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','EL','Earned Leave',15,1,'2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `message_templates` VALUES ('01a29bc7-f8e1-7c04-94f4-f79f2f160b41','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','whatsapp','quotation_send_whatsapp',NULL,'Hello {{name}}, your quotation {{quotation_no}} for INR {{amount}} is ready.','WA_QUOTE_01','active','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8e4-7da9-b268-833c0428af95','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','email','quotation_send_email','Your JUST Tours Quotation {{quotation_no}}','Dear {{name}}, please find quotation {{quotation_no}} for INR {{amount}}.',NULL,'active','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8e8-7e04-a22f-b660848e732b','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','whatsapp','booking_confirmation_whatsapp',NULL,'Booking {{booking_no}} confirmed! Travel starts {{travel_start}}.','WA_BOOKING_01','active','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8eb-7462-a12a-5bf8f6560bb7','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','email','invoice_send_email','Tax Invoice {{invoice_no}}','Dear {{name}}, attached is Tax Invoice {{invoice_no}} for INR {{amount}}.',NULL,'active','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8ed-76ed-acf4-9adda0bb16c6','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','whatsapp','voucher_send_whatsapp',NULL,'Your travel voucher {{voucher_no}} for {{booking_no}} is issued.','WA_VOUCHER_01','active','2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_01_01_000001_create_rbac_and_employees_tables',1),(5,'2026_01_01_000002_create_audit_logs_table',1),(6,'2026_01_01_000003_create_files_settings_numbering_approvals_tables',1),(7,'2026_01_01_000004_create_auth_tokens_and_idempotency_tables',1),(8,'2026_01_01_000005_create_notifications_table',1),(9,'2026_01_01_000006_create_agents_tables',1),(10,'2026_01_01_000007_create_customers_and_travellers_tables',1),(11,'2026_01_01_000008_create_vendors_tables',1),(12,'2026_01_01_000009_create_supply_masters_tables',1),(13,'2026_01_01_000010_create_leads_tables',1),(14,'2026_01_01_000011_create_packages_tables',1),(15,'2026_01_01_000012_create_quotations_tables',1),(16,'2026_01_01_000013_create_bookings_tables',1),(17,'2026_01_01_000014_create_operations_tables',1),(18,'2026_01_01_000015_create_accounting_core_tables',1),(19,'2026_01_01_000016_create_gst_and_invoicing_tables',1),(20,'2026_01_01_000017_create_settlement_and_reconciliation_tables',1),(21,'2026_01_01_000018_create_reports_and_saved_reports_tables',1),(22,'2026_01_01_000019_create_communications_tables',1),(23,'2026_01_01_000020_create_hr_tables',1),(24,'2026_01_01_000021_create_support_tickets_tables',1),(25,'2026_01_01_000022_create_b2c_portal_and_payment_tables',1),(26,'2026_01_01_000023_create_push_subscriptions_table',1),(27,'2026_12_16_000001_add_query_fields_to_leads_table',1),(28,'2026_12_16_000002_create_lead_notes_table',1),(29,'2026_12_16_000003_create_quotation_itinerary_tables',1),(30,'2026_12_16_000004_fix_followups_due_at_timestamp',1),(31,'2026_12_17_000001_add_online_tracking_to_leads_table',1),(32,'2026_12_17_000002_create_lead_webhook_logs_table',1),(33,'2026_12_17_000003_create_marketing_module_tables',1),(34,'2026_12_17_000004_create_website_module_tables',1),(35,'2026_12_17_000005_create_saas_subscription_tables',1),(36,'2026_12_18_000001_scope_multi_tenant_unique_indexes',1),(37,'2026_12_18_000002_add_hotel_room_rates_and_costing_breakdown',1),(38,'2026_12_18_000003_add_transport_activity_rates_and_costing',1),(39,'2026_12_20_000001_normalize_lead_type_values',1),(40,'2026_12_22_000001_create_ai_usage_logs_table',1),(41,'2026_12_22_000002_create_ai_document_jobs_table',1),(42,'2026_12_22_000003_create_ai_business_card_scans_table',1);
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
INSERT INTO `number_sequences` VALUES ('01a29bc7-f7ff-78d9-bd39-98390e04ba76','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','lead','2026-27','JT/LD/26-27/',1,4,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f802-7fc6-9831-882926f981e2','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','quotation','2026-27','JT/QT/26-27/',1,4,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f806-7dba-8ada-012ad2aedf32','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','booking','2026-27','JT/BK/26-27/',1,4,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f80a-76e5-aa58-6b63e31791ad','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','invoice','2026-27','JT/INV/26-27/',1,4,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f80d-7106-8792-f43b321528a4','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','receipt','2026-27','JT/RCP/26-27/',1,4,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f810-73db-a8cc-0dcac2a4064c','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','voucher','2026-27','JT/VCH/26-27/',1,4,'2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `permissions` VALUES ('01a29bc7-ed9a-708f-ab37-99b5d373ae5e','dashboard','view','own','View dashboard (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ed9d-7200-8c99-b218f483d2a6','dashboard','view','team','View dashboard (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ed9f-7f06-af3a-4273b524527a','dashboard','view','all','View dashboard (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eda2-7989-84d1-6a45166d1e34','dashboard','create','own','Create dashboard (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eda4-7558-ae88-0c952cfbf6c4','dashboard','create','team','Create dashboard (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eda5-7f9d-8774-25497972a8a0','dashboard','create','all','Create dashboard (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eda8-7841-b9e0-2dc771cf153e','dashboard','edit','own','Edit dashboard (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edaa-79c2-8b0f-86fc952a4574','dashboard','edit','team','Edit dashboard (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edac-7628-ad13-830f9bbd085a','dashboard','edit','all','Edit dashboard (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edae-742d-b634-612d2c16297a','dashboard','assign','own','Assign dashboard (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edb0-7aa7-b42f-9b4930e8b2b5','dashboard','assign','team','Assign dashboard (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edb2-777c-8b73-0fd28c6c5197','dashboard','assign','all','Assign dashboard (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edb4-7210-a16c-d46004bfd591','dashboard','approve','own','Approve dashboard (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edb6-7672-886d-23bc442879ec','dashboard','approve','team','Approve dashboard (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edb8-7620-ba66-837cf747935f','dashboard','approve','all','Approve dashboard (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edb9-7f0e-b7e2-390be385b15b','dashboard','post','own','Post dashboard (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edbb-7b99-9c3e-ac6f355e89ea','dashboard','post','team','Post dashboard (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edbe-74a3-ab60-840c2b701237','dashboard','post','all','Post dashboard (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edc0-7266-8188-610a052e4d70','dashboard','cancel','own','Cancel dashboard (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edc1-7d78-919e-8d85b86cec76','dashboard','cancel','team','Cancel dashboard (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edc4-7256-97b5-cf2b118e6196','dashboard','cancel','all','Cancel dashboard (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edc6-7a93-b6c3-e050f5fc8cff','dashboard','export','own','Export dashboard (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edc8-7737-ad2a-6abd80d82990','dashboard','export','team','Export dashboard (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edca-78e9-9742-bce99f7ddba9','dashboard','export','all','Export dashboard (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edcc-7d02-96cc-142f30e200c0','dashboard','administer','own','Administer dashboard (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edce-77d2-b88b-5c4a124523b5','dashboard','administer','team','Administer dashboard (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edd0-71e3-93c0-d941d17643fe','dashboard','administer','all','Administer dashboard (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edd2-7ee5-867d-27cedea3db20','dashboard','reveal','own','Reveal dashboard (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edd4-7eed-8714-c1ddbc864419','dashboard','reveal','team','Reveal dashboard (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edd6-7a9b-93ce-efbf5dd7397c','dashboard','reveal','all','Reveal dashboard (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edd8-7e93-b091-b8e877b0ee10','users','view','own','View users (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eddb-70b4-b7b1-35406ecca3f8','users','view','team','View users (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eddc-79fb-92b6-34a1c65c5e38','users','view','all','View users (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edde-72d9-b94f-8fbff3b68bc8','users','create','own','Create users (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ede0-7b0a-a17e-09e96118360f','users','create','team','Create users (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ede2-77a9-98a3-ffc58a7d3ab9','users','create','all','Create users (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ede4-71b2-be6c-237ee2e5c756','users','edit','own','Edit users (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ede5-7dca-bc20-3563748bd249','users','edit','team','Edit users (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ede8-73fb-8de6-a206b6b45d1f','users','edit','all','Edit users (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ede9-7fca-a578-5ed79cfbc53b','users','assign','own','Assign users (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edeb-78b8-9f0f-3fa33c276533','users','assign','team','Assign users (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eded-7c04-a2d7-0bb300c64e5d','users','assign','all','Assign users (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edf0-71d7-a6fb-8070a026ce82','users','approve','own','Approve users (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edf1-7d4f-b62a-4ba7f3446f8f','users','approve','team','Approve users (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edf3-7aac-81d4-6a0fa73a2583','users','approve','all','Approve users (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edf6-7116-a425-e1306c76bf69','users','post','own','Post users (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edf7-7c97-9a7f-e564dd7a6c5a','users','post','team','Post users (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edf9-7570-b554-6e38f623fe9b','users','post','all','Post users (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edfb-7fdf-ad95-0c142f711ca7','users','cancel','own','Cancel users (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edfe-7287-aebc-6e647a7435e5','users','cancel','team','Cancel users (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-edff-7dbe-8020-ac7b9f7b8653','users','cancel','all','Cancel users (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee01-7a5a-ad5c-187850ebd615','users','export','own','Export users (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee03-7ffb-872a-a89ded1568e6','users','export','team','Export users (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee05-7aa3-91e9-3a97d6413aa6','users','export','all','Export users (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee07-7947-8852-0bd29684185c','users','administer','own','Administer users (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee09-7ed0-bcfc-fed2125f43c9','users','administer','team','Administer users (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee0b-7e62-ae68-c145c58e3c29','users','administer','all','Administer users (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee0d-7851-a068-b150c6cd3293','users','reveal','own','Reveal users (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee0f-7266-8aea-0734987f877a','users','reveal','team','Reveal users (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee11-7d1a-92ef-c7a1f1fdc46f','users','reveal','all','Reveal users (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee13-797c-84ae-6f677f6ef126','roles','view','own','View roles (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee15-7400-9897-23a6988d8a0d','roles','view','team','View roles (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee17-746e-bff2-29af0b9c5433','roles','view','all','View roles (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee19-77ce-8f20-af0eac64e37d','roles','create','own','Create roles (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee1b-7208-92bd-3ebebf18e74c','roles','create','team','Create roles (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee1c-7b4f-a9e2-c4cd390083f8','roles','create','all','Create roles (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee1f-75e3-a2ab-760bbacd3689','roles','edit','own','Edit roles (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee21-7970-8612-0cc58bc36e95','roles','edit','team','Edit roles (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee23-7506-9fce-d466af1219e5','roles','edit','all','Edit roles (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee25-781c-9799-b65c99793d86','roles','assign','own','Assign roles (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee27-79ef-916e-95d1541b4a6e','roles','assign','team','Assign roles (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee29-77ae-93a3-399275d70635','roles','assign','all','Assign roles (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee2b-76ed-a4f2-43bc17a2cf46','roles','approve','own','Approve roles (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee2e-70b8-8849-5ec8bdbba1ad','roles','approve','team','Approve roles (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee2f-7c2d-b594-9f6fc97ea5be','roles','approve','all','Approve roles (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee31-75ba-8025-359cf2de9d4e','roles','post','own','Post roles (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee33-7876-8be5-477d595faa3a','roles','post','team','Post roles (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee35-7553-95d0-b73d2423ed23','roles','post','all','Post roles (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee36-7fe3-9784-7378c5556b65','roles','cancel','own','Cancel roles (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee38-7778-9311-67714fc10559','roles','cancel','team','Cancel roles (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee3a-7c10-9c41-d62062fb3a10','roles','cancel','all','Cancel roles (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee3c-7ae1-84bc-8c95d5b3c681','roles','export','own','Export roles (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee3e-75c6-9cfc-bab777065712','roles','export','team','Export roles (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee3f-7ff3-80f8-2edc3dd3313c','roles','export','all','Export roles (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee42-734f-aa73-d3b5090fb970','roles','administer','own','Administer roles (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee43-7d70-8c43-a20e219a0dff','roles','administer','team','Administer roles (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee45-776c-9c88-884d1a5ff36a','roles','administer','all','Administer roles (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee47-7385-a1e8-9ebb92f33b33','roles','reveal','own','Reveal roles (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee49-7b3b-8bde-6d392d2428f3','roles','reveal','team','Reveal roles (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee4b-7e28-8345-8e2694e4c5b6','roles','reveal','all','Reveal roles (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee4e-702d-a2a0-b07d7ee30144','permissions','view','own','View permissions (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee50-7b78-8c23-1762d43b3845','permissions','view','team','View permissions (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee52-79c6-9359-127a4a680801','permissions','view','all','View permissions (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee54-7431-af08-d6cc4824ffb1','permissions','create','own','Create permissions (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee56-7c08-8ee0-b44fa01ad2c2','permissions','create','team','Create permissions (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee58-7a97-aea5-856dca0da26d','permissions','create','all','Create permissions (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee5a-7672-bea4-b1ce05a967df','permissions','edit','own','Edit permissions (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee5c-7589-90af-28e1ff4a8fc8','permissions','edit','team','Edit permissions (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee5e-7368-8ab6-83b0f3108375','permissions','edit','all','Edit permissions (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee5f-7cd4-943c-a5098c4049f0','permissions','assign','own','Assign permissions (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee61-7614-a91a-8bec0b51273e','permissions','assign','team','Assign permissions (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee63-74d9-8cc3-e744c6c19649','permissions','assign','all','Assign permissions (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee65-729b-b89b-af65f30dddf4','permissions','approve','own','Approve permissions (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee66-7d68-b19a-1c5da89dad60','permissions','approve','team','Approve permissions (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee68-7533-b904-3764790e83d1','permissions','approve','all','Approve permissions (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee6a-7312-b83f-208807a67039','permissions','post','own','Post permissions (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee6c-7414-8b4e-c4a624765e63','permissions','post','team','Post permissions (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee6d-7ed0-a888-1b1a6f089a90','permissions','post','all','Post permissions (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee6f-7753-bb6b-9f95427377b9','permissions','cancel','own','Cancel permissions (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee71-77f3-b7d3-76df0bd8b22f','permissions','cancel','team','Cancel permissions (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee73-7d81-8372-78df5c69285e','permissions','cancel','all','Cancel permissions (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee76-70f5-be31-ae0988a083b8','permissions','export','own','Export permissions (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee78-7106-9aaf-e1015b8bf51d','permissions','export','team','Export permissions (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee7a-7441-bcf7-16cbd525b1b5','permissions','export','all','Export permissions (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee7c-7506-aee0-884464cfb1d6','permissions','administer','own','Administer permissions (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee7d-7f9d-88c3-e4a04f47cf65','permissions','administer','team','Administer permissions (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee80-764d-b167-22ebb973c4e9','permissions','administer','all','Administer permissions (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee82-750e-9101-b55d77bee61c','permissions','reveal','own','Reveal permissions (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee83-7cf9-a058-86fd4d228d4c','permissions','reveal','team','Reveal permissions (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee85-768f-b6f9-01103ddc0a9b','permissions','reveal','all','Reveal permissions (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee87-7ad4-94b8-d509882bd2ab','company','view','own','View company (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee89-7449-a62d-e3517bdddc80','company','view','team','View company (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee8a-7ca3-a451-5a49e240aac4','company','view','all','View company (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee8c-7835-ae56-b53a6bdc4ce6','company','create','own','Create company (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee8e-7c41-a5da-9ca8c98e65ac','company','create','team','Create company (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee90-778d-9299-6ea5bcfa28e7','company','create','all','Create company (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee92-70ed-b6be-5bed2905e682','company','edit','own','Edit company (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee93-7dce-9959-514ff7ffb094','company','edit','team','Edit company (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee95-7d16-a47e-6ae304cccfd6','company','edit','all','Edit company (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee97-7553-9b78-89839e87d88f','company','assign','own','Assign company (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee98-7f22-88e6-a6bdcd2040e9','company','assign','team','Assign company (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee9b-73b6-911a-595550ad3aad','company','assign','all','Assign company (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee9d-7e83-a4a9-fe6bd8693488','company','approve','own','Approve company (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-ee9f-7e39-8a91-1eb88f92ab47','company','approve','team','Approve company (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eea2-71c2-b397-0b38acdc3e6c','company','approve','all','Approve company (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eea4-76dd-b2b0-340b3f7268ae','company','post','own','Post company (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eea6-7283-a115-ecb0c02465e5','company','post','team','Post company (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eea7-7bf3-acf6-1ccd408d4395','company','post','all','Post company (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eeaa-7631-829c-7ea7ebfe70bb','company','cancel','own','Cancel company (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eeac-74bc-81c0-895f57b12377','company','cancel','team','Cancel company (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eeae-7ae1-966e-b3c75e1f622c','company','cancel','all','Cancel company (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eeb1-733b-8dc6-14d80475485f','company','export','own','Export company (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eeb3-7220-aee6-394c4f505d4c','company','export','team','Export company (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eeb4-7f58-89f8-49223fb97b67','company','export','all','Export company (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eeb6-7fae-aa03-c3f241e87884','company','administer','own','Administer company (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eeba-7420-94df-4460fef79a0f','company','administer','team','Administer company (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eebc-71c6-acaa-1395c8708e77','company','administer','all','Administer company (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eebe-7649-9974-6cf73ddfa212','company','reveal','own','Reveal company (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eec0-7c20-87c9-9d9296eedfe5','company','reveal','team','Reveal company (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eec2-7b2f-bbf4-abc57b188467','company','reveal','all','Reveal company (all)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eec4-7cb4-89e1-1127bf909732','numbering','view','own','View numbering (own)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eec7-768f-ba49-c16a0c3bed10','numbering','view','team','View numbering (team)','2026-12-21 21:55:00','2026-12-21 21:55:00'),('01a29bc7-eec9-7656-99dc-83e8de4a5102','numbering','view','all','View numbering (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eeca-7feb-89fc-c97ebf4ca408','numbering','create','own','Create numbering (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eece-70c4-8cbc-baf4d7f961c7','numbering','create','team','Create numbering (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eed0-794b-a594-d07cdd831557','numbering','create','all','Create numbering (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eed2-7f2b-bcd2-733256db0157','numbering','edit','own','Edit numbering (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eed5-7deb-a396-0e26459eb759','numbering','edit','team','Edit numbering (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eed8-72f1-9eb0-9d0030614a71','numbering','edit','all','Edit numbering (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eedb-763d-9a57-83f08b1064d4','numbering','assign','own','Assign numbering (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eedd-7cf5-82b2-77e15f4613ed','numbering','assign','team','Assign numbering (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eedf-7cb0-aebe-6eed24ef072f','numbering','assign','all','Assign numbering (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eee2-7f1a-9e4d-aece8957f2c1','numbering','approve','own','Approve numbering (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eee4-7dae-be63-bd1f04cfff56','numbering','approve','team','Approve numbering (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eee6-78b0-8755-f80bd4fd9df2','numbering','approve','all','Approve numbering (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eee9-77ca-af7b-9d0ecebb7199','numbering','post','own','Post numbering (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eeeb-7d4b-9b83-845f1a5ddf44','numbering','post','team','Post numbering (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eeed-7b7c-86ee-94240de6786b','numbering','post','all','Post numbering (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eef0-77ba-a603-cc12c69c2d87','numbering','cancel','own','Cancel numbering (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eef2-786e-a70f-89f7357cbb0f','numbering','cancel','team','Cancel numbering (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eef4-739d-b848-5a30198f3ecf','numbering','cancel','all','Cancel numbering (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eef6-7d26-89ad-4ee6d8ef0373','numbering','export','own','Export numbering (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eef9-7672-b60e-1193c0a66c7a','numbering','export','team','Export numbering (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eefb-7218-84f9-1ce6b006f0c8','numbering','export','all','Export numbering (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eefd-77eb-8ff0-097ad9b5e581','numbering','administer','own','Administer numbering (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eeff-7bc6-976c-276c68844b64','numbering','administer','team','Administer numbering (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef01-7662-a8a8-4c99362986e7','numbering','administer','all','Administer numbering (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef03-79f3-888a-4850e17e9171','numbering','reveal','own','Reveal numbering (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef06-74d9-be5f-a61aa4d887e3','numbering','reveal','team','Reveal numbering (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef08-734b-baa8-9586fbc6f22a','numbering','reveal','all','Reveal numbering (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef0a-757c-b476-33c4b091f493','approval_limits','view','own','View approval_limits (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef0c-7deb-9463-4e63792f7c84','approval_limits','view','team','View approval_limits (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef0e-7d33-b397-256404ec118d','approval_limits','view','all','View approval_limits (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef10-7a41-b4d6-a5780c59124e','approval_limits','create','own','Create approval_limits (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef13-7753-985c-4a2c7500737f','approval_limits','create','team','Create approval_limits (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef15-7bfb-9efe-0cda7cb92d2a','approval_limits','create','all','Create approval_limits (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef17-7760-8f8b-f7e6079c6a00','approval_limits','edit','own','Edit approval_limits (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef1a-7116-ad03-82de853b9c78','approval_limits','edit','team','Edit approval_limits (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef1c-7497-83b6-4595843ec795','approval_limits','edit','all','Edit approval_limits (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef1d-7ea7-9389-3affe4abda6b','approval_limits','assign','own','Assign approval_limits (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef20-7922-80d8-d0374d19d629','approval_limits','assign','team','Assign approval_limits (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef23-7185-a2b4-b83b80aadc4f','approval_limits','assign','all','Assign approval_limits (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef24-7d9d-914b-ab41bbd21e4f','approval_limits','approve','own','Approve approval_limits (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef27-72b8-a061-8edb48077ea0','approval_limits','approve','team','Approve approval_limits (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef29-74d0-85d9-41887be3901f','approval_limits','approve','all','Approve approval_limits (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef2a-7f37-b3ef-fd55e8f52c80','approval_limits','post','own','Post approval_limits (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef2d-7020-bb97-0e0b76720289','approval_limits','post','team','Post approval_limits (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef2f-7c97-b7f3-0c2f96781999','approval_limits','post','all','Post approval_limits (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef31-7c8b-ad57-24ba556dfca0','approval_limits','cancel','own','Cancel approval_limits (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef33-7d85-9908-a4e0c58ae8e5','approval_limits','cancel','team','Cancel approval_limits (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef36-75f3-866e-edfab3109d9d','approval_limits','cancel','all','Cancel approval_limits (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef38-735c-a9c1-cbd0f3939e81','approval_limits','export','own','Export approval_limits (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef39-7e93-baab-b75af3856313','approval_limits','export','team','Export approval_limits (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef3c-75ba-a358-b2d3b77cb500','approval_limits','export','all','Export approval_limits (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef3e-733f-ab2e-87e8cc9167b0','approval_limits','administer','own','Administer approval_limits (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef3f-7e8b-bf2e-03463138c0ca','approval_limits','administer','team','Administer approval_limits (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef41-7d47-8578-524cfbf67458','approval_limits','administer','all','Administer approval_limits (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef44-7a41-9bc7-12178a283781','approval_limits','reveal','own','Reveal approval_limits (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef46-7d2b-a9dd-88fd6a9a6c85','approval_limits','reveal','team','Reveal approval_limits (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef49-71d7-bdb9-ad9003c796db','approval_limits','reveal','all','Reveal approval_limits (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef4c-7702-9053-2989d04c9315','audit_logs','view','own','View audit_logs (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef4e-7683-b872-150c0b06bc8c','audit_logs','view','team','View audit_logs (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef51-707a-9a83-797218ce4096','audit_logs','view','all','View audit_logs (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef53-7c62-8ad5-a9de502f049c','audit_logs','create','own','Create audit_logs (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef55-7aa7-a15e-9a8da1c473e6','audit_logs','create','team','Create audit_logs (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef58-7599-b4d1-eca6b9cff828','audit_logs','create','all','Create audit_logs (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef5a-78cc-a3e0-27c5168a1502','audit_logs','edit','own','Edit audit_logs (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef5c-73df-8c76-95c1863460cc','audit_logs','edit','team','Edit audit_logs (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef5e-7f6c-8d63-e938cca6b6a7','audit_logs','edit','all','Edit audit_logs (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef61-7641-a601-1443bc492481','audit_logs','assign','own','Assign audit_logs (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef63-7302-a6df-a00b7d8492d7','audit_logs','assign','team','Assign audit_logs (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef65-776c-8885-ed2dc5f0c2e0','audit_logs','assign','all','Assign audit_logs (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef67-7df7-b589-94fada61a761','audit_logs','approve','own','Approve audit_logs (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef69-7c24-a9af-ae6a7fc81670','audit_logs','approve','team','Approve audit_logs (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef6b-7ea3-939e-8016051605df','audit_logs','approve','all','Approve audit_logs (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef6e-7445-92e2-c0a233ad88dc','audit_logs','post','own','Post audit_logs (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef6f-7e97-a777-e2949fd844e5','audit_logs','post','team','Post audit_logs (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef71-77c6-87c2-4ffc49c180ff','audit_logs','post','all','Post audit_logs (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef73-7c35-90be-98584df75090','audit_logs','cancel','own','Cancel audit_logs (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef75-7fba-8a9b-2873710c9a21','audit_logs','cancel','team','Cancel audit_logs (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef77-7a04-ae4e-e393a780bfe0','audit_logs','cancel','all','Cancel audit_logs (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef79-79f7-a54b-fa1a60cdab1f','audit_logs','export','own','Export audit_logs (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef7c-789b-8da9-ac333c8691f0','audit_logs','export','team','Export audit_logs (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef7e-749f-9f4e-2e3f1814f8f1','audit_logs','export','all','Export audit_logs (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef80-72ac-be79-533b14dacb42','audit_logs','administer','own','Administer audit_logs (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef82-79ef-ad3a-be3c0616978e','audit_logs','administer','team','Administer audit_logs (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef84-788b-a414-350e23319511','audit_logs','administer','all','Administer audit_logs (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef86-729b-978a-f9dd1994f630','audit_logs','reveal','own','Reveal audit_logs (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef89-752b-a07e-8fb49b186d84','audit_logs','reveal','team','Reveal audit_logs (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef8b-79ce-8bab-43e992c9c2d6','audit_logs','reveal','all','Reveal audit_logs (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef8d-76cc-bd59-d3a8b49e36a9','system_health','view','own','View system_health (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef90-711e-9db5-3143a5021fe6','system_health','view','team','View system_health (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef92-7249-83f5-d5b6a39a0404','system_health','view','all','View system_health (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef93-7e1c-9244-061e4a9b1121','system_health','create','own','Create system_health (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef96-7360-bc28-1ee7ad6ff658','system_health','create','team','Create system_health (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef98-7218-9745-c67cc04e6ace','system_health','create','all','Create system_health (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef99-7c04-9531-3b1d049eba2c','system_health','edit','own','Edit system_health (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef9b-7574-ad21-9e8fbd778137','system_health','edit','team','Edit system_health (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef9d-7be7-bfb4-5c1d81a4172b','system_health','edit','all','Edit system_health (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-ef9f-764d-892b-3aa2f8d10af6','system_health','assign','own','Assign system_health (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efa1-710a-928d-cd77c2c68f14','system_health','assign','team','Assign system_health (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efa3-7200-b9d7-313fdb94fba0','system_health','assign','all','Assign system_health (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efa5-7df7-8859-8adbf0e44836','system_health','approve','own','Approve system_health (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efa8-76e1-a95e-1f7e14bf158b','system_health','approve','team','Approve system_health (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efac-7dae-afe6-8bc7ec7a7774','system_health','approve','all','Approve system_health (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efaf-7f68-8eb9-6719363006c1','system_health','post','own','Post system_health (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efb3-788b-ba74-7a2578eb9e52','system_health','post','team','Post system_health (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efb6-7fca-8a4e-f5d5fc50d963','system_health','post','all','Post system_health (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efb9-7b3b-bcbe-ae9fd0528009','system_health','cancel','own','Cancel system_health (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efbc-77eb-bf2a-ff7403743f2a','system_health','cancel','team','Cancel system_health (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efbe-7e6e-8e87-e3d3efd4c13e','system_health','cancel','all','Cancel system_health (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efc1-7451-8fc4-2698984a6e53','system_health','export','own','Export system_health (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efc3-7b22-86a9-24896e7dc8ab','system_health','export','team','Export system_health (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efc6-7bae-90bb-dbf644bf2109','system_health','export','all','Export system_health (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efc9-7764-b61e-8de6440d4290','system_health','administer','own','Administer system_health (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efcc-7414-a417-80027088df10','system_health','administer','team','Administer system_health (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efd0-7849-a1f7-c36e668e9a75','system_health','administer','all','Administer system_health (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efd4-790e-9cea-d3ccf5246d56','system_health','reveal','own','Reveal system_health (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efd7-7fc6-ac0d-42ffc901b664','system_health','reveal','team','Reveal system_health (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efda-7297-8268-4eff736e5e8e','system_health','reveal','all','Reveal system_health (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efdc-7c14-8571-4db0079e20ee','files','view','own','View files (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efdf-7ac8-af95-cf4774ce9016','files','view','team','View files (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efe1-7b2f-a8bb-9f8240a6c24d','files','view','all','View files (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efe4-7024-9d14-33b39fa04f94','files','create','own','Create files (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efe6-775c-bac6-4a400570c9f8','files','create','team','Create files (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efe9-705e-9827-171c41113ce5','files','create','all','Create files (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efea-7cf9-a05d-5740e65e1b53','files','edit','own','Edit files (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efec-780c-884f-b71a661f486f','files','edit','team','Edit files (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-efee-715c-bee0-0456ad07b7c3','files','edit','all','Edit files (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eff0-74c0-bdff-3eb405f7539a','files','assign','own','Assign files (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eff2-73be-8bbd-0b1c14c97f27','files','assign','team','Assign files (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eff6-7e83-a75f-dde39b2132ea','files','assign','all','Assign files (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-eff9-76ed-91ff-7d1e8d2d3c0f','files','approve','own','Approve files (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-effb-7b8d-aa67-600dc409055b','files','approve','team','Approve files (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-effd-7d99-97d9-ec17038ff72d','files','approve','all','Approve files (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f001-708b-9bbf-d0f0cbddddeb','files','post','own','Post files (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f003-7218-90d7-95c59e1941ea','files','post','team','Post files (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f005-7cd4-ab94-d8f109a3d0dd','files','post','all','Post files (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f007-7c6a-9851-517cda365fa0','files','cancel','own','Cancel files (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f00a-726a-b334-e7f5b594c2a4','files','cancel','team','Cancel files (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f00c-79b2-8777-955b1d45dc0b','files','cancel','all','Cancel files (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f00e-7b4f-a666-4e5a3adfe8c3','files','export','own','Export files (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f010-77a1-81e3-fac7be4a73ce','files','export','team','Export files (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f012-75ca-968f-d09b828914ce','files','export','all','Export files (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f014-7a62-82f2-0e6eb961b238','files','administer','own','Administer files (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f016-7943-a887-7aa98a425864','files','administer','team','Administer files (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f018-78c8-930e-1a0e933e412a','files','administer','all','Administer files (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f01a-7eed-95ef-0563a2fe3a2d','files','reveal','own','Reveal files (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f01c-7fca-a41c-7abc845513bf','files','reveal','team','Reveal files (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f01f-7462-a9e9-c3467facf4bf','files','reveal','all','Reveal files (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f021-7d43-bfcb-51ea97948845','leads','view','own','View leads (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f023-7e0c-9414-16ef413fc34e','leads','view','team','View leads (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f025-7ad9-b6b5-cedb93c918e3','leads','view','all','View leads (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f027-79eb-8289-a11eeffab792','leads','create','own','Create leads (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f02a-7239-a5e7-18a8a9d333db','leads','create','team','Create leads (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f02c-7008-9dc8-8c7ff7aa2a75','leads','create','all','Create leads (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f02e-7014-a7b4-24e0128d5265','leads','edit','own','Edit leads (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f030-71ef-8067-dbc74fb5d8c1','leads','edit','team','Edit leads (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f031-7f8d-93e2-2442fc923362','leads','edit','all','Edit leads (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f033-7c49-aefa-dd16340b7a3c','leads','assign','own','Assign leads (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f036-757c-ad23-dead8c27d5dd','leads','assign','team','Assign leads (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f038-751a-9bce-2e6b9d7d97f5','leads','assign','all','Assign leads (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f03a-7256-972a-d62c1fc8668b','leads','approve','own','Approve leads (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f03c-713f-bbba-2e9b720429ff','leads','approve','team','Approve leads (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f03e-71b2-a903-0e6886452b0e','leads','approve','all','Approve leads (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f040-7008-9725-5ee13e6f1e9f','leads','post','own','Post leads (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f041-7a3d-8a79-397d051606f5','leads','post','team','Post leads (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f043-7a97-95a4-310d4dc14980','leads','post','all','Post leads (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f045-77be-a07d-5f6c8cf0ed58','leads','cancel','own','Cancel leads (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f047-71fb-9742-96839333c520','leads','cancel','team','Cancel leads (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f048-7bfb-b154-831705db0ad7','leads','cancel','all','Cancel leads (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f04a-7a49-b529-2ba776f3c73a','leads','export','own','Export leads (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f04c-73fb-8255-ce2bd7c04653','leads','export','team','Export leads (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f04d-7e1c-923f-f4a60e6d5a47','leads','export','all','Export leads (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f04f-76c8-a2bd-96e6d018bdf5','leads','administer','own','Administer leads (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f051-74c8-bfe4-4deba91bc724','leads','administer','team','Administer leads (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f055-7e2d-a94f-ccc29750cb6b','leads','administer','all','Administer leads (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f058-7424-bb8e-69934dc395d0','leads','reveal','own','Reveal leads (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f05a-74ed-a172-898ac6383e5f','leads','reveal','team','Reveal leads (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f05c-712b-8dde-16d1f3ee8a3f','leads','reveal','all','Reveal leads (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f05d-7b78-8d27-47720416aec7','quotations','view','own','View quotations (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f05f-7cac-b244-54f4b20b9bd2','quotations','view','team','View quotations (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f061-7b9d-88b7-c80c52272cbe','quotations','view','all','View quotations (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f063-789b-8481-d8dba085b4e1','quotations','create','own','Create quotations (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f065-7493-adca-54d29572f1aa','quotations','create','team','Create quotations (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f067-7526-961b-a85476517341','quotations','create','all','Create quotations (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f068-7ea7-b2fe-3e8f6eb80d13','quotations','edit','own','Edit quotations (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f06a-778d-ad68-7e6728288e77','quotations','edit','team','Edit quotations (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f06c-72fd-8c2f-2d2084e7c143','quotations','edit','all','Edit quotations (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f06e-72e5-9ebd-2be792b97032','quotations','assign','own','Assign quotations (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f06f-7f78-823a-4e275b26d6c3','quotations','assign','team','Assign quotations (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f071-7db2-ae78-f9cb8dc2ca75','quotations','assign','all','Assign quotations (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f073-7e56-aaa7-e405b4a2f83f','quotations','approve','own','Approve quotations (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f075-7f68-a2ba-5e3716e44a83','quotations','approve','team','Approve quotations (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f077-7e28-8769-9d7cf2eb7358','quotations','approve','all','Approve quotations (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f079-76e5-b96a-1a4b6fe75aab','quotations','post','own','Post quotations (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f07b-7872-8a64-5a01cad7fc3c','quotations','post','team','Post quotations (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f07d-7502-9c55-84b785bfb51f','quotations','post','all','Post quotations (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f07e-7e51-9824-1fc8cb08c0a9','quotations','cancel','own','Cancel quotations (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f080-7a45-8aac-57af479d7351','quotations','cancel','team','Cancel quotations (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f082-7bbe-8f11-bf702f002bf7','quotations','cancel','all','Cancel quotations (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f086-7435-a614-ab80fd1055f3','quotations','export','own','Export quotations (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f088-72ed-bcb9-629d4ba52219','quotations','export','team','Export quotations (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f08a-73a5-833f-c2020e8e0420','quotations','export','all','Export quotations (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f08c-70b0-9646-f79fe7c24ec9','quotations','administer','own','Administer quotations (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f08d-7c56-9b0d-ff8e39232132','quotations','administer','team','Administer quotations (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f08f-7b95-8711-b7bcc3572027','quotations','administer','all','Administer quotations (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f092-7306-a1b4-0dd64ad3be73','quotations','reveal','own','Reveal quotations (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f094-7133-9c93-7f14380093a3','quotations','reveal','team','Reveal quotations (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f095-7aed-add0-140186296c1f','quotations','reveal','all','Reveal quotations (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f098-7cf5-adca-b2c5689b45d4','bookings','view','own','View bookings (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f09b-7083-8c8b-a7ffc851e9c0','bookings','view','team','View bookings (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f09c-7cd0-a509-240158813164','bookings','view','all','View bookings (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f09e-7e1c-9e97-0297a8f91dd1','bookings','create','own','Create bookings (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0a0-7fae-ba49-449fcaf1c24f','bookings','create','team','Create bookings (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0a2-7c66-9b39-76b210a7f5be','bookings','create','all','Create bookings (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0a4-7f02-a513-ba57a2948b4e','bookings','edit','own','Edit bookings (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0a6-7e49-b18a-de19f4080b79','bookings','edit','team','Edit bookings (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0a8-791e-b6f4-3b28640051df','bookings','edit','all','Edit bookings (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0aa-752f-8c62-42ab2f875baf','bookings','assign','own','Assign bookings (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0ac-7a56-ab3c-c9a21bebc523','bookings','assign','team','Assign bookings (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0ae-7ea7-9e1b-b8eb43652be5','bookings','assign','all','Assign bookings (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0b0-7b1e-98d1-8dac03b41b17','bookings','approve','own','Approve bookings (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0b2-7d26-b090-b4a263ee71ae','bookings','approve','team','Approve bookings (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0b5-73c6-a0f2-7d5857404cce','bookings','approve','all','Approve bookings (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0b7-72e5-912e-09bf791721ca','bookings','post','own','Post bookings (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0b9-77e7-84ea-5e89ee53556b','bookings','post','team','Post bookings (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0bb-7a5a-b119-d9cf7c17d2ac','bookings','post','all','Post bookings (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0bd-77a5-8f4e-b36d8fadb513','bookings','cancel','own','Cancel bookings (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0bf-712b-8850-53aa57cc5aa7','bookings','cancel','team','Cancel bookings (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0c1-7574-b5db-87f48da6478d','bookings','cancel','all','Cancel bookings (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0c3-71d2-b44f-13fc34b6ad92','bookings','export','own','Export bookings (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0c4-7cc8-b023-4150ad34ea5b','bookings','export','team','Export bookings (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0c6-74b8-9042-bd95be617df2','bookings','export','all','Export bookings (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0c8-7533-b98f-4404225b24d6','bookings','administer','own','Administer bookings (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0ca-70f5-b385-f8f628ef677d','bookings','administer','team','Administer bookings (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0cb-7d3b-a65e-e9d6eac5974d','bookings','administer','all','Administer bookings (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0cd-7eb8-b04f-865d2ae6442d','bookings','reveal','own','Reveal bookings (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0d0-7ae1-88d5-90d05007bf22','bookings','reveal','team','Reveal bookings (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0d2-7da1-acd2-582989443e66','bookings','reveal','all','Reveal bookings (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0d5-7589-8902-79bafc6f2898','invoices','view','own','View invoices (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0d8-700c-98da-2277dce52192','invoices','view','team','View invoices (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0da-7778-b58e-0db753bbea04','invoices','view','all','View invoices (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0dc-7c87-bf97-e2ca756ef7a9','invoices','create','own','Create invoices (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0de-7deb-9b67-ae1a79a12dab','invoices','create','team','Create invoices (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0e1-710a-a32e-fc12129ef59b','invoices','create','all','Create invoices (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0e3-7466-bdc6-591c263cd97e','invoices','edit','own','Edit invoices (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0e5-7d81-9bfc-5902d8eb17b0','invoices','edit','team','Edit invoices (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0e8-70e5-8cbc-3aabcab6cff4','invoices','edit','all','Edit invoices (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0ea-7185-9b0e-624c71676e4f','invoices','assign','own','Assign invoices (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0ec-7368-a626-9e95e9ba541f','invoices','assign','team','Assign invoices (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0ee-77a9-8d9f-f215d60332ad','invoices','assign','all','Assign invoices (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0f0-79a5-a8a5-c37914badcb3','invoices','approve','own','Approve invoices (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0f2-7e04-b9b3-7b6ff7e6d054','invoices','approve','team','Approve invoices (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0f5-748f-9e93-2851c72c4123','invoices','approve','all','Approve invoices (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0f7-7acc-9a5d-fb41a439f01b','invoices','post','own','Post invoices (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0f9-7e41-be59-378a6872b0f3','invoices','post','team','Post invoices (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0fc-7451-b7f3-1de668f5b21f','invoices','post','all','Post invoices (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f0fe-7102-a5dc-e977c8463f6f','invoices','cancel','own','Cancel invoices (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f100-771e-941e-05811db377a0','invoices','cancel','team','Cancel invoices (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f102-7e31-8ab3-de69f61e6d59','invoices','cancel','all','Cancel invoices (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f104-7e41-b1b7-402aa3d6807c','invoices','export','own','Export invoices (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f107-7337-b3a0-374f37054c63','invoices','export','team','Export invoices (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f10a-7087-a5e2-80135e875ee8','invoices','export','all','Export invoices (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f10c-7333-abda-206caf0d03e5','invoices','administer','own','Administer invoices (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f10f-70cc-99a3-b7680a1bb919','invoices','administer','team','Administer invoices (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f111-7845-89a9-496da1bb06a3','invoices','administer','all','Administer invoices (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f113-7b53-839f-2882692b1ea4','invoices','reveal','own','Reveal invoices (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f116-765a-908d-4b82fa5dd423','invoices','reveal','team','Reveal invoices (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f118-7a83-a1f9-f8be7bbe4a19','invoices','reveal','all','Reveal invoices (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f11a-7a39-bb5f-21c3dcf744b1','payments','view','own','View payments (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f11c-7ecc-89ef-5709df09f659','payments','view','team','View payments (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f11f-71c2-ab65-7715384b2c37','payments','view','all','View payments (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f121-73a5-bed3-a47bc58ae765','payments','create','own','Create payments (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f123-7b89-a8de-51054d149dcc','payments','create','team','Create payments (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f126-7160-b197-1d692d1effbb','payments','create','all','Create payments (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f128-72b8-af2a-044a10842222','payments','edit','own','Edit payments (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f12a-779d-8c57-d9bfc82c415e','payments','edit','team','Edit payments (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f12c-7b58-a74d-7768d01ba319','payments','edit','all','Edit payments (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f12e-7cc0-9325-3b8594a0fc36','payments','assign','own','Assign payments (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f131-77ae-a1e4-8d2b3e822323','payments','assign','team','Assign payments (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f133-7eed-8b7e-124bcc7a1d03','payments','assign','all','Assign payments (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f135-7f37-8b9c-b8ab290b2f49','payments','approve','own','Approve payments (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f138-74f1-80e1-ce79f7765710','payments','approve','team','Approve payments (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f13a-7b22-855a-2ff936518288','payments','approve','all','Approve payments (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f13c-7818-8d9e-a3797a87d74d','payments','post','own','Post payments (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f13f-73ba-8724-5be97c2131d6','payments','post','team','Post payments (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f141-7799-977d-34193fb034ea','payments','post','all','Post payments (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f143-79a1-876f-8dad7c151262','payments','cancel','own','Cancel payments (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f146-71ba-a997-20bcdcbe632a','payments','cancel','team','Cancel payments (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f148-7389-9ecf-3537eb4b525c','payments','cancel','all','Cancel payments (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f149-7dce-af49-4f4a22ee65d1','payments','export','own','Export payments (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f14b-7f74-9065-98db12bf963e','payments','export','team','Export payments (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f14e-713f-9b0f-eb9fd22bec22','payments','export','all','Export payments (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f150-7133-bd99-b03ecb9b0aac','payments','administer','own','Administer payments (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f151-7cc0-9d4c-1658e4345954','payments','administer','team','Administer payments (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f154-76a3-90a5-75ff57eb502e','payments','administer','all','Administer payments (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f156-7a9b-9f48-e8af8288356e','payments','reveal','own','Reveal payments (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f158-7639-a0f3-aa6ba416ba4c','payments','reveal','team','Reveal payments (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f15a-7ea3-856b-2d0d3b33dc99','payments','reveal','all','Reveal payments (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f15d-7ac0-a5db-c4699f6e3e77','vouchers','view','own','View vouchers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f15f-78d4-83a9-f688687a1523','vouchers','view','team','View vouchers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f161-7ac0-9f58-cca09d45cab3','vouchers','view','all','View vouchers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f163-7b7c-b036-b929814e4e31','vouchers','create','own','Create vouchers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f165-77ca-b2cb-0f6739914e57','vouchers','create','team','Create vouchers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f167-7b3f-bbf3-b5ffcbcc4fd9','vouchers','create','all','Create vouchers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f16a-72a7-8a05-920ede088ed6','vouchers','edit','own','Edit vouchers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f16c-75ce-b257-eefdbad08e63','vouchers','edit','team','Edit vouchers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f16e-78ed-8350-9030cbfa7c3b','vouchers','edit','all','Edit vouchers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f170-7d3b-81ad-9bcc35b69448','vouchers','assign','own','Assign vouchers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f173-703d-9927-6a0a5f8970b0','vouchers','assign','team','Assign vouchers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f175-70cc-9bf3-54a1b7935829','vouchers','assign','all','Assign vouchers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f177-7662-85a1-a7b243d706cc','vouchers','approve','own','Approve vouchers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f179-7bb6-b28a-4930914ee1ba','vouchers','approve','team','Approve vouchers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f17b-7706-94c9-8ef7cd5767a4','vouchers','approve','all','Approve vouchers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f17d-79df-9ed4-98e484c2dc95','vouchers','post','own','Post vouchers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f17f-7d16-ba62-9dc24d858a51','vouchers','post','team','Post vouchers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f181-77c6-a839-d8a73c5607cd','vouchers','post','all','Post vouchers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f183-7981-abaa-a516dc9c9d5d','vouchers','cancel','own','Cancel vouchers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f186-72f5-94d7-eee1afc458b6','vouchers','cancel','team','Cancel vouchers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f188-73d2-82fa-9f8a548d5c34','vouchers','cancel','all','Cancel vouchers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f18a-7449-ad48-77aef2672d56','vouchers','export','own','Export vouchers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f18c-75f7-9f47-d23f6c8133e5','vouchers','export','team','Export vouchers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f18e-780c-9aeb-aa15eeda08fd','vouchers','export','all','Export vouchers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f190-733b-a0b0-e65353e74b22','vouchers','administer','own','Administer vouchers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f192-7e8b-b12a-2319e8ea4d0b','vouchers','administer','team','Administer vouchers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f195-728f-84e9-7650bbedd4b6','vouchers','administer','all','Administer vouchers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f196-7f3b-8e7f-924b5d416a47','vouchers','reveal','own','Reveal vouchers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f199-7353-8e2c-23f08bb2b206','vouchers','reveal','team','Reveal vouchers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f19b-785a-ae5a-7a432a8b4961','vouchers','reveal','all','Reveal vouchers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f19d-7631-9b91-05058839b4c6','suppliers','view','own','View suppliers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f19f-7a66-931b-3d4185a4494c','suppliers','view','team','View suppliers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1a1-7a31-9b45-47a69b4f8afd','suppliers','view','all','View suppliers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1a3-7b58-bd3e-c454b6a9afbe','suppliers','create','own','Create suppliers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1a5-7b74-b3f6-00bfec333e97','suppliers','create','team','Create suppliers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1a8-7014-89d1-21cf4a24fb09','suppliers','create','all','Create suppliers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1aa-726a-8cc0-ba71baa2f9a8','suppliers','edit','own','Edit suppliers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1ab-7cc8-91c0-2f927f56a9be','suppliers','edit','team','Edit suppliers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1ad-7dd2-8bac-5e20c8118b8b','suppliers','edit','all','Edit suppliers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1af-7fc6-8b99-a4ff2063d8c0','suppliers','assign','own','Assign suppliers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1b2-7435-a191-dfae0d9710e9','suppliers','assign','team','Assign suppliers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1b4-7a83-9c4b-294c65ce9bc4','suppliers','assign','all','Assign suppliers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1b7-7e35-8b02-676ec970c010','suppliers','approve','own','Approve suppliers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1b9-7bd2-b3a5-2178b47211e5','suppliers','approve','team','Approve suppliers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1bb-7fce-ab80-6f62b4c8c8ea','suppliers','approve','all','Approve suppliers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1be-7570-9fd0-257d2d601cd5','suppliers','post','own','Post suppliers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1c0-7418-a125-b1b199c5fc27','suppliers','post','team','Post suppliers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1c2-7ce1-878b-8527ec9899a8','suppliers','post','all','Post suppliers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1c5-74d9-a98a-98757697c887','suppliers','cancel','own','Cancel suppliers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1c7-73a1-83ec-24a6529b4bee','suppliers','cancel','team','Cancel suppliers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1c9-7a3d-96ea-f518a5396599','suppliers','cancel','all','Cancel suppliers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1cb-7dba-a184-28e3212f1ce4','suppliers','export','own','Export suppliers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1cd-7c08-ab70-95694c6afbe1','suppliers','export','team','Export suppliers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1cf-7f60-8c29-d2b8a057c870','suppliers','export','all','Export suppliers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1d2-78f1-86ca-f5e913576ce3','suppliers','administer','own','Administer suppliers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1d4-7814-9d8f-46698666d3b0','suppliers','administer','team','Administer suppliers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1d6-761c-9f85-98db1b8508a4','suppliers','administer','all','Administer suppliers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1d8-7978-8b58-8eceeaed886b','suppliers','reveal','own','Reveal suppliers (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1da-7dd2-a387-fb7901d80087','suppliers','reveal','team','Reveal suppliers (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1dc-7a08-8181-48acaabbec99','suppliers','reveal','all','Reveal suppliers (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1df-7428-936b-89061637e33d','reports','view','own','View reports (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1e1-7dc6-b544-68bac41214d1','reports','view','team','View reports (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1e3-79eb-9828-6ca499b38f90','reports','view','all','View reports (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1e5-7d16-b38f-1df989859b2a','reports','create','own','Create reports (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1e7-7fbe-9fea-01ad6e89d117','reports','create','team','Create reports (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1e9-7a97-9622-30a12798ca62','reports','create','all','Create reports (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1eb-7f12-b28a-00820353ee87','reports','edit','own','Edit reports (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1ee-75be-92b9-5402b09e6cb8','reports','edit','team','Edit reports (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1f0-7849-b68b-807b62d94555','reports','edit','all','Edit reports (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1f2-7999-bd61-98d31a84e1e7','reports','assign','own','Assign reports (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1f4-7d43-8c7f-0eb8f81c6345','reports','assign','team','Assign reports (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1f6-7e24-8a4e-989b458e106f','reports','assign','all','Assign reports (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1f8-767a-8f81-6bf645bce0d7','reports','approve','own','Approve reports (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1fa-7d16-acd7-9f323369059f','reports','approve','team','Approve reports (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1fc-7f02-8c83-76e5ee862609','reports','approve','all','Approve reports (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f1fe-7e66-aeed-cadc66a280d7','reports','post','own','Post reports (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f201-73eb-934e-1c57ab2119c4','reports','post','team','Post reports (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f203-73ef-834b-ff4583f07ab1','reports','post','all','Post reports (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f205-73b2-9a75-b051c637b012','reports','cancel','own','Cancel reports (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f206-7fca-8565-306ec0f5fe2e','reports','cancel','team','Cancel reports (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f209-7a9f-abe7-45fed3a23feb','reports','cancel','all','Cancel reports (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f20c-7293-bf30-3d57b5573658','reports','export','own','Export reports (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f20e-769f-9685-90eb1f841daa','reports','export','team','Export reports (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f211-7364-8d60-41b19a9476e4','reports','export','all','Export reports (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f213-7547-a945-2e88fdcbb6d5','reports','administer','own','Administer reports (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f216-7093-9146-b9d5e358bb55','reports','administer','team','Administer reports (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f218-77c2-8202-9dccf7104103','reports','administer','all','Administer reports (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f21a-776c-b61e-33461135e6f2','reports','reveal','own','Reveal reports (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f21c-7add-abe5-56e843d881e1','reports','reveal','team','Reveal reports (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f21f-73ca-845c-e054efc528dc','reports','reveal','all','Reveal reports (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f221-7306-98a8-29c49d38a1cf','b2b_portal','view','own','View b2b_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f223-7a3d-9d48-f5b8a34b5f50','b2b_portal','view','team','View b2b_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f226-71c6-b5fa-626b5fc6fbd3','b2b_portal','view','all','View b2b_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f228-722d-9305-06d568794d20','b2b_portal','create','own','Create b2b_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f22a-7347-b5d2-82ae94a916d0','b2b_portal','create','team','Create b2b_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f22c-76d0-9cfb-db0d982df17a','b2b_portal','create','all','Create b2b_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f22e-7781-8e6f-98ec2be4e9e7','b2b_portal','edit','own','Edit b2b_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f230-7743-b218-31f3ffe4ca49','b2b_portal','edit','team','Edit b2b_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f233-7581-a0ac-8350d94efaa1','b2b_portal','edit','all','Edit b2b_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f235-7ad4-8864-e9608e5604a6','b2b_portal','assign','own','Assign b2b_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f238-725a-b758-3520104c6ccb','b2b_portal','assign','team','Assign b2b_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f23b-7ba5-8ba9-39e1b471c63e','b2b_portal','assign','all','Assign b2b_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f23d-7ca7-8066-425cbc627eca','b2b_portal','approve','own','Approve b2b_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f240-76ac-83a0-a7f4eab8e4fd','b2b_portal','approve','team','Approve b2b_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f243-7031-8b24-1ff70cacd888','b2b_portal','approve','all','Approve b2b_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f244-7ea3-89eb-113cf8b3a91e','b2b_portal','post','own','Post b2b_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f247-7e7a-a80e-3994c4d027f6','b2b_portal','post','team','Post b2b_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f24a-706e-a9be-6d66be01119e','b2b_portal','post','all','Post b2b_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f24c-7239-9b16-0842badadd5a','b2b_portal','cancel','own','Cancel b2b_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f24e-7c0c-bf1f-661df406b5b2','b2b_portal','cancel','team','Cancel b2b_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f250-79ce-a54e-6febe95b60a9','b2b_portal','cancel','all','Cancel b2b_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f252-7385-a90e-6cc8488877c4','b2b_portal','export','own','Export b2b_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f254-7b74-aae0-33d212dd4a29','b2b_portal','export','team','Export b2b_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f257-7297-8b47-88ed7d55988a','b2b_portal','export','all','Export b2b_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f259-71d2-9081-d7b46e961750','b2b_portal','administer','own','Administer b2b_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f25b-777c-aecc-19770cb9d8fc','b2b_portal','administer','team','Administer b2b_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f25e-7045-ac99-488b72da5106','b2b_portal','administer','all','Administer b2b_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f260-7266-8a1d-32002a69da39','b2b_portal','reveal','own','Reveal b2b_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f262-7906-80f6-646d925c6434','b2b_portal','reveal','team','Reveal b2b_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f265-71c2-86ae-77aed3412e6e','b2b_portal','reveal','all','Reveal b2b_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f267-7395-ab49-eab295d55c19','b2c_portal','view','own','View b2c_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f269-7e51-ad29-d629f169243e','b2c_portal','view','team','View b2c_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f26c-7743-8c35-c06a31649522','b2c_portal','view','all','View b2c_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f26e-7866-8ce5-cafdcfe8043a','b2c_portal','create','own','Create b2c_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f271-7a45-a0b6-ae74a9b07bba','b2c_portal','create','team','Create b2c_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f274-70b0-998c-36b4c48c9927','b2c_portal','create','all','Create b2c_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f276-7283-8f64-88c38cfaf10e','b2c_portal','edit','own','Edit b2c_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f278-7da5-891d-0373fb443f4e','b2c_portal','edit','team','Edit b2c_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f27b-70ed-b555-e951c774c2b8','b2c_portal','edit','all','Edit b2c_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f27d-7a87-8f5b-8c77af24bfc4','b2c_portal','assign','own','Assign b2c_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f280-7a7a-9654-212cb206e767','b2c_portal','assign','team','Assign b2c_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f282-79c6-8197-39f1d59f01a6','b2c_portal','assign','all','Assign b2c_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f284-7d1a-b679-21cdfeee37e8','b2c_portal','approve','own','Approve b2c_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f287-7cfd-819f-a1c3974586cd','b2c_portal','approve','team','Approve b2c_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f28a-7093-b781-7332b2f96b24','b2c_portal','approve','all','Approve b2c_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f28c-79d7-a451-49189fd29047','b2c_portal','post','own','Post b2c_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f28f-770e-9935-f5317356fe3a','b2c_portal','post','team','Post b2c_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f291-736c-ae74-dec8e7107033','b2c_portal','post','all','Post b2c_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f293-76e1-bd66-5c1af69e95e0','b2c_portal','cancel','own','Cancel b2c_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f295-785a-92bc-d9e8eaeaebad','b2c_portal','cancel','team','Cancel b2c_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f297-727a-8ee3-db81635b06b0','b2c_portal','cancel','all','Cancel b2c_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f299-7000-8feb-57c8a79c4457','b2c_portal','export','own','Export b2c_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f29b-7df3-81ac-0a304dca58aa','b2c_portal','export','team','Export b2c_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f29d-7d81-a1fd-eda9eca7e85d','b2c_portal','export','all','Export b2c_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f29f-7974-961a-306879c8e890','b2c_portal','administer','own','Administer b2c_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f2a2-7287-a6be-7610e3d8f2e4','b2c_portal','administer','team','Administer b2c_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f2a4-724d-b607-a23a7edde011','b2c_portal','administer','all','Administer b2c_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f2a5-7cbc-b8a6-5545779a3c08','b2c_portal','reveal','own','Reveal b2c_portal (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f2a8-7497-9382-ddd8d2424761','b2c_portal','reveal','team','Reveal b2c_portal (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f2aa-7f60-a413-11a8994db020','b2c_portal','reveal','all','Reveal b2c_portal (all)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f2ac-7fa5-a954-d3211304fdfc','agents','view','own','View agents (own)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f2af-7553-bd2d-e7687a9d68ad','agents','view','team','View agents (team)','2026-12-21 21:55:01','2026-12-21 21:55:01'),('01a29bc7-f2b1-7b2f-b20b-a3ead63dd73d','agents','view','all','View agents (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2b3-7a49-a4b0-0ec9901e0ea7','agents','create','own','Create agents (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2b6-74d9-805c-d84e7d07c908','agents','create','team','Create agents (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2b8-7e7e-9fc8-5398dbd8b90e','agents','create','all','Create agents (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2bb-7399-88d5-7a0d9d6f2597','agents','edit','own','Edit agents (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2be-75a5-b267-100f584fb3f2','agents','edit','team','Edit agents (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2c0-7839-9633-b15c79909de7','agents','edit','all','Edit agents (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2c2-7bc2-9bd4-73d88db4e40f','agents','assign','own','Assign agents (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2c5-7d2b-a260-07e113397bd4','agents','assign','team','Assign agents (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2c8-721c-bb29-2fbdeb1c3b94','agents','assign','all','Assign agents (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2ca-7a20-b40f-dffd6a4a6e57','agents','approve','own','Approve agents (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2cc-7fba-a1de-c617f7b41b02','agents','approve','team','Approve agents (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2cf-726e-afb2-e5a537de9133','agents','approve','all','Approve agents (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2d1-765a-83be-84f429dfbebd','agents','post','own','Post agents (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2d3-78cc-93b7-85f653f7ffd5','agents','post','team','Post agents (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2d5-7b89-88e1-fb4fe01f4996','agents','post','all','Post agents (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2d8-7420-9213-862f0d755638','agents','cancel','own','Cancel agents (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2da-7804-a25f-754d2866776c','agents','cancel','team','Cancel agents (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2dc-7810-8f8b-c3d7152f5685','agents','cancel','all','Cancel agents (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2de-7399-82e9-a6b369d3bbc9','agents','export','own','Export agents (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2e0-7818-88ba-0f004bb4a2ad','agents','export','team','Export agents (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2e2-79ba-8a41-3a3d8df45276','agents','export','all','Export agents (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2e4-78a7-8fe2-b6bbcb708dd6','agents','administer','own','Administer agents (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2e6-7b47-9a56-4ed743a9e9a4','agents','administer','team','Administer agents (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2e9-74dd-b44f-cd9d10fefdff','agents','administer','all','Administer agents (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2eb-7845-b030-4a5d09a00275','agents','reveal','own','Reveal agents (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2ed-7fd7-898d-f2ff219d2412','agents','reveal','team','Reveal agents (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2f0-7266-b426-8c8ac1a472cc','agents','reveal','all','Reveal agents (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2f2-7628-9bc5-7b0816b0ab7f','customers','view','own','View customers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2f5-7008-84d6-f21faa1827fc','customers','view','team','View customers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2f7-7322-b024-bf912aac50d6','customers','view','all','View customers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2f9-7bd2-8985-165bb95afef8','customers','create','own','Create customers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2fb-7efd-a0cf-cd2d724053ef','customers','create','team','Create customers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2fd-7df7-89f4-de61eb3530d3','customers','create','all','Create customers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f2ff-7c56-98f4-3e322cdac5e9','customers','edit','own','Edit customers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f302-7543-8f07-eb168b1e12f0','customers','edit','team','Edit customers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f304-78bc-bec5-21ee73bb0c6c','customers','edit','all','Edit customers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f306-7ac8-a759-c2bdeb5a48dc','customers','assign','own','Assign customers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f309-7112-a96d-d39c3b685734','customers','assign','team','Assign customers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f30b-74d9-8c9e-54edbdd4e927','customers','assign','all','Assign customers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f30d-752b-ba43-15b86a1cfcbd','customers','approve','own','Approve customers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f30f-7922-8b23-ca1eed93ca55','customers','approve','team','Approve customers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f312-72b8-9338-52302c6f58cf','customers','approve','all','Approve customers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f314-77ae-a7d4-8fbc7530dc8b','customers','post','own','Post customers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f316-7c5a-a3ba-413564563b86','customers','post','team','Post customers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f319-70fd-b945-d07c82f1b600','customers','post','all','Post customers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f31b-75d2-b618-fe57f7115357','customers','cancel','own','Cancel customers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f31d-7b0e-94d8-fc2da02ed903','customers','cancel','team','Cancel customers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f31f-7cfd-9967-2df9e934773c','customers','cancel','all','Cancel customers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f321-78b8-a3fc-3e3e8175b1ae','customers','export','own','Export customers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f323-743d-8055-c64e2e5b2795','customers','export','team','Export customers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f325-73eb-b0dc-52e74ebe2e24','customers','export','all','Export customers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f326-7ebc-9791-f064fe9d94b0','customers','administer','own','Administer customers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f328-77df-9792-aebf2cfb9df8','customers','administer','team','Administer customers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f32a-7bdf-af30-9da5a6fd0122','customers','administer','all','Administer customers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f32c-7e5a-8f14-5be94261c5d3','customers','reveal','own','Reveal customers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f32e-7afd-8615-2723f5ce6556','customers','reveal','team','Reveal customers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f330-757c-a5ab-288c3764f9c2','customers','reveal','all','Reveal customers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f332-7133-a991-306532121ee7','travellers','view','own','View travellers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f333-7e49-9e96-7d604d67a44c','travellers','view','team','View travellers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f335-7768-a3bd-cddc047071df','travellers','view','all','View travellers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f337-7218-8227-9f02a66a2043','travellers','create','own','Create travellers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f338-7cfd-8df4-5f1c2c39d662','travellers','create','team','Create travellers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f33b-721c-a39c-87a1bd4dda46','travellers','create','all','Create travellers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f33d-72b8-9581-c80601ddd6ba','travellers','edit','own','Edit travellers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f33e-7dfb-a1f4-f6f584f40aae','travellers','edit','team','Edit travellers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f340-7fa9-95db-3dc463c7aa2b','travellers','edit','all','Edit travellers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f342-7c24-8650-d70436078c5f','travellers','assign','own','Assign travellers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f344-77b6-b85f-bda8879f2f3a','travellers','assign','team','Assign travellers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f346-704d-b26a-fa3ea817e8cd','travellers','assign','all','Assign travellers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f348-7391-9c23-450af6adcea9','travellers','approve','own','Approve travellers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f349-7f4f-ab1e-65943ede7d04','travellers','approve','team','Approve travellers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f34b-77e7-98a5-a121422c2971','travellers','approve','all','Approve travellers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f34d-710e-be1a-4e40576bfc1c','travellers','post','own','Post travellers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f34e-7d9d-a1c1-35de52de16c8','travellers','post','team','Post travellers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f350-7845-9779-fdb3c6664342','travellers','post','all','Post travellers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f352-711e-a89e-77f480b66ebd','travellers','cancel','own','Cancel travellers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f353-7af9-964f-e421069c8a63','travellers','cancel','team','Cancel travellers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f355-79d7-a269-f44d1393615a','travellers','cancel','all','Cancel travellers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f357-7d5c-b742-7421758ed4bb','travellers','export','own','Export travellers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f359-7e00-a657-b9518f200b6e','travellers','export','team','Export travellers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f35c-7116-9f26-13c257e5742f','travellers','export','all','Export travellers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f35e-77d2-89a1-14d3e5e92209','travellers','administer','own','Administer travellers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f360-79df-91a4-8c1b24a28eca','travellers','administer','team','Administer travellers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f362-7a8b-9a10-29fb0bf331a2','travellers','administer','all','Administer travellers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f364-7aa3-bc24-d46c731a32a0','travellers','reveal','own','Reveal travellers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f366-7866-b6ce-95e745a8be9d','travellers','reveal','team','Reveal travellers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f368-75c6-a160-fa1ce09a347c','travellers','reveal','all','Reveal travellers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f36a-728b-b678-ace372e65eef','drivers','view','own','View drivers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f36c-7781-bf9b-850d839f8ae6','drivers','view','team','View drivers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f36e-79fb-a8da-4628496476a1','drivers','view','all','View drivers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f370-76f1-bd41-4ebc4316096b','drivers','create','own','Create drivers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f372-7c5a-ab53-a6ad2611f522','drivers','create','team','Create drivers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f374-7820-8b1d-b9f441bde436','drivers','create','all','Create drivers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f376-73a5-b2ef-fd1f4ae51dd2','drivers','edit','own','Edit drivers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f378-79a9-95a3-dd28a285ae29','drivers','edit','team','Edit drivers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f37a-7ab8-a318-b68bdfd656fd','drivers','edit','all','Edit drivers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f37c-787a-9ec6-25ae00851bc5','drivers','assign','own','Assign drivers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f37e-79ce-ad58-161a3f446f55','drivers','assign','team','Assign drivers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f380-7e28-b88e-20cf93f895e8','drivers','assign','all','Assign drivers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f382-7d74-8a39-59af5f80928d','drivers','approve','own','Approve drivers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f384-7a4d-a063-75c3c8c64ee1','drivers','approve','team','Approve drivers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f387-73e3-9770-89ac9b7c1d88','drivers','approve','all','Approve drivers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f389-7168-8b4f-c38d6adf5b9a','drivers','post','own','Post drivers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f38a-7e87-bcb7-b0ed1f91a0a3','drivers','post','team','Post drivers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f38c-7ee9-be14-91ad33124f0f','drivers','post','all','Post drivers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f38e-7c3d-825d-dfcbedd6c97c','drivers','cancel','own','Cancel drivers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f390-76ed-ac04-d69fa974184f','drivers','cancel','team','Cancel drivers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f392-7112-8df8-9912b65ed519','drivers','cancel','all','Cancel drivers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f394-70a7-9362-87eff81e1c09','drivers','export','own','Export drivers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f396-7408-b207-433366de63e6','drivers','export','team','Export drivers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f398-7143-a705-9c925c036937','drivers','export','all','Export drivers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f399-7bbe-8076-3ea71057ded1','drivers','administer','own','Administer drivers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f39b-7ea3-86fb-555639b311ef','drivers','administer','team','Administer drivers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f39d-7778-870a-a9a22c07cc61','drivers','administer','all','Administer drivers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f39f-712f-b811-0221c9b4fe9f','drivers','reveal','own','Reveal drivers (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3a0-7b3f-aa1d-500bd3a7a6e8','drivers','reveal','team','Reveal drivers (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3a3-7004-a19a-6341a53f5035','drivers','reveal','all','Reveal drivers (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3a4-7d2f-afb2-a28536b3b100','packages','view','own','View packages (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3a6-76fd-84c7-8ec9abb46eba','packages','view','team','View packages (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3a8-779d-bbac-0eb93fb284ff','packages','view','all','View packages (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3aa-755c-b185-62c379fc20e4','packages','create','own','Create packages (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ab-7d95-8533-9bf1f044356a','packages','create','team','Create packages (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ad-781c-9891-ac149a4d0f9a','packages','create','all','Create packages (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3af-726e-8336-12757c452bb7','packages','edit','own','Edit packages (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3b1-70d9-9c00-8989b8580ce5','packages','edit','team','Edit packages (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3b3-702d-aaf3-aafd93c31492','packages','edit','all','Edit packages (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3b5-77a9-b816-ec6bca03c349','packages','assign','own','Assign packages (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3b7-7cdd-ba94-15c272676cb8','packages','assign','team','Assign packages (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3b9-789f-af92-f156478a97d1','packages','assign','all','Assign packages (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3bb-731a-b89c-bad466edbc82','packages','approve','own','Approve packages (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3bc-7e8b-bb66-4e4e2fab9195','packages','approve','team','Approve packages (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3bf-7370-8f22-a6c8e89fde0e','packages','approve','all','Approve packages (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3c1-791a-9461-57b2bee0b3e0','packages','post','own','Post packages (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3c3-79ce-a6e8-7c03d6883bb3','packages','post','team','Post packages (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3c6-730e-8ca3-9b2eeaccbaa3','packages','post','all','Post packages (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3c7-7ed0-9fbc-1797d2bf856d','packages','cancel','own','Cancel packages (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3c9-7ab4-85da-598456c59057','packages','cancel','team','Cancel packages (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3cb-770a-b7f7-0c1d511b5693','packages','cancel','all','Cancel packages (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3cd-748b-a792-bd20ebafb3ff','packages','export','own','Export packages (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3cf-7018-a272-450daf134cb6','packages','export','team','Export packages (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3d0-7a10-8b79-3d67495f1ff0','packages','export','all','Export packages (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3d2-7818-9b41-0d885ca1c729','packages','administer','own','Administer packages (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3d4-73be-8938-aa1f80ad8709','packages','administer','team','Administer packages (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3d5-7e83-92e7-09d5b0beb1bc','packages','administer','all','Administer packages (all)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3d7-7916-9186-029f7aaa1000','packages','reveal','own','Reveal packages (own)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3d9-780c-9a34-399d25541351','packages','reveal','team','Reveal packages (team)','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3db-72e5-890f-b5b4c612a8cf','packages','reveal','all','Reveal packages (all)','2026-12-21 21:55:02','2026-12-21 21:55:02');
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
INSERT INTO `place_of_supply_rules` VALUES ('01a29bc7-f8d5-72ac-a8e3-206a0decdf0b','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','tour_operator','recipient_state','2024-04-01',NULL,'2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `quotation_items` VALUES ('01a29bc7-fdd9-7e35-b40c-28fe27dbff6b','01a29bc7-fdd1-749b-9284-96bf7bfc75b8',NULL,NULL,0,NULL,NULL,NULL,'hotel','Munnar & Thekkady 4-Star Resorts + Houseboat (5 Nights)',1.00,1,1,62000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,62000.00,NULL,3100.00,65100.00,52000.00,'2026-12-21 21:55:04','2026-12-21 21:55:04'),('01a29bc7-fddb-7e51-b3b3-8cde5a83b4ef','01a29bc7-fdd1-749b-9284-96bf7bfc75b8',NULL,NULL,0,NULL,NULL,NULL,'transport','AC Innova Crysta Disposal (6 Days)',1.00,1,1,18000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,18000.00,NULL,900.00,18900.00,14500.00,'2026-12-21 21:55:04','2026-12-21 21:55:04'),('01a29bc7-ff1d-78ac-87ff-ccce68e571ad','01a29bc7-ff18-7ed0-b82e-4d402e01f6eb',NULL,NULL,0,NULL,NULL,NULL,'hotel','Goa 4-Star Beach Resort (4 Nights)',1.00,1,1,25000.00,0.00,0.00,0,0,0.00,0,0,0.00,0.00,0.00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0.00,25000.00,NULL,1250.00,26250.00,20000.00,'2026-12-21 21:55:05','2026-12-21 21:55:05');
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
INSERT INTO `quotations` VALUES ('01a29bc7-fdd1-749b-9284-96bf7bfc75b8','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JT/QT/B2B/0001',1,'01a29bc7-fdc8-79b6-874a-3f51dc2b1298',NULL,'01a29bc7-fc96-75b6-8cb9-a04ef07df7a4',NULL,NULL,NULL,NULL,'2026-12-22','2027-01-01','sent','2027-01-09','2027-01-14',NULL,80000.00,0.00,80000.00,4000.00,84000.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,'50% advance on confirmation; balance 7 days before departure.',NULL,NULL,NULL,NULL,'01a29bc7-fdb7-76f9-82f1-5cd3b2a8524f',NULL,NULL,NULL,'2026-12-21 21:55:04','2026-12-21 21:55:04',NULL),('01a29bc7-ff18-7ed0-b82e-4d402e01f6eb','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JT/QT/DEMO/0001',1,'01a29bc7-ff15-7a2d-b2f2-4dc86098b28c','01a29bc7-ff0b-7fb6-91ab-989ad5a4ca73',NULL,NULL,NULL,NULL,NULL,'2026-12-22','2027-01-05','sent',NULL,NULL,NULL,25000.00,0.00,25000.00,1250.00,26250.00,'total','on_total',0.00,0.00,0.00,0.00,5.00,0.00,'INR',1,NULL,NULL,NULL,NULL,NULL,NULL,'01a29bc7-ff03-76f9-94d6-f5f44c87c446',NULL,NULL,NULL,'2026-12-21 21:55:05','2026-12-21 21:55:05',NULL);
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
INSERT INTO `receipts` VALUES ('01a29bc7-fdee-752b-a4ac-5de301e6dbf0','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JT/RCP/B2B/0001','2026-12-20','agent','01a29bc7-fc96-75b6-8cb9-a04ef07df7a4','01a29bc7-fddf-7c8b-96b4-ae3e31caafc1',40000.00,0.00,'neft',NULL,NULL,1,'posted',NULL,'01a29bc7-fdb7-76f9-82f1-5cd3b2a8524f','2026-12-21 21:55:04','2026-12-21 21:55:04'),('01a29bc7-ff23-7dd7-98e1-d8bb87bf2105','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','JT/RCP/DEMO/0001','2026-12-22','customer','01a29bc7-ff0b-7fb6-91ab-989ad5a4ca73','01a29bc7-ff20-7fca-b0b5-f6b43fbe7cce',10000.00,10000.00,'upi',NULL,NULL,1,'posted',NULL,'01a29bc7-ff03-76f9-94d6-f5f44c87c446','2026-12-21 21:55:05','2026-12-21 21:55:05');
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
INSERT INTO `report_definitions` VALUES ('01a29bc7-f901-754b-bba2-c00e78cc98e5','lead-funnel','Lead Funnel & Conversion','crm','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Counts leads by status stage within date window; scoped by owner/team.','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f904-74c8-b6fc-2a9dc10bf4a3','source-conversion','Lead Source Conversion','crm','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Groups leads by lead_source and computes conversion % to converted status.','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f907-77b2-8c6c-95e31247f285','quotation-pipeline','Quotation Pipeline','sales','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Latest quotation revisions grouped by status; quotation totals are never revenue.','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f909-7800-a2a4-8302bbf6d8aa','bookings-summary','Bookings by Status & Destination','operations','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Confirmed/active bookings excluding cancelled from confirmed counts.','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f90c-7e5a-812f-11f210b8dc32','agent-performance','B2B Agent Performance','b2b','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','B2B bookings, invoiced value, receipts, and outstanding credit exposure per agent.','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f90e-7e93-8651-c5d7b9aeeac6','customer-history','Customer Booking History','crm','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Customer bookings and settled receipts summary.','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f910-7eed-8eac-564084cf59d0','employee-performance','Employee Performance','crm','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Leads owned and converted bookings per employee.','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f913-77b6-ac6f-d2175a5d46bc','collections','Collections Report','finance','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Posted receipts grouped by mode and date.','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f915-72e9-b62c-39f214ed0647','receivables','Receivables Summary','finance','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Open posted sales invoices net of allocations and credit notes.','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f917-713b-9133-ff68fec295ec','payables','Payables Summary','finance','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Open posted purchase invoices net of vendor payments and debit notes.','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f91a-7410-a704-515652796a8d','booking-profitability','Booking Profitability','finance','[\"from\",\"to\",\"status\",\"owner_id\",\"booking_type\"]','Net selling value minus direct booking costs (overheads not auto-allocated); requires cost-visibility permission.','2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `role_permissions` VALUES ('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ed9f-7f06-af3a-4273b524527a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eda5-7f9d-8774-25497972a8a0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edac-7628-ad13-830f9bbd085a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edb2-777c-8b73-0fd28c6c5197','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edb8-7620-ba66-837cf747935f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edbe-74a3-ab60-840c2b701237','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edc4-7256-97b5-cf2b118e6196','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edca-78e9-9742-bce99f7ddba9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edd0-71e3-93c0-d941d17643fe','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edd6-7a9b-93ce-efbf5dd7397c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eddc-79fb-92b6-34a1c65c5e38','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ede2-77a9-98a3-ffc58a7d3ab9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ede8-73fb-8de6-a206b6b45d1f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eded-7c04-a2d7-0bb300c64e5d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edf3-7aac-81d4-6a0fa73a2583','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edf9-7570-b554-6e38f623fe9b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-edff-7dbe-8020-ac7b9f7b8653','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee05-7aa3-91e9-3a97d6413aa6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee0b-7e62-ae68-c145c58e3c29','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee11-7d1a-92ef-c7a1f1fdc46f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee17-746e-bff2-29af0b9c5433','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee1c-7b4f-a9e2-c4cd390083f8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee23-7506-9fce-d466af1219e5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee29-77ae-93a3-399275d70635','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee2f-7c2d-b594-9f6fc97ea5be','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee35-7553-95d0-b73d2423ed23','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee3a-7c10-9c41-d62062fb3a10','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee3f-7ff3-80f8-2edc3dd3313c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee45-776c-9c88-884d1a5ff36a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee4b-7e28-8345-8e2694e4c5b6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee52-79c6-9359-127a4a680801','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee58-7a97-aea5-856dca0da26d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee5e-7368-8ab6-83b0f3108375','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee63-74d9-8cc3-e744c6c19649','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee68-7533-b904-3764790e83d1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee6d-7ed0-a888-1b1a6f089a90','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee73-7d81-8372-78df5c69285e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee7a-7441-bcf7-16cbd525b1b5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee80-764d-b167-22ebb973c4e9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee85-768f-b6f9-01103ddc0a9b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee8a-7ca3-a451-5a49e240aac4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee90-778d-9299-6ea5bcfa28e7','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee95-7d16-a47e-6ae304cccfd6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ee9b-73b6-911a-595550ad3aad','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eea2-71c2-b397-0b38acdc3e6c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eea7-7bf3-acf6-1ccd408d4395','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eeae-7ae1-966e-b3c75e1f622c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eeb4-7f58-89f8-49223fb97b67','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eebc-71c6-acaa-1395c8708e77','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eec2-7b2f-bbf4-abc57b188467','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eec9-7656-99dc-83e8de4a5102','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eed0-794b-a594-d07cdd831557','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eed8-72f1-9eb0-9d0030614a71','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eedf-7cb0-aebe-6eed24ef072f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eee6-78b0-8755-f80bd4fd9df2','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eeed-7b7c-86ee-94240de6786b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eef4-739d-b848-5a30198f3ecf','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eefb-7218-84f9-1ce6b006f0c8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef01-7662-a8a8-4c99362986e7','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef08-734b-baa8-9586fbc6f22a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef0e-7d33-b397-256404ec118d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef15-7bfb-9efe-0cda7cb92d2a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef1c-7497-83b6-4595843ec795','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef23-7185-a2b4-b83b80aadc4f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef29-74d0-85d9-41887be3901f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef2f-7c97-b7f3-0c2f96781999','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef36-75f3-866e-edfab3109d9d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef3c-75ba-a358-b2d3b77cb500','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef41-7d47-8578-524cfbf67458','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef49-71d7-bdb9-ad9003c796db','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef51-707a-9a83-797218ce4096','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef58-7599-b4d1-eca6b9cff828','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef5e-7f6c-8d63-e938cca6b6a7','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef65-776c-8885-ed2dc5f0c2e0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef6b-7ea3-939e-8016051605df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef71-77c6-87c2-4ffc49c180ff','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef77-7a04-ae4e-e393a780bfe0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef7e-749f-9f4e-2e3f1814f8f1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef84-788b-a414-350e23319511','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef8b-79ce-8bab-43e992c9c2d6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef92-7249-83f5-d5b6a39a0404','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef98-7218-9745-c67cc04e6ace','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ef9d-7be7-bfb4-5c1d81a4172b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-efa3-7200-b9d7-313fdb94fba0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-efac-7dae-afe6-8bc7ec7a7774','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-efb6-7fca-8a4e-f5d5fc50d963','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-efbe-7e6e-8e87-e3d3efd4c13e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-efc6-7bae-90bb-dbf644bf2109','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-efd0-7849-a1f7-c36e668e9a75','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-efda-7297-8268-4eff736e5e8e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-efe1-7b2f-a8bb-9f8240a6c24d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-efe9-705e-9827-171c41113ce5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-efee-715c-bee0-0456ad07b7c3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-eff6-7e83-a75f-dde39b2132ea','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-effd-7d99-97d9-ec17038ff72d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f005-7cd4-ab94-d8f109a3d0dd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f00c-79b2-8777-955b1d45dc0b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f012-75ca-968f-d09b828914ce','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f018-78c8-930e-1a0e933e412a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f01f-7462-a9e9-c3467facf4bf','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f025-7ad9-b6b5-cedb93c918e3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f02c-7008-9dc8-8c7ff7aa2a75','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f031-7f8d-93e2-2442fc923362','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f038-751a-9bce-2e6b9d7d97f5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f03e-71b2-a903-0e6886452b0e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f043-7a97-95a4-310d4dc14980','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f048-7bfb-b154-831705db0ad7','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f04d-7e1c-923f-f4a60e6d5a47','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f055-7e2d-a94f-ccc29750cb6b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f05c-712b-8dde-16d1f3ee8a3f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f061-7b9d-88b7-c80c52272cbe','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f067-7526-961b-a85476517341','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f06c-72fd-8c2f-2d2084e7c143','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f071-7db2-ae78-f9cb8dc2ca75','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f077-7e28-8769-9d7cf2eb7358','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f07d-7502-9c55-84b785bfb51f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f082-7bbe-8f11-bf702f002bf7','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f08a-73a5-833f-c2020e8e0420','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f08f-7b95-8711-b7bcc3572027','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f095-7aed-add0-140186296c1f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f09c-7cd0-a509-240158813164','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0a2-7c66-9b39-76b210a7f5be','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0a8-791e-b6f4-3b28640051df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0ae-7ea7-9e1b-b8eb43652be5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0b5-73c6-a0f2-7d5857404cce','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0bb-7a5a-b119-d9cf7c17d2ac','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0c1-7574-b5db-87f48da6478d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0c6-74b8-9042-bd95be617df2','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0cb-7d3b-a65e-e9d6eac5974d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0d2-7da1-acd2-582989443e66','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0da-7778-b58e-0db753bbea04','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0e1-710a-a32e-fc12129ef59b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0e8-70e5-8cbc-3aabcab6cff4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0ee-77a9-8d9f-f215d60332ad','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0f5-748f-9e93-2851c72c4123','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f0fc-7451-b7f3-1de668f5b21f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f102-7e31-8ab3-de69f61e6d59','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f10a-7087-a5e2-80135e875ee8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f111-7845-89a9-496da1bb06a3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f118-7a83-a1f9-f8be7bbe4a19','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f11f-71c2-ab65-7715384b2c37','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f126-7160-b197-1d692d1effbb','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f12c-7b58-a74d-7768d01ba319','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f133-7eed-8b7e-124bcc7a1d03','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f13a-7b22-855a-2ff936518288','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f141-7799-977d-34193fb034ea','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f148-7389-9ecf-3537eb4b525c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f14e-713f-9b0f-eb9fd22bec22','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f154-76a3-90a5-75ff57eb502e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f15a-7ea3-856b-2d0d3b33dc99','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f161-7ac0-9f58-cca09d45cab3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f167-7b3f-bbf3-b5ffcbcc4fd9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f16e-78ed-8350-9030cbfa7c3b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f175-70cc-9bf3-54a1b7935829','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f17b-7706-94c9-8ef7cd5767a4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f181-77c6-a839-d8a73c5607cd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f188-73d2-82fa-9f8a548d5c34','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f18e-780c-9aeb-aa15eeda08fd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f195-728f-84e9-7650bbedd4b6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f19b-785a-ae5a-7a432a8b4961','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1a1-7a31-9b45-47a69b4f8afd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1a8-7014-89d1-21cf4a24fb09','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1ad-7dd2-8bac-5e20c8118b8b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1b4-7a83-9c4b-294c65ce9bc4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1bb-7fce-ab80-6f62b4c8c8ea','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1c2-7ce1-878b-8527ec9899a8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1c9-7a3d-96ea-f518a5396599','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1cf-7f60-8c29-d2b8a057c870','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1d6-761c-9f85-98db1b8508a4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1dc-7a08-8181-48acaabbec99','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1e3-79eb-9828-6ca499b38f90','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1e9-7a97-9622-30a12798ca62','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1f0-7849-b68b-807b62d94555','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1f6-7e24-8a4e-989b458e106f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f1fc-7f02-8c83-76e5ee862609','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f203-73ef-834b-ff4583f07ab1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f209-7a9f-abe7-45fed3a23feb','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f211-7364-8d60-41b19a9476e4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f218-77c2-8202-9dccf7104103','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f21f-73ca-845c-e054efc528dc','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f226-71c6-b5fa-626b5fc6fbd3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f22c-76d0-9cfb-db0d982df17a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f233-7581-a0ac-8350d94efaa1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f23b-7ba5-8ba9-39e1b471c63e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f243-7031-8b24-1ff70cacd888','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f24a-706e-a9be-6d66be01119e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f250-79ce-a54e-6febe95b60a9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f257-7297-8b47-88ed7d55988a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f25e-7045-ac99-488b72da5106','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f265-71c2-86ae-77aed3412e6e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f26c-7743-8c35-c06a31649522','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f274-70b0-998c-36b4c48c9927','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f27b-70ed-b555-e951c774c2b8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f282-79c6-8197-39f1d59f01a6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f28a-7093-b781-7332b2f96b24','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f291-736c-ae74-dec8e7107033','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f297-727a-8ee3-db81635b06b0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f29d-7d81-a1fd-eda9eca7e85d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2a4-724d-b607-a23a7edde011','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2aa-7f60-a413-11a8994db020','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2b1-7b2f-b20b-a3ead63dd73d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2b8-7e7e-9fc8-5398dbd8b90e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2c0-7839-9633-b15c79909de7','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2c8-721c-bb29-2fbdeb1c3b94','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2cf-726e-afb2-e5a537de9133','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2d5-7b89-88e1-fb4fe01f4996','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2dc-7810-8f8b-c3d7152f5685','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2e2-79ba-8a41-3a3d8df45276','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2e9-74dd-b44f-cd9d10fefdff','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2f0-7266-b426-8c8ac1a472cc','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2f7-7322-b024-bf912aac50d6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f2fd-7df7-89f4-de61eb3530d3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f304-78bc-bec5-21ee73bb0c6c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f30b-74d9-8c9e-54edbdd4e927','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f312-72b8-9338-52302c6f58cf','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f319-70fd-b945-d07c82f1b600','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f31f-7cfd-9967-2df9e934773c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f325-73eb-b0dc-52e74ebe2e24','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f32a-7bdf-af30-9da5a6fd0122','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f330-757c-a5ab-288c3764f9c2','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f335-7768-a3bd-cddc047071df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f33b-721c-a39c-87a1bd4dda46','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f340-7fa9-95db-3dc463c7aa2b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f346-704d-b26a-fa3ea817e8cd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f34b-77e7-98a5-a121422c2971','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f350-7845-9779-fdb3c6664342','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f355-79d7-a269-f44d1393615a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f35c-7116-9f26-13c257e5742f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f362-7a8b-9a10-29fb0bf331a2','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f368-75c6-a160-fa1ce09a347c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f36e-79fb-a8da-4628496476a1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f374-7820-8b1d-b9f441bde436','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f37a-7ab8-a318-b68bdfd656fd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f380-7e28-b88e-20cf93f895e8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f387-73e3-9770-89ac9b7c1d88','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f38c-7ee9-be14-91ad33124f0f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f392-7112-8df8-9912b65ed519','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f398-7143-a705-9c925c036937','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f39d-7778-870a-a9a22c07cc61','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3a3-7004-a19a-6341a53f5035','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3a8-779d-bbac-0eb93fb284ff','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3ad-781c-9891-ac149a4d0f9a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3b3-702d-aaf3-aafd93c31492','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3b9-789f-af92-f156478a97d1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3bf-7370-8f22-a6c8e89fde0e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3c6-730e-8ca3-9b2eeaccbaa3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3cb-770a-b7f7-0c1d511b5693','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3d0-7a10-8b79-3d67495f1ff0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3d5-7e83-92e7-09d5b0beb1bc','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-f3db-72e5-890f-b5b4c612a8cf','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ed9f-7f06-af3a-4273b524527a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-edca-78e9-9742-bce99f7ddba9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-eddc-79fb-92b6-34a1c65c5e38','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ee17-746e-bff2-29af0b9c5433','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ee52-79c6-9359-127a4a680801','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ee8a-7ca3-a451-5a49e240aac4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ee95-7d16-a47e-6ae304cccfd6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-eec9-7656-99dc-83e8de4a5102','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ef0e-7d33-b397-256404ec118d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ef1c-7497-83b6-4595843ec795','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ef29-74d0-85d9-41887be3901f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ef51-707a-9a83-797218ce4096','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ef7e-749f-9f4e-2e3f1814f8f1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ef92-7249-83f5-d5b6a39a0404','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-efe1-7b2f-a8bb-9f8240a6c24d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-efe9-705e-9827-171c41113ce5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f012-75ca-968f-d09b828914ce','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f025-7ad9-b6b5-cedb93c918e3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f038-751a-9bce-2e6b9d7d97f5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f03e-71b2-a903-0e6886452b0e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f04d-7e1c-923f-f4a60e6d5a47','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f061-7b9d-88b7-c80c52272cbe','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f077-7e28-8769-9d7cf2eb7358','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f08a-73a5-833f-c2020e8e0420','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f09c-7cd0-a509-240158813164','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f0b5-73c6-a0f2-7d5857404cce','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f0c1-7574-b5db-87f48da6478d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f0c6-74b8-9042-bd95be617df2','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f0da-7778-b58e-0db753bbea04','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f0f5-748f-9e93-2851c72c4123','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f10a-7087-a5e2-80135e875ee8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f11f-71c2-ab65-7715384b2c37','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f13a-7b22-855a-2ff936518288','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f14e-713f-9b0f-eb9fd22bec22','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f161-7ac0-9f58-cca09d45cab3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f17b-7706-94c9-8ef7cd5767a4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f18e-780c-9aeb-aa15eeda08fd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f1a1-7a31-9b45-47a69b4f8afd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f1cf-7f60-8c29-d2b8a057c870','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f1e3-79eb-9828-6ca499b38f90','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f211-7364-8d60-41b19a9476e4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f2b1-7b2f-b20b-a3ead63dd73d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f2cf-726e-afb2-e5a537de9133','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f2e2-79ba-8a41-3a3d8df45276','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f2f7-7322-b024-bf912aac50d6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f325-73eb-b0dc-52e74ebe2e24','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f335-7768-a3bd-cddc047071df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f368-75c6-a160-fa1ce09a347c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f3a8-779d-bbac-0eb93fb284ff','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f3ad-781c-9891-ac149a4d0f9a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f3b3-702d-aaf3-aafd93c31492','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f3bf-7370-8f22-a6c8e89fde0e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f3d0-7a10-8b79-3d67495f1ff0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-f3db-72e5-890f-b5b4c612a8cf','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-ed9f-7f06-af3a-4273b524527a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-eddb-70b4-b7b1-35406ecca3f8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-efe1-7b2f-a8bb-9f8240a6c24d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-efe9-705e-9827-171c41113ce5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f025-7ad9-b6b5-cedb93c918e3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f02c-7008-9dc8-8c7ff7aa2a75','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f031-7f8d-93e2-2442fc923362','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f038-751a-9bce-2e6b9d7d97f5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f04d-7e1c-923f-f4a60e6d5a47','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f061-7b9d-88b7-c80c52272cbe','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f067-7526-961b-a85476517341','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f06c-72fd-8c2f-2d2084e7c143','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f077-7e28-8769-9d7cf2eb7358','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f08a-73a5-833f-c2020e8e0420','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f09c-7cd0-a509-240158813164','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f0a2-7c66-9b39-76b210a7f5be','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f0a8-791e-b6f4-3b28640051df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f0c6-74b8-9042-bd95be617df2','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f1e3-79eb-9828-6ca499b38f90','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f211-7364-8d60-41b19a9476e4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f2b1-7b2f-b20b-a3ead63dd73d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f2f7-7322-b024-bf912aac50d6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f2fd-7df7-89f4-de61eb3530d3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f304-78bc-bec5-21ee73bb0c6c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f325-73eb-b0dc-52e74ebe2e24','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f335-7768-a3bd-cddc047071df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f33b-721c-a39c-87a1bd4dda46','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f340-7fa9-95db-3dc463c7aa2b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f3a8-779d-bbac-0eb93fb284ff','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f3ad-781c-9891-ac149a4d0f9a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f3b3-702d-aaf3-aafd93c31492','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f3d0-7a10-8b79-3d67495f1ff0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-f3db-72e5-890f-b5b4c612a8cf','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-ed9d-7200-8c99-b218f483d2a6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-efdf-7ac8-af95-cf4774ce9016','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-efe6-775c-bac6-4a400570c9f8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f023-7e0c-9414-16ef413fc34e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f02a-7239-a5e7-18a8a9d333db','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f030-71ef-8067-dbc74fb5d8c1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f036-757c-ad23-dead8c27d5dd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f04c-73fb-8255-ce2bd7c04653','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f05f-7cac-b244-54f4b20b9bd2','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f065-7493-adca-54d29572f1aa','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f06a-778d-ad68-7e6728288e77','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f075-7f68-a2ba-5e3716e44a83','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f088-72ed-bcb9-629d4ba52219','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f09b-7083-8c8b-a7ffc851e9c0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f0a0-7fae-ba49-449fcaf1c24f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f0a6-7e49-b18a-de19f4080b79','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f1e1-7dc6-b544-68bac41214d1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f20e-769f-9685-90eb1f841daa','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f2f5-7008-84d6-f21faa1827fc','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f2fb-7efd-a0cf-cd2d724053ef','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f302-7543-8f07-eb168b1e12f0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f333-7e49-9e96-7d604d67a44c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f338-7cfd-8df4-5f1c2c39d662','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f33e-7dfb-a1f4-f6f584f40aae','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f3a8-779d-bbac-0eb93fb284ff','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f3ad-781c-9891-ac149a4d0f9a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f3b3-702d-aaf3-aafd93c31492','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-f3db-72e5-890f-b5b4c612a8cf','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-ed9a-708f-ab37-99b5d373ae5e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-efdc-7c14-8571-4db0079e20ee','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-efe4-7024-9d14-33b39fa04f94','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f021-7d43-bfcb-51ea97948845','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f027-79eb-8289-a11eeffab792','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f02e-7014-a7b4-24e0128d5265','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f05d-7b78-8d27-47720416aec7','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f063-789b-8481-d8dba085b4e1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f068-7ea7-b2fe-3e8f6eb80d13','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f098-7cf5-adca-b2c5689b45d4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f09e-7e1c-9e97-0297a8f91dd1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f2f2-7628-9bc5-7b0816b0ab7f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f2f9-7bd2-8985-165bb95afef8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f2ff-7c56-98f4-3e322cdac5e9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f332-7133-a991-306532121ee7','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f337-7218-8227-9f02a66a2043','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f33d-72b8-9581-c80601ddd6ba','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-f3a8-779d-bbac-0eb93fb284ff','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-ed9d-7200-8c99-b218f483d2a6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-efdf-7ac8-af95-cf4774ce9016','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-efe6-775c-bac6-4a400570c9f8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f023-7e0c-9414-16ef413fc34e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f02a-7239-a5e7-18a8a9d333db','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f030-71ef-8067-dbc74fb5d8c1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f036-757c-ad23-dead8c27d5dd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f05f-7cac-b244-54f4b20b9bd2','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f065-7493-adca-54d29572f1aa','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f06a-778d-ad68-7e6728288e77','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f075-7f68-a2ba-5e3716e44a83','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f09b-7083-8c8b-a7ffc851e9c0','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f0a0-7fae-ba49-449fcaf1c24f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f0a6-7e49-b18a-de19f4080b79','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f1e1-7dc6-b544-68bac41214d1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f20e-769f-9685-90eb1f841daa','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f226-71c6-b5fa-626b5fc6fbd3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f243-7031-8b24-1ff70cacd888','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f25e-7045-ac99-488b72da5106','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f2b1-7b2f-b20b-a3ead63dd73d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f2b8-7e7e-9fc8-5398dbd8b90e','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f2c0-7839-9633-b15c79909de7','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f2cf-726e-afb2-e5a537de9133','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f2e2-79ba-8a41-3a3d8df45276','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f2e9-74dd-b44f-cd9d10fefdff','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f2f7-7322-b024-bf912aac50d6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-f335-7768-a3bd-cddc047071df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-ed9d-7200-8c99-b218f483d2a6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-efdf-7ac8-af95-cf4774ce9016','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-efe6-775c-bac6-4a400570c9f8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f09c-7cd0-a509-240158813164','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f0a8-791e-b6f4-3b28640051df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f161-7ac0-9f58-cca09d45cab3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f167-7b3f-bbf3-b5ffcbcc4fd9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f16e-78ed-8350-9030cbfa7c3b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f1a1-7a31-9b45-47a69b4f8afd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f1a8-7014-89d1-21cf4a24fb09','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f1ad-7dd2-8bac-5e20c8118b8b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f2f7-7322-b024-bf912aac50d6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f304-78bc-bec5-21ee73bb0c6c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f335-7768-a3bd-cddc047071df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f33b-721c-a39c-87a1bd4dda46','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f340-7fa9-95db-3dc463c7aa2b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f368-75c6-a160-fa1ce09a347c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f36e-79fb-a8da-4628496476a1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f374-7820-8b1d-b9f441bde436','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f37a-7ab8-a318-b68bdfd656fd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f3a3-7004-a19a-6341a53f5035','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f3a8-779d-bbac-0eb93fb284ff','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f3b3-702d-aaf3-aafd93c31492','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-f3db-72e5-890f-b5b4c612a8cf','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-ed9f-7f06-af3a-4273b524527a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-efe1-7b2f-a8bb-9f8240a6c24d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-efe9-705e-9827-171c41113ce5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f09c-7cd0-a509-240158813164','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f0a8-791e-b6f4-3b28640051df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f0b5-73c6-a0f2-7d5857404cce','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f0c1-7574-b5db-87f48da6478d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f0c6-74b8-9042-bd95be617df2','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f161-7ac0-9f58-cca09d45cab3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f167-7b3f-bbf3-b5ffcbcc4fd9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f16e-78ed-8350-9030cbfa7c3b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f17b-7706-94c9-8ef7cd5767a4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f188-73d2-82fa-9f8a548d5c34','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f18e-780c-9aeb-aa15eeda08fd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f1a1-7a31-9b45-47a69b4f8afd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f1a8-7014-89d1-21cf4a24fb09','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f1ad-7dd2-8bac-5e20c8118b8b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f1bb-7fce-ab80-6f62b4c8c8ea','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f1cf-7f60-8c29-d2b8a057c870','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f1e1-7dc6-b544-68bac41214d1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f20e-769f-9685-90eb1f841daa','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f2b1-7b2f-b20b-a3ead63dd73d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f2f7-7322-b024-bf912aac50d6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f335-7768-a3bd-cddc047071df','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f368-75c6-a160-fa1ce09a347c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f36e-79fb-a8da-4628496476a1','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f374-7820-8b1d-b9f441bde436','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f37a-7ab8-a318-b68bdfd656fd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f3a3-7004-a19a-6341a53f5035','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f3a8-779d-bbac-0eb93fb284ff','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f3ad-781c-9891-ac149a4d0f9a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f3b3-702d-aaf3-aafd93c31492','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-f3db-72e5-890f-b5b4c612a8cf','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-ed9f-7f06-af3a-4273b524527a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-ef0e-7d33-b397-256404ec118d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-efe1-7b2f-a8bb-9f8240a6c24d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-efe9-705e-9827-171c41113ce5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f012-75ca-968f-d09b828914ce','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f0da-7778-b58e-0db753bbea04','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f0e1-710a-a32e-fc12129ef59b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f0e8-70e5-8cbc-3aabcab6cff4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f0f5-748f-9e93-2851c72c4123','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f0fc-7451-b7f3-1de668f5b21f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f102-7e31-8ab3-de69f61e6d59','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f10a-7087-a5e2-80135e875ee8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f11f-71c2-ab65-7715384b2c37','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f126-7160-b197-1d692d1effbb','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f12c-7b58-a74d-7768d01ba319','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f13a-7b22-855a-2ff936518288','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f141-7799-977d-34193fb034ea','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f148-7389-9ecf-3537eb4b525c','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f14e-713f-9b0f-eb9fd22bec22','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f161-7ac0-9f58-cca09d45cab3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f167-7b3f-bbf3-b5ffcbcc4fd9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f16e-78ed-8350-9030cbfa7c3b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f17b-7706-94c9-8ef7cd5767a4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f181-77c6-a839-d8a73c5607cd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f188-73d2-82fa-9f8a548d5c34','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f18e-780c-9aeb-aa15eeda08fd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f1a1-7a31-9b45-47a69b4f8afd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f1bb-7fce-ab80-6f62b4c8c8ea','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f1cf-7f60-8c29-d2b8a057c870','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f1dc-7a08-8181-48acaabbec99','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f1e3-79eb-9828-6ca499b38f90','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f211-7364-8d60-41b19a9476e4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f2b1-7b2f-b20b-a3ead63dd73d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f2cf-726e-afb2-e5a537de9133','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f2e2-79ba-8a41-3a3d8df45276','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f2f7-7322-b024-bf912aac50d6','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-f325-73eb-b0dc-52e74ebe2e24','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-ed9f-7f06-af3a-4273b524527a','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-efe1-7b2f-a8bb-9f8240a6c24d','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-efe9-705e-9827-171c41113ce5','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f0da-7778-b58e-0db753bbea04','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f0e1-710a-a32e-fc12129ef59b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f0e8-70e5-8cbc-3aabcab6cff4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f0fc-7451-b7f3-1de668f5b21f','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f10a-7087-a5e2-80135e875ee8','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f11f-71c2-ab65-7715384b2c37','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f126-7160-b197-1d692d1effbb','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f12c-7b58-a74d-7768d01ba319','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f141-7799-977d-34193fb034ea','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f14e-713f-9b0f-eb9fd22bec22','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f161-7ac0-9f58-cca09d45cab3','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f167-7b3f-bbf3-b5ffcbcc4fd9','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f16e-78ed-8350-9030cbfa7c3b','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f181-77c6-a839-d8a73c5607cd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f18e-780c-9aeb-aa15eeda08fd','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f1e3-79eb-9828-6ca499b38f90','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-f211-7364-8d60-41b19a9476e4','2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-ed9f-7f06-af3a-4273b524527a','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-eddc-79fb-92b6-34a1c65c5e38','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-ede2-77a9-98a3-ffc58a7d3ab9','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-ede8-73fb-8de6-a206b6b45d1f','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-ee17-746e-bff2-29af0b9c5433','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-ee8a-7ca3-a451-5a49e240aac4','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-eec9-7656-99dc-83e8de4a5102','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-ef92-7249-83f5-d5b6a39a0404','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-efe1-7b2f-a8bb-9f8240a6c24d','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-efe9-705e-9827-171c41113ce5','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-efdc-7c14-8571-4db0079e20ee','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-efe4-7024-9d14-33b39fa04f94','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f05d-7b78-8d27-47720416aec7','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f098-7cf5-adca-b2c5689b45d4','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f09e-7e1c-9e97-0297a8f91dd1','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f0d5-7589-8902-79bafc6f2898','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f221-7306-98a8-29c49d38a1cf','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f228-722d-9305-06d568794d20','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f252-7385-a90e-6cc8488877c4','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f2ac-7fa5-a954-d3211304fdfc','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f2f2-7628-9bc5-7b0816b0ab7f','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f2f9-7bd2-8985-165bb95afef8','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f332-7133-a991-306532121ee7','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-f337-7218-8227-9f02a66a2043','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f9-7fd7-ae48-fe8ed9c9c973','01a29bc7-efdc-7c14-8571-4db0079e20ee','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f9-7fd7-ae48-fe8ed9c9c973','01a29bc7-f05d-7b78-8d27-47720416aec7','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f9-7fd7-ae48-fe8ed9c9c973','01a29bc7-f098-7cf5-adca-b2c5689b45d4','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f9-7fd7-ae48-fe8ed9c9c973','01a29bc7-f0d5-7589-8902-79bafc6f2898','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f9-7fd7-ae48-fe8ed9c9c973','01a29bc7-f267-7395-ab49-eab295d55c19','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f9-7fd7-ae48-fe8ed9c9c973','01a29bc7-f2f2-7628-9bc5-7b0816b0ab7f','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f9-7fd7-ae48-fe8ed9c9c973','01a29bc7-f332-7133-a991-306532121ee7','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f3f9-7fd7-ae48-fe8ed9c9c973','01a29bc7-f337-7218-8227-9f02a66a2043','2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `roles` VALUES ('01a29bc7-f3de-7483-91c5-ab6be15d5ff2','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Super Admin','super_admin','Full system administration (cannot erase audit logs)',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e0-7abc-a7fe-063243c3a7c9','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Managing Director','managing_director','Executive oversight, approvals, and BI reporting',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e4-7045-9438-d1425baa28f3','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','CRM Manager','crm_manager','Leads, quotations, team performance, and CRM operations',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e5-7f0a-9719-5c5150984d01','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Sales Manager','sales_manager','Team pipeline management and discount approvals',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Sales Executive','sales_executive','Own leads, quotations, and bookings',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3eb-70ac-98be-4c852423418e','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','B2B Manager','b2b_manager','B2B agent network and partner bookings',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3ed-7b9d-9a6a-8ad316b1e88f','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Reservation Executive','reservation_executive','Booking confirmations, suppliers, and vouchers',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f0-7343-b4f2-39ed0d0e8ea6','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Operations Manager','operations_manager','Operations oversight, supplier coordination, and vouchers',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f2-7283-81f0-f9312c06f4e3','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Accounts Manager','accounts_manager','Invoices, payments, posting, cancellations, and limits',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f3-7e5e-b779-114b1c6f1b80','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Accountant','accountant','Invoices, receipts, and financial posting',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f6-745a-b748-788dd2e3e4f7','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','HR/Admin','hr_admin','User onboarding, employee records, and office administration',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f8-7410-b8a0-00ce0afcbf36','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','B2B Agent','b2b_agent','External B2B partner portal access (own scope)',1,'2026-12-21 21:55:02','2026-12-21 21:55:02'),('01a29bc7-f3f9-7fd7-ae48-fe8ed9c9c973','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','B2C Customer','b2c_customer','External customer portal access (own scope)',1,'2026-12-21 21:55:02','2026-12-21 21:55:02');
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
INSERT INTO `subscription_plans` VALUES ('01a29bc7-f836-7897-aa57-6035edd84377','Basic','basic','Essential CRM for small travel agencies: Leads, Customers, Quotations & Bookings.',999.00,9990.00,7,3,300,'[\"leads\",\"customers\",\"packages\",\"quotations\",\"bookings\"]',1,1,'2026-12-21 21:55:03','2026-12-21 21:55:03',NULL),('01a29bc7-f839-751e-8995-639bd496a909','Standard','standard','Growing agencies: includes Accounting, GST Invoicing & Online Lead Capture.',2499.00,24990.00,14,10,2000,'[\"leads\",\"customers\",\"packages\",\"quotations\",\"bookings\",\"accounting\",\"online_leads\",\"reports\"]',1,2,'2026-12-21 21:55:03','2026-12-21 21:55:03',NULL),('01a29bc7-f83c-7693-9ea5-16982955dd61','Premium','premium','Full Enterprise Suite: Marketing, Website CMS, B2B/B2C Portals & Unlimited Users.',4999.00,49990.00,14,0,0,'[\"leads\",\"customers\",\"packages\",\"quotations\",\"bookings\",\"accounting\",\"online_leads\",\"marketing\",\"website\",\"b2b_portal\",\"b2c_portal\",\"reports\"]',1,3,'2026-12-21 21:55:03','2026-12-21 21:55:03',NULL);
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
INSERT INTO `support_ticket_messages` VALUES ('01a29bc7-fdf7-7420-99bd-93f45075f53f','01a29bc7-fdf3-717c-8f5f-fbb54e9720ad','agent','01a29bc7-fc96-75b6-8cb9-a04ef07df7a4','Please confirm 11:00 AM early check-in at Srinagar hotel for Mehta group.','2026-12-21 21:55:04','2026-12-21 21:55:04');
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
INSERT INTO `support_tickets` VALUES ('01a29bc7-fdf3-717c-8f5f-fbb54e9720ad','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','TKT-B2BDEMO1','agent','01a29bc7-fc96-75b6-8cb9-a04ef07df7a4','Early check-in request for JT/BK/B2B/0001','booking','open',NULL,'2026-12-21 21:55:04','2026-12-21 21:55:04');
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
INSERT INTO `system_settings` VALUES ('01a29bc7-f813-7f8d-9da8-774ae26a474d','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','mfa_privileged_roles','{\"roles\":[\"super_admin\",\"managing_director\",\"accounts_manager\"],\"required\":false}','01a29bc7-f7f0-72f9-a157-b3c694035e41','2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8d7-7e2d-abc0-d275c1a7f2d1','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','revenue_recognition_basis','\"invoiced_posted\"',NULL,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8da-7dae-b03f-82954f35eb7a','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','retention_policy_statutory_years','\"8\"',NULL,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8dd-70e5-a869-105c852b2434','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','retention_policy_audit_immutable','\"true\"',NULL,'2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `tax_codes` VALUES ('01a29bc7-f8ce-7441-89dc-1a3216b7e850','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','GST-TOUR-5','998552',5.00,'intra_cgst_sgst_inter_igst','tour_operator','2024-04-01',NULL,0,1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-f8d0-7522-8d35-78678b3b516c','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','GST-SVC-18','998559',18.00,'intra_cgst_sgst_inter_igst','travel_services','2024-04-01',NULL,0,1,'2026-12-21 21:55:03','2026-12-21 21:55:03');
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
INSERT INTO `user_roles` VALUES ('01a29bc7-f7f0-72f9-a157-b3c694035e41','01a29bc7-f3de-7483-91c5-ab6be15d5ff2',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-fa3f-71f7-a62b-1293d79a7aac','01a29bc7-f3e8-73be-b03f-aa6ccf8d7aad',1,'2026-12-21 21:55:03','2026-12-21 21:55:03'),('01a29bc7-fb64-73fb-a0b1-c658df924e54','01a29bc7-f3f2-7283-81f0-f9312c06f4e3',1,'2026-12-21 21:55:04','2026-12-21 21:55:04'),('01a29bc7-fc88-7d26-849a-41e148a4c860','01a29bc7-f3f6-745a-b748-788dd2e3e4f7',1,'2026-12-21 21:55:04','2026-12-21 21:55:04'),('01a29bc7-fdb7-76f9-82f1-5cd3b2a8524f','01a29bc7-f3f8-7410-b8a0-00ce0afcbf36',1,'2026-12-21 21:55:04','2026-12-21 21:55:04'),('01a29bc7-ff03-76f9-94d6-f5f44c87c446','01a29bc7-f3f9-7fd7-ae48-fe8ed9c9c973',1,'2026-12-21 21:55:05','2026-12-21 21:55:05');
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
INSERT INTO `users` VALUES ('01a29bc7-f7f0-72f9-a157-b3c694035e41','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Super Administrator','admin@justtours.in','+919876543210','$2y$12$8ebnsLxgjG6oEgV8f75Wle0wKZIXePQJSQ6o90JrLtiMmU2sXtoyq','active',1,0,NULL,NULL,'2026-12-21 21:55:03','2026-12-21 21:55:03',NULL),('01a29bc7-fa3f-71f7-a62b-1293d79a7aac','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Arjun Mehta (Sales)','sales@justtours.in','9876543211','$2y$12$ay2zc9a0saa9A92ZfoYBoeH2jlIeC5iI/aekbSX5e7oGs2BS.F0OC','active',0,0,NULL,NULL,'2026-12-21 21:55:03','2026-12-21 21:55:03',NULL),('01a29bc7-fb64-73fb-a0b1-c658df924e54','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Sneha Iyer (Accounts)','accounts@justtours.in','9876543212','$2y$12$7GNdZuf4U6P4Ge2jRTXP.ObqCF4d9/VzXRlJJDVHqSxkf5ab.DYfC','active',0,0,NULL,NULL,'2026-12-21 21:55:04','2026-12-21 21:55:04',NULL),('01a29bc7-fc88-7d26-849a-41e148a4c860','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Kavita Rao (HR)','hr@justtours.in','9876543213','$2y$12$8/ayJs6ZX9UCiJ31YwuTmunqLCbGduifHaKrumemCsLQILL03HhiS','active',0,0,NULL,NULL,'2026-12-21 21:55:04','2026-12-21 21:55:04',NULL),('01a29bc7-fdb7-76f9-82f1-5cd3b2a8524f','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Horizon Travels (B2B)','agent@justtours.in','9876543214','$2y$12$9sEZMXRjF6S9wwZyHq.mA.UvjR.SAjWmU7Fhv1QjJoEZrl3WgMcC2','active',0,0,NULL,NULL,'2026-12-21 21:55:04','2026-12-21 21:55:04',NULL),('01a29bc7-ff03-76f9-94d6-f5f44c87c446','01a29bc7-ed8f-7da5-bd8c-63355ca8a80a','Riya Sharma (Guest)','customer@justtours.in','9876543215','$2y$12$Q73FRAaE0bXfGwNe0evuWeBgUQ5KY2x4dPB/Qlh3Z8oODm5XKqdsu','active',0,0,NULL,NULL,'2026-12-21 21:55:05','2026-12-21 21:55:05',NULL);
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
-- Dumping routines for database 'crmtravel_export'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-22  8:55:07
