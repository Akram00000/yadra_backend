-- MySQL dump 10.13  Distrib 8.0.40, for Win64 (x86_64)
--
-- Host: mysql-fb3fc04-yadra.k.aivencloud.com    Database: yadra
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ '27f99339-cac1-11ef-b855-0ef8647c92e3:1-17,
b5cc3c82-b9ad-11ef-a7bb-0a79d4c394db:1-104,
d7975d88-cdd6-11ef-8cd6-b251135d0920:1-1423';

--
-- Table structure for table `alembic_version`
--

DROP TABLE IF EXISTS `alembic_version`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `alembic_version` (
  `version_num` varchar(32) NOT NULL,
  PRIMARY KEY (`version_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `alembic_version`
--

LOCK TABLES `alembic_version` WRITE;
/*!40000 ALTER TABLE `alembic_version` DISABLE KEYS */;
INSERT INTO `alembic_version` VALUES ('663844c6a9af');
/*!40000 ALTER TABLE `alembic_version` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authToken`
--

DROP TABLE IF EXISTS `authToken`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `authToken` (
  `id` varchar(130) NOT NULL,
  `user_id` varchar(130) DEFAULT NULL,
  `token` varchar(600) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `is_revoked` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `authToken_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `authToken`
--

LOCK TABLES `authToken` WRITE;
/*!40000 ALTER TABLE `authToken` DISABLE KEYS */;
INSERT INTO `authToken` VALUES ('0653572a-bb89-41fd-b42b-302af5a7cc3e','5d48727d-c776-4031-a0ca-c696b6cc790a','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYzMDc3NSwianRpIjoiM2M2MjUyMmMtMDA1Yi00ZjI3LTg5ZGItNGFjOTE2YzQxN2QxIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjVkNDg3MjdkLWM3NzYtNDAzMS1hMGNhLWM2OTZiNmNjNzkwYSIsIm5iZiI6MTczNjYzMDc3NSwiY3NyZiI6ImJjYTJhMDgyLWFlYTUtNDJlZS05MjViLTg1MDM0ZDg0MDQ4OSIsImV4cCI6MTczNzIzNTU3NX0.xohe90pF3rtjKls-NxGFTSTm0bxZ4iNaKZ8mD4JccIs','2025-01-11 21:08:05','2025-01-18 21:26:15',0),('11c99124-1526-45f6-bdb6-b6ba5ab7dacb','5d48727d-c776-4031-a0ca-c696b6cc790a','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYyODg1MSwianRpIjoiOGVlMTEwNjItY2VkYS00YmE4LWFjOTgtZjkxM2ViYThlNmVmIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjVkNDg3MjdkLWM3NzYtNDAzMS1hMGNhLWM2OTZiNmNjNzkwYSIsIm5iZiI6MTczNjYyODg1MSwiY3NyZiI6IjUzOWUxMWFiLTliYmEtNGQzMy04NTJiLWE0MmYxNGIxNGM2OCIsImV4cCI6MTczNzIzMzY1MX0.M_mr_bcdereaePcqzyTFTStGJB-hyjNK3nJVdTz0Vpo','2025-01-11 20:49:36','2025-01-18 20:54:11',0),('1a8d32be-a629-41b7-9c68-82f9cb0de905','5d48727d-c776-4031-a0ca-c696b6cc790a','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYyMzg1NCwianRpIjoiZDdjOWZjY2UtMDU4Yi00MDA2LTllMDMtZDU0ZmM2NmJkZWI3IiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjVkNDg3MjdkLWM3NzYtNDAzMS1hMGNhLWM2OTZiNmNjNzkwYSIsIm5iZiI6MTczNjYyMzg1NCwiY3NyZiI6ImU4YzlhYWMwLTU4ZDEtNDg5ZC04MGMwLThlY2FkYjAxMmJlOSIsImV4cCI6MTczNzIyODY1NH0.JginvUTy_pzOkGaZ8LBB5Axi3S-AUWUhJgGsuDH7Q4k','2025-01-11 19:28:10','2025-01-18 19:30:54',0),('2993235a-3d14-4ea8-b7d4-a5f7be16be53','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjU1ODgwNiwianRpIjoiNTIwZjA5YjgtNWY2NC00ZDc4LWJjZmMtYTM2ZGVjZGY5NDRjIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjU1ODgwNiwiY3NyZiI6IjYxNDliZWVhLWU5YTQtNGFmOC04ZmY2LTg4MGM2MzBjNDk1ZiIsImV4cCI6MTczNzE2MzYwNn0.MGavg8v4HJ1X7bjrwLvK6XDFNIE1zl9oT1eMZ7SHedo','2025-01-11 01:11:57','2025-01-18 01:26:46',0),('2b932252-e656-45c1-b706-55ad52a3087e','0e7f2448-38f4-4d2c-8e5a-ce78ecd5b577','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYxMTIxMywianRpIjoiMjY0NWFmY2EtNzFhMC00MmNhLWI1ZDgtZTQxYTVkYjZlZDRhIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjBlN2YyNDQ4LTM4ZjQtNGQyYy04ZTVhLWNlNzhlY2Q1YjU3NyIsIm5iZiI6MTczNjYxMTIxMywiY3NyZiI6ImJmYzg3YmI4LTUxMDQtNDUwNi1iNmE2LTVkN2YyMjJjYTM0MiIsImV4cCI6MTczNzIxNjAxM30.85hmAMFasztsWdafPvf4ynlF-Ms1sytkTy5htLkxhDo','2025-01-11 15:48:49','2025-01-18 16:00:13',0),('2e3a5647-510b-424c-9b90-2e5c629fc6f2','0e7f2448-38f4-4d2c-8e5a-ce78ecd5b577','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYyODg4MSwianRpIjoiMzI4ZjZkYTAtMjQxZC00ZmY3LThhM2UtYWRiNzliZWI2ZTRkIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjBlN2YyNDQ4LTM4ZjQtNGQyYy04ZTVhLWNlNzhlY2Q1YjU3NyIsIm5iZiI6MTczNjYyODg4MSwiY3NyZiI6IjY0ZjhiZDk1LTA5NDItNGE2NC1hOGVhLWQ0YjQ4MDFiZjM1NyIsImV4cCI6MTczNzIzMzY4MX0.EyQzIdOwWCUDK_yOnBQtGYVTywMLGJkwYPMog_Qr1nE','2025-01-11 20:51:48','2025-01-18 20:54:42',0),('41ab4aa1-7d9d-445c-bdd5-16a9e8bd535c','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYzMzUyNywianRpIjoiN2RhYjAxMzAtZDU0ZC00YWYzLTgxMWItZjE2MTM4M2JkYzYxIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjYzMzUyNywiY3NyZiI6IjA0MTcwMTUxLTA2MWYtNDRhZC1iYWMzLWQzYTViYjUxNmNjZCIsImV4cCI6MTczNzIzODMyN30.Fhqfrvfv8CwSNAN7IelrSxMdUpM2sklH5ecm5bTENXc','2025-01-11 22:01:08','2025-01-18 22:12:07',0),('447de474-8d55-4fa4-88d7-8531d69b617c','169a89f6-ee54-416d-857e-70676519a95f','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYyOTM1NywianRpIjoiMzUzNGI5YzgtMDE5Ni00ODAxLThiNDItZWVhODY2YmU4NzhhIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjE2OWE4OWY2LWVlNTQtNDE2ZC04NTdlLTcwNjc2NTE5YTk1ZiIsIm5iZiI6MTczNjYyOTM1NywiY3NyZiI6Ijk5OWVjMGI1LWU3ODctNDFhYi05ZDYyLTY2MGVlMWU4YTMzNiIsImV4cCI6MTczNzIzNDE1N30.FlSUcz02Y5tcPO3obvPCpKqIqBglOfOt-ait87dkCao','2025-01-11 21:02:21','2025-01-18 21:02:38',0),('5d914d2a-73db-4e27-b3f7-eea2560481d8','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjU1OTM3OSwianRpIjoiZGZkNzhkM2YtOTNmYi00MjdjLTllYTYtMDFlM2U2YzdhOTJmIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjU1OTM3OSwiY3NyZiI6IjY2NmUxYjBjLTU1NjgtNDExNy1iOGNhLTBiZjJiNmJkMjI3YSIsImV4cCI6MTczNzE2NDE3OX0.yYTREV06PUctFq7fGPqcsCtdtVUTC-JYuRUUokEgV98','2025-01-11 01:32:44','2025-01-18 01:36:19',0),('61f13c58-c03b-413b-bdd0-fdabccd55a9f','5d48727d-c776-4031-a0ca-c696b6cc790a','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYzMDc3NywianRpIjoiZDBlNGY2NTItZjNjNy00ODI5LTkyMGYtZGYzOTg4MDBlODMyIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjVkNDg3MjdkLWM3NzYtNDAzMS1hMGNhLWM2OTZiNmNjNzkwYSIsIm5iZiI6MTczNjYzMDc3NywiY3NyZiI6IjE1MjM0MjM3LWE4OWUtNDUxNS05MzhjLWUxOGFlOTczZjdmOSIsImV4cCI6MTczNzIzNTU3N30.9Yqd_vARYHdZiC7YaY6kjHUnwGOmnARyw5YV_6Ltcag','2025-01-11 21:08:05','2025-01-18 21:26:18',0),('7e387544-118f-4c4f-ae0f-f169b0d81b47','5d48727d-c776-4031-a0ca-c696b6cc790a','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYzNDUwOCwianRpIjoiNWI3ZGU4YTEtNWE1Ni00ZWJlLWI1MDYtNGE5ODMxNjI0OWJmIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjVkNDg3MjdkLWM3NzYtNDAzMS1hMGNhLWM2OTZiNmNjNzkwYSIsIm5iZiI6MTczNjYzNDUwOCwiY3NyZiI6ImZiMzgxZGVjLTRjNmQtNDY4Yy04YTE4LTBjY2QyYTUwNzlmOSIsImV4cCI6MTczNzIzOTMwOH0.CqP-nDDZV8RL0X0od7u2Lbv-OpQ76x8ZSBOL9V9r1mc','2025-01-11 22:21:46','2025-01-18 22:28:28',0),('87f5c04b-03b7-437d-8151-58f2599778ab','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjU1NTMwMSwianRpIjoiYmJhNjc5OTctZDg5OC00YmYzLTk5MmUtMzI4NDg0ZTYxNWJiIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjU1NTMwMSwiY3NyZiI6ImQ4NzlmMzA3LTc5ZTEtNGNkMi1hMzEyLWEzNTk5MjViNThmMCIsImV4cCI6MTczNzE2MDEwMX0.xtbXdYvD168zKA4c75F15VU5Pzu6aQPxxkKTPpEsph0','2025-01-11 00:18:12','2025-01-18 00:28:21',0),('a35fd8a0-bbfc-4cfd-b827-b1b6356f3b1d','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjU1OTAyMiwianRpIjoiZDA5NGFmYmMtYjQ4OS00Yzk3LTgyYmMtMTFmYjFlMmEwMjE1IiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjU1OTAyMiwiY3NyZiI6IjNmMWJmZjNlLTY3OGMtNDEzNi1iMGU5LTU1NjhkNTgzNmFlMSIsImV4cCI6MTczNzE2MzgyMn0.eRJmG0shLovxDBLfgnVCwHkMR-7CIwA9t6R-lwvmZKI','2025-01-11 01:11:57','2025-01-18 01:30:23',0),('b3ce0e88-6888-4c21-8b40-61e0c815c7c8','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYwNjczNywianRpIjoiZmM1N2IyNTctYmNlNi00Y2MwLWI4NjYtOWQ2YjJhZTM3NTkzIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjYwNjczNywiY3NyZiI6IjI0YmI3Mzk0LTNlNGMtNDllNS04YTQ2LTViMWRkZDk2Njk5YyIsImV4cCI6MTczNzIxMTUzN30.w0iwJFwr_0yWp43pm_2_a5rps52-ib8GUx5qG7oiNVQ','2025-01-11 14:42:49','2025-01-18 14:45:38',0),('b5291e3e-9b6d-43ed-b6ff-09ec6b0eb391','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYyOTI3NSwianRpIjoiYTNjYmE1MWItODM3Yy00YTg4LWIwZDEtNTg1NTg4YzczY2Q2IiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjYyOTI3NSwiY3NyZiI6ImRmOTVlNjI4LTliMDctNDg3MS05YTA2LTVlYjVlYTU4NzEwMCIsImV4cCI6MTczNzIzNDA3NX0.u_fv9QFjmls9SdYGEjaLoWqsyrgMMNCwJ4POOPpGSss','2025-01-11 20:57:51','2025-01-18 21:01:15',0),('bb5df5ce-d907-4168-9d55-3b7e6d393a4f','5d48727d-c776-4031-a0ca-c696b6cc790a','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYzMDEwNSwianRpIjoiYzRiZmU1MTctZWUxZi00NWU5LThhODktOWRkNWE5ZDVmMWFhIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjVkNDg3MjdkLWM3NzYtNDAzMS1hMGNhLWM2OTZiNmNjNzkwYSIsIm5iZiI6MTczNjYzMDEwNSwiY3NyZiI6Ijc3ZjEwZGI3LTIyYWItNDI1NC05NmRhLTQxOTU2ODE2NmRmYSIsImV4cCI6MTczNzIzNDkwNX0.lGRQv5Jm9snSr6mIzLsO5MNeXbz1eqN8hc4erTPyL50','2025-01-11 21:08:05','2025-01-18 21:15:06',0),('bef9ae53-c60e-41ff-9bd0-c1fc4d3d38a5','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYyOTMwNCwianRpIjoiYTQ0ZjEwN2MtMDA2NC00YmIxLWJjYzUtNWZlNzIyYmYzMzUzIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjYyOTMwNCwiY3NyZiI6ImFjOWVjMjIzLTdhMzctNGVlNy05YmQ3LWM5ZDkzZWU5MGYwOSIsImV4cCI6MTczNzIzNDEwNH0.2_obFCphBjjg6uH8yEZFZDGZ82ieSryRxR0qcx_M20I','2025-01-11 20:57:51','2025-01-18 21:01:45',0),('cbe25bfb-c538-4f06-a229-d74b3ed23214','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYyOTI5MSwianRpIjoiODAyZjBkNWMtNTdjYS00ZjM3LTg0MzAtNjlkNzZkZjE3YjVlIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjYyOTI5MSwiY3NyZiI6IjgwNDE1NmJkLTRlY2MtNDVmMC1iMWFlLThmNWZiMzg1MzYzMCIsImV4cCI6MTczNzIzNDA5MX0.fI5rWmi2FqEjAC1kesctym7EQdaOnyBDyt3ZqVshdGo','2025-01-11 20:57:51','2025-01-18 21:01:31',0),('cc2376c3-2716-449f-8f77-181eabbebbbd','0e7f2448-38f4-4d2c-8e5a-ce78ecd5b577','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYzMDMyOCwianRpIjoiMGZhZTA2MDctZGExNS00NDc4LThlY2ItYTAxOTIwOTU0MzIxIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjBlN2YyNDQ4LTM4ZjQtNGQyYy04ZTVhLWNlNzhlY2Q1YjU3NyIsIm5iZiI6MTczNjYzMDMyOCwiY3NyZiI6IjRhZWQ5NDliLTcxYTItNDU3Yi04ODYxLTNmMmI2MzkwZmZlYyIsImV4cCI6MTczNzIzNTEyOH0.hcOnd7Hb5mmH7-0XP8UVgBl2-4idKJfZSoO-m8Z5NWk','2025-01-11 21:08:03','2025-01-18 21:18:49',0),('d23cfca5-a73c-48d4-b063-65164f74a60a','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYyOTUwMCwianRpIjoiYjUxYTJlNDItMzA3NC00OWQ2LWJiOWUtZDlkYTgwMjUyMDBhIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjYyOTUwMCwiY3NyZiI6IjU2Yzk0OGIwLThjOTYtNDI4Zi1iNjU0LTNmYWJiZjU5M2FkOSIsImV4cCI6MTczNzIzNDMwMH0.rQYyjZOQEk10VGRPcQ2QV3SDL9X_c38sBo5I6USoowk','2025-01-11 21:02:21','2025-01-18 21:05:00',0),('d293c5b9-02fc-48f2-be81-6199063da715','5d48727d-c776-4031-a0ca-c696b6cc790a','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYxMDg2MCwianRpIjoiOGU3ODIyMWUtMzI3Mi00OGQwLWE3ZWMtNmI3NzAxZmE5ZjAxIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjVkNDg3MjdkLWM3NzYtNDAzMS1hMGNhLWM2OTZiNmNjNzkwYSIsIm5iZiI6MTczNjYxMDg2MCwiY3NyZiI6IjIzZmFjNmJlLTkyNjItNGM3OS05MDNlLTYyMTZkMTZlZWRhMiIsImV4cCI6MTczNzIxNTY2MH0._SmfIkb_nBeveNBBQp_EP8nf3qjVjxU4fp9-BaHFa_g','2025-01-11 15:53:47','2025-01-18 15:54:21',0),('dc0ea54f-c26f-4aa5-8e4c-0d3ed15efe28','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYzMTQ1MSwianRpIjoiYTQxMDk2YzUtNTc1MC00MWQxLThkOGYtYmQ3NzI1MjA2Y2JlIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjYzMTQ1MSwiY3NyZiI6ImRhNjJmMGU4LTMwNTItNDUzMC04Y2ZkLWVhNGFhZjViZjU2MCIsImV4cCI6MTczNzIzNjI1MX0.JEpAY4nWinD8Gx2dzrZkP8rw8MRDOWt_cYw7Q7J6NPw','2025-01-11 21:08:43','2025-01-18 21:37:32',0),('ece3ff88-6e93-40ad-beca-63a4d8727ed7','0e7f2448-38f4-4d2c-8e5a-ce78ecd5b577','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjYwMjY4NiwianRpIjoiMzYxZWFhMzctYzczMy00OTRkLWJhMjAtY2ViZjdmYTU0ZDdlIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjBlN2YyNDQ4LTM4ZjQtNGQyYy04ZTVhLWNlNzhlY2Q1YjU3NyIsIm5iZiI6MTczNjYwMjY4NiwiY3NyZiI6ImRkOWViNTQwLTRhMTMtNDI1OC1hMTJlLTM0MTI4MmZhY2VjZiIsImV4cCI6MTczNzIwNzQ4Nn0.UW6h4edlDyyQLccHKm-CgSOWDljgHqR2tIXT4-ASZgM','2025-01-11 14:36:01','2025-01-18 14:38:06',0),('f2099fc3-196e-4f0c-9dd7-6bda0c5aae50','2335631a-a5ba-42d3-96f5-d22cfc214054','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTczNjU1OTEzOSwianRpIjoiYTMzY2U2ZWUtZGJjYy00MDZhLTliYjAtOGRlYTkxOGUzZGMzIiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjIzMzU2MzFhLWE1YmEtNDJkMy05NmY1LWQyMmNmYzIxNDA1NCIsIm5iZiI6MTczNjU1OTEzOSwiY3NyZiI6IjdhMjYzOWVhLWFjM2EtNGJiNS1iNjA4LWQzNzA4ZDg2MzhmYSIsImV4cCI6MTczNzE2MzkzOX0.H3r1oM8K5AkB4bXcoXmmjyV_sAyMH9U1KWwEpCEeMR8','2025-01-11 01:11:57','2025-01-18 01:32:19',0);
/*!40000 ALTER TABLE `authToken` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `branch`
--

DROP TABLE IF EXISTS `branch`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `branch` (
  `id` varchar(130) NOT NULL,
  `company_id` varchar(130) DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(120) NOT NULL,
  `phone` varchar(120) NOT NULL,
  `address` varchar(120) NOT NULL,
  `visits` int DEFAULT NULL,
  `is_hidden` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `company_id` (`company_id`),
  CONSTRAINT `branch_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `branch`
--

LOCK TABLES `branch` WRITE;
/*!40000 ALTER TABLE `branch` DISABLE KEYS */;
INSERT INTO `branch` VALUES ('829ccca7-4123-4f13-a785-a410aa2f3ae3','4144bb73-3945-4d6d-82d2-36f6494c94b0','TechCorp Main','main@techcorp.com','1234567890','123 Tech Street',7,0),('ace1af42-bca2-411d-91d9-bde375544c87','5313149f-6bbf-4d8e-ad17-7e0c54df2963','HealthPlus Central','central@healthplus.com','0987654321','456 Health Avenue',0,NULL);
/*!40000 ALTER TABLE `branch` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `category`
--

DROP TABLE IF EXISTS `category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `category` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `category`
--

LOCK TABLES `category` WRITE;
/*!40000 ALTER TABLE `category` DISABLE KEYS */;
INSERT INTO `category` VALUES (4,'Education'),(2,'Healthcare'),(3,'Retail'),(1,'Technology');
/*!40000 ALTER TABLE `category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `company`
--

DROP TABLE IF EXISTS `company`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `company` (
  `id` varchar(130) NOT NULL,
  `name` varchar(32) NOT NULL,
  `email` varchar(132) NOT NULL,
  `phone` varchar(132) DEFAULT NULL,
  `description` varchar(132) NOT NULL,
  `website` varchar(132) NOT NULL,
  `business_registration` varchar(132) DEFAULT NULL,
  `social_links` varchar(132) NOT NULL,
  `logo` varchar(120) NOT NULL,
  `category` int DEFAULT NULL,
  `address` varchar(120) NOT NULL,
  `created_at` varchar(120) NOT NULL,
  `visits` int DEFAULT NULL,
  `verified` int DEFAULT NULL,
  `is_hidden` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `business_registration` (`business_registration`),
  KEY `category` (`category`),
  CONSTRAINT `company_ibfk_1` FOREIGN KEY (`category`) REFERENCES `category` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `company`
--

LOCK TABLES `company` WRITE;
/*!40000 ALTER TABLE `company` DISABLE KEYS */;
INSERT INTO `company` VALUES ('0d28982c-850d-47a8-b477-defcc1e6b7bf','akram lite','zzpepsi@gmail.com','0711111133','Good companyy','https://www.pzzzepsi.com/','2000-02-02','facebook-pepsi fbee-instagram-pepsi_instee-linkedin-eeeee','aaaaaaaaaaaaaaa',1,'Algierrs 16','2025-01-10 21:03:40.392845',0,0,0),('2c4be26c-744b-4547-96ba-3032bd1c4a18','adidas','loulouyoucef5@gmail.com','013645879777','description','adidas.com',NULL,'afzezfqp','logo',1,'address','2025-01-10 22:07:57.450978',0,0,0),('4144bb73-3945-4d6d-82d2-36f6494c94b0','my company','info@techcorp.com','1234567890','Leading technology solutions provider.','https://techcorp.com','TC12345','facebook.com++https://linkedin.com/company/techcorp','https://llywvssiygqpkshmhrts.supabase.co/storage/v1/object/public/Users/images/wallpaper1.png?',1,'123 Tech Street','2024-12-12',928,0,0),('5313149f-6bbf-4d8e-ad17-7e0c54df2963','HealthPlus','contact@healthplus.com','0987654321','Innovative healthcare services.','https://healthplus.com','HP98765','https://facebook.com/healthplus','https://llywvssiygqpkshmhrts.supabase.co/storage/v1/object/public/Users/images/wallpaper.png?',2,'456 Health Avenue','2024-12-12',22,0,0),('8d634fd6-8cb0-4797-92e6-aa4d4492c6f2','Ooredoo','ooredoo@gmail.com','0711111135','Good companyyyyyyyyyy','https://www.ooredoo.dz/',NULL,'facebook-ooredooFb-instagram-ooredooInst-linkedin-ooredooLi','https://www.gAOore',1,'annaba','2025-01-10 20:36:33.007805',0,0,0),('981b773e-d3db-4411-8cef-2c0eefccc96f','pepsi','pepsi@gmail.com','0711111111','Good company','https://www.pepsi.com/','2009-12-09','facebook-pepsi fb-instagram-pepsi_inst-linkedin-pepsili','https://images.app.goo.gl/nTLDWYMTaz4UMkrz8',1,'Algiers 16','2025-01-10 21:05:14.793476',0,0,0),('986273c0-c6bd-4de3-becb-ce856dbcfc7c','name','email@email.com','013645879777','description','website',NULL,'facebook1+insta+linkedin','logo',1,'address','2025-01-10 20:52:39.981206',0,0,0),('aafaf8c4-3523-41ba-b153-bc5c0101eea4','iheb','benamraneakram23@gmail.com','013645879777','description','iheb.com',NULL,'affszezfqppp','logo',1,'address','2025-01-10 22:23:36.818723',1,0,0),('afcc5bd4-16c5-4521-ae3a-83b8ab11e068','aakram lite','zzpeapsi@gmail.com','0711211133','Good  companyyyzzz','https://www.pazzzepsi.com/',NULL,'facebook2+insta+linkedin','aaaaaaaaaaaaaaaaa',1,'Algiearrs 16','2025-01-10 20:32:16.653024',0,0,0),('df4cbd19-603f-4f06-bb34-58e8771436d1','ihebbb','mekidecheiheb900@gmail.com','013645879777','description','ihebnnn.com',NULL,'affszezfqppppp','logo',1,'address','2025-01-10 22:28:46.885060',0,0,0);
/*!40000 ALTER TABLE `company` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `company_register`
--

DROP TABLE IF EXISTS `company_register`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `company_register` (
  `id` varchar(130) NOT NULL,
  `name` varchar(32) NOT NULL,
  `email` varchar(132) NOT NULL,
  `admin_email` varchar(132) NOT NULL,
  `phone` varchar(132) DEFAULT NULL,
  `description` varchar(132) NOT NULL,
  `website` varchar(132) NOT NULL,
  `business_registration` varchar(132) DEFAULT NULL,
  `social_links` varchar(132) NOT NULL,
  `logo` varchar(500) NOT NULL,
  `category` int DEFAULT NULL,
  `address` varchar(120) NOT NULL,
  `is_hidden` tinyint(1) DEFAULT NULL,
  `created_at` varchar(120) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `social_links` (`social_links`),
  UNIQUE KEY `website` (`website`),
  UNIQUE KEY `business_registration` (`business_registration`),
  KEY `category` (`category`),
  CONSTRAINT `company_register_ibfk_1` FOREIGN KEY (`category`) REFERENCES `category` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `company_register`
--

LOCK TABLES `company_register` WRITE;
/*!40000 ALTER TABLE `company_register` DISABLE KEYS */;
INSERT INTO `company_register` VALUES ('035f453a-37c6-4fec-840c-535da0b06364','name','email@email.com','admin_email@email.com','013645879777','description','website',NULL,'facebook1+insta+linkedin','logo',1,'address',1,'2025-01-10 21:31:35'),('10851c92-d177-4469-b97b-f9fc5dd2d7b5','aakram lite','zzpeapsi@gmail.com','pepzazsi1@gmail.com','0711211133','Good  companyyyzzz','https://www.pazzzepsi.com/',NULL,'facebook2+insta+linkedin','aaaaaaaaaaaaaaaaa',1,'Algiearrs 16',1,'2025-01-10 21:31:35'),('22836c5b-ba2c-4df1-91b9-53a9ef7ee336','Ooredoo','ooredoo@gmail.com','Ooredoo@gmail.com','0711111135','Good companyyyyyyyyyy','https://www.ooredoo.dz/',NULL,'facebook-ooredooFb-instagram-ooredooInst-linkedin-ooredooLi','https://www.gAOore',1,'annaba',1,'2025-01-10 21:31:35'),('26cc8041-08cb-401f-a3f3-8018ccc38dc9','akram lite','zzpepsi@gmail.com','pepzzsi1@gmail.com','0711111133','Good companyy','https://www.pzzzepsi.com/','2000-02-02','facebook-pepsi fbee-instagram-pepsi_instee-linkedin-eeeee','aaaaaaaaaaaaaaa',1,'Algierrs 16',1,'2025-01-10 21:31:35'),('6b9dfd63-84a6-41bf-b6cd-51ce6bc1f997','iheb','benamraneakram23@gmail.com','admin_email3@email.com','013645879777','description','iheb.com',NULL,'affszezfqppp','logo',1,'address',1,'2025-01-10 23:23:23.133252'),('7817aa7e-77b6-4e06-a943-d5bf5f7113cd','pepsi','pepsi@gmail.com','pepsi1@gmail.com','0711111111','Good company','https://www.pepsi.com/','2009-12-09','facebook-pepsi fb-instagram-pepsi_inst-linkedin-pepsili','https://images.app.goo.gl/nTLDWYMTaz4UMkrz8',1,'Algiers 16',1,'2025-01-10 21:31:35'),('d16fb382-50f6-4b4a-b52a-ad3071285622','adidas','loulouyoucef5@gmail.com','admin_email2@email.com','013645879777','description','adidas.com',NULL,'afzezfqp','logo',1,'address',1,'2025-01-10 23:05:29.976554'),('df612784-14b8-4fb4-b73b-438cc3d30ae2','ihebbb','mekidecheiheb900@gmail.com','admin_email4@email.com','013645879777','description','ihebnnn.com',NULL,'affszezfqppppp','logo',1,'address',1,'2025-01-10 23:28:36.793418'),('f6b632f4-0741-4d32-b324-2ff97d3a6349','Tech Solutions Inc.','info@techsolutions.com','admin@techsolutions.com','0234569784','Leading provider of innovative tech solutions.','https://www.techsolutions.com','BR123456789','https://www.linkedin.com/company/techsolutions','https://example.com/logo.png',1,'1234 Innovation Lane, Silicon Valley, CA',1,'2025-01-10 21:31:35'),('f8ec7915-0bf2-4249-970f-901e95d8e0e4','mecccccc','loloyoucef5@gmail.com','admin_email99@email.com','013645879777','description','mecccc.com',NULL,'affszaaaezfqppppp','logo',1,'address',1,'2025-01-11 00:16:21.622159');
/*!40000 ALTER TABLE `company_register` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `company_users`
--

DROP TABLE IF EXISTS `company_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `company_users` (
  `id` varchar(130) NOT NULL,
  `company_id` varchar(130) DEFAULT NULL,
  `user_id` varchar(130) DEFAULT NULL,
  `guest_id` varchar(130) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `company_id` (`company_id`),
  KEY `guest_id` (`guest_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `company_users_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`) ON DELETE CASCADE,
  CONSTRAINT `company_users_ibfk_2` FOREIGN KEY (`guest_id`) REFERENCES `guest` (`id`) ON DELETE CASCADE,
  CONSTRAINT `company_users_ibfk_3` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `company_users`
--

LOCK TABLES `company_users` WRITE;
/*!40000 ALTER TABLE `company_users` DISABLE KEYS */;
INSERT INTO `company_users` VALUES ('6af614a6-82ab-44e2-ab28-d5ad134a7caa','aafaf8c4-3523-41ba-b153-bc5c0101eea4','2335631a-a5ba-42d3-96f5-d22cfc214054',NULL),('c4c931f9-8dcf-49b3-94e6-065fe272c4a3','4144bb73-3945-4d6d-82d2-36f6494c94b0','2335631a-a5ba-42d3-96f5-d22cfc214054',NULL),('cd3520d7-46ab-4c9a-a334-a21930d4833a','4144bb73-3945-4d6d-82d2-36f6494c94b0','4478d164-f619-4715-b6ca-10c0e5466093',NULL),('efad0b13-36db-403f-9e04-8b7892414f03','4144bb73-3945-4d6d-82d2-36f6494c94b0','183aad54-9ffb-42e2-9424-a181e64c7678',NULL),('fea5404a-db47-4471-9945-d63196c96e63','4144bb73-3945-4d6d-82d2-36f6494c94b0','e975974b-784c-4187-a5da-cb8439bd300a',NULL);
/*!40000 ALTER TABLE `company_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flagged`
--

DROP TABLE IF EXISTS `flagged`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flagged` (
  `id` varchar(130) NOT NULL,
  `review_id` varchar(130) DEFAULT NULL,
  `description` varchar(120) DEFAULT NULL,
  `user_id` varchar(130) DEFAULT NULL,
  `flagged_at` varchar(120) NOT NULL,
  `is_hidden` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `review_id` (`review_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `flagged_ibfk_1` FOREIGN KEY (`review_id`) REFERENCES `review` (`id`) ON DELETE CASCADE,
  CONSTRAINT `flagged_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flagged`
--

LOCK TABLES `flagged` WRITE;
/*!40000 ALTER TABLE `flagged` DISABLE KEYS */;
INSERT INTO `flagged` VALUES ('0703ab40-94f0-4693-b079-942807416056','11988ec4-05c5-4fcd-95aa-8cce21f0f1b8','Flagging for moderation','0e7f2448-38f4-4d2c-8e5a-ce78ecd5b577','2025-01-11 15:26:24.828079',0),('1e283dd8-67a8-469d-ace0-2836b21876a9','b27ca068-4240-4251-a61e-399ee4a9f09e','Flagging for moderation','0e7f2448-38f4-4d2c-8e5a-ce78ecd5b577','2025-01-11 15:28:36.876603',0),('bca29c58-4746-4576-bd66-d22ca4c846e0','7f4d7d5b-5d58-493f-a333-b53b846e856c','Flagging for moderation','0e7f2448-38f4-4d2c-8e5a-ce78ecd5b577','2025-01-11 15:28:20.266742',0),('d6b97624-d2e4-4dc7-ac3e-8007113af8e9','42d73b92-763c-4b19-8bb2-0b0c2ab9b8bb','Flagging for moderation','0e7f2448-38f4-4d2c-8e5a-ce78ecd5b577','2025-01-11 15:47:57.510621',0),('dedd3965-e38a-4c5d-84df-dfccc264582b','b655ca7b-15d9-4964-b688-994209080d20','Flagging for moderation','0e7f2448-38f4-4d2c-8e5a-ce78ecd5b577','2025-01-11 15:32:23.140007',0);
/*!40000 ALTER TABLE `flagged` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `guest`
--

DROP TABLE IF EXISTS `guest`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guest` (
  `id` varchar(130) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guest`
--

LOCK TABLES `guest` WRITE;
/*!40000 ALTER TABLE `guest` DISABLE KEYS */;
/*!40000 ALTER TABLE `guest` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `likes`
--

DROP TABLE IF EXISTS `likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `likes` (
  `id` varchar(130) NOT NULL,
  `review_id` varchar(130) DEFAULT NULL,
  `user_id` varchar(130) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `review_id` (`review_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `likes_ibfk_1` FOREIGN KEY (`review_id`) REFERENCES `review` (`id`) ON DELETE CASCADE,
  CONSTRAINT `likes_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `likes`
--

LOCK TABLES `likes` WRITE;
/*!40000 ALTER TABLE `likes` DISABLE KEYS */;
INSERT INTO `likes` VALUES ('0fe1f7b1-1493-4e5c-ac0a-f7f5c975a69d','cda40800-bccb-45f7-a22a-448e0a57de5f','2335631a-a5ba-42d3-96f5-d22cfc214054'),('8615f920-5f03-4b6f-8bdc-23827f7ed07a','cda40800-bccb-45f7-a22a-448e0a57de5f','e975974b-784c-4187-a5da-cb8439bd300a'),('b7d0ca5b-0865-445d-8209-47365606e69c','fe06e0a5-ed91-43bf-b7f8-ae1297b7dfed','e975974b-784c-4187-a5da-cb8439bd300a'),('ccb067b3-8b0b-44c4-82d2-1d2e57193d2c','8f5d2873-97c8-4347-8730-65814bcc1da5','e975974b-784c-4187-a5da-cb8439bd300a'),('fde3b7ec-fe0e-4abb-8e6f-b60f05efaff3','ff35e0a6-e83e-442b-9752-5fb388d0bb4a','e975974b-784c-4187-a5da-cb8439bd300a');
/*!40000 ALTER TABLE `likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `otp`
--

DROP TABLE IF EXISTS `otp`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `otp` (
  `id` varchar(130) NOT NULL,
  `otp` varchar(120) DEFAULT NULL,
  `email` varchar(120) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `otp`
--

LOCK TABLES `otp` WRITE;
/*!40000 ALTER TABLE `otp` DISABLE KEYS */;
INSERT INTO `otp` VALUES ('014d6d81-cd7a-4b37-8f22-ac7a6bc9d761','383600','iheb.dia.el.hak.mekideche@ensia.edu.dz'),('5c0481c9-76bb-4125-8cf5-f67db47355d8','445347','iheb.dia.el.hak.mekideche@ensia.edu.dz');
/*!40000 ALTER TABLE `otp` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `response`
--

DROP TABLE IF EXISTS `response`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `response` (
  `id` varchar(130) NOT NULL,
  `review_id` varchar(130) DEFAULT NULL,
  `description` varchar(120) DEFAULT NULL,
  `user_id` varchar(130) DEFAULT NULL,
  `is_hidden` tinyint(1) DEFAULT NULL,
  `created_at` varchar(120) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `review_id` (`review_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `response_ibfk_1` FOREIGN KEY (`review_id`) REFERENCES `review` (`id`),
  CONSTRAINT `response_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `response`
--

LOCK TABLES `response` WRITE;
/*!40000 ALTER TABLE `response` DISABLE KEYS */;
/*!40000 ALTER TABLE `response` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `review`
--

DROP TABLE IF EXISTS `review`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `review` (
  `id` varchar(130) NOT NULL,
  `user_id` varchar(130) DEFAULT NULL,
  `branch_id` varchar(130) DEFAULT NULL,
  `title` varchar(120) DEFAULT NULL,
  `description` varchar(120) DEFAULT NULL,
  `rating` float NOT NULL,
  `created_at` varchar(120) NOT NULL,
  `tags` varchar(120) NOT NULL,
  `is_anonymous` tinyint(1) DEFAULT NULL,
  `is_hidden` tinyint(1) DEFAULT NULL,
  `product_quality` float NOT NULL,
  `price` float NOT NULL,
  `delivery_speed` float NOT NULL,
  `ease_of_use` float NOT NULL,
  `customer_service` float NOT NULL,
  `company_id` varchar(130) DEFAULT NULL,
  `date_of_experience` varchar(120) NOT NULL,
  `city` varchar(120) DEFAULT NULL,
  `country` varchar(120) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `branch_id` (`branch_id`),
  KEY `user_id` (`user_id`),
  KEY `company_id` (`company_id`),
  CONSTRAINT `review_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`id`) ON DELETE CASCADE,
  CONSTRAINT `review_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `review_ibfk_3` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `review`
--

LOCK TABLES `review` WRITE;
/*!40000 ALTER TABLE `review` DISABLE KEYS */;
INSERT INTO `review` VALUES ('11988ec4-05c5-4fcd-95aa-8cce21f0f1b8','183aad54-9ffb-42e2-9424-a181e64c7678','ace1af42-bca2-411d-91d9-bde375544c87','aaaaaa','alggggggggggggggg',1,'2025-01-09 15:25:46.553065','',0,0,1,1,1,1,1,NULL,'',NULL,NULL),('1b390e2f-f83e-45a8-a02a-b0d53dc74207','2335631a-a5ba-42d3-96f5-d22cfc214054',NULL,NULL,'sdfgbhnjm,.dfghjklsdfvgbnm,sdfghjkldf',4,'2025-01-11 18:47:34.328137','',1,0,4,4,4,4,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','2025-01-11 18:47:34.140615',NULL,NULL),('42d73b92-763c-4b19-8bb2-0b0c2ab9b8bb','183aad54-9ffb-42e2-9424-a181e64c7678','ace1af42-bca2-411d-91d9-bde375544c87',NULL,'alggggggggggggggg',1,'2025-01-09 14:30:00.517928','',0,0,1,1,1,1,1,NULL,'',NULL,NULL),('4e85b9cf-fcaa-4696-b24d-c27be26e8f87','2335631a-a5ba-42d3-96f5-d22cfc214054',NULL,NULL,'sdcfvgbhnjm,dcfvgbhnjmk,',3,'2025-01-11 18:30:46.094546','',0,0,4,3,4,4,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','2025-01-11 18:30:45.909216',NULL,NULL),('67ba19ef-d564-40d7-bd9d-b923285127d5','183aad54-9ffb-42e2-9424-a181e64c7678','ace1af42-bca2-411d-91d9-bde375544c87',NULL,'alggggggggggggggg',1,'2025-01-11 22:28:19.456589','',0,0,1,1,1,1,1,NULL,'2022-10-12','Algiers','Algeria'),('726de491-f389-4835-a12d-daeac6edad26','183aad54-9ffb-42e2-9424-a181e64c7678','ace1af42-bca2-411d-91d9-bde375544c87',NULL,'alggggggggggggggg',1,'2025-01-11 21:43:05.400862','',0,0,1,1,1,1,1,NULL,'2022-10-12','Unknown','Unknown'),('7f4d7d5b-5d58-493f-a333-b53b846e856c','183aad54-9ffb-42e2-9424-a181e64c7678','ace1af42-bca2-411d-91d9-bde375544c87',NULL,'mbappe ok rolando',4,'2025-01-09 15:51:12.654476','',0,0,4,4,4,4,4,NULL,'',NULL,NULL),('7fe20dc1-9aba-42fb-8f1f-4211ef9f255b','4478d164-f619-4715-b6ca-10c0e5466093',NULL,NULL,'ergewtgtrhtyhetyherbrt',3,'2025-01-11 19:16:55.739491','',0,0,4,4,3,4,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','2025-01-11 19:16:53.988467',NULL,NULL),('8f5d2873-97c8-4347-8730-65814bcc1da5','183aad54-9ffb-42e2-9424-a181e64c7678',NULL,NULL,'i hebrks iheb mekideche',2,'2025-01-10 15:47:39.294293','',0,0,1,2,3,3,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','',NULL,NULL),('91b45a05-0157-401b-b12d-46e4ad1cdc94','183aad54-9ffb-42e2-9424-a181e64c7678','ace1af42-bca2-411d-91d9-bde375544c87',NULL,'alggggggggggggggg',1,'2025-01-09 16:03:07.721884','',0,0,1,1,1,1,1,NULL,'',NULL,NULL),('99d40a93-de2e-4412-b9a0-92d0c8f2ee13','2335631a-a5ba-42d3-96f5-d22cfc214054',NULL,NULL,'dfghnjmk,sdfghjksdfghjksdfghj',5,'2025-01-11 18:49:09.562263','',0,0,5,5,5,5,5,'4144bb73-3945-4d6d-82d2-36f6494c94b0','2025-01-11 18:49:09.379391',NULL,NULL),('b27ca068-4240-4251-a61e-399ee4a9f09e','183aad54-9ffb-42e2-9424-a181e64c7678','ace1af42-bca2-411d-91d9-bde375544c87',NULL,'mbambi rolando',4,'2025-01-09 15:33:35.309967','',0,0,4,4,4,4,4,NULL,'',NULL,NULL),('b655ca7b-15d9-4964-b688-994209080d20','183aad54-9ffb-42e2-9424-a181e64c7678','ace1af42-bca2-411d-91d9-bde375544c87',NULL,'ankara messi',4,'2025-01-09 18:38:08.071521','',0,0,4,4,4,4,4,NULL,'',NULL,NULL),('bca350c8-656f-4f64-b8fa-040cc86645b7','183aad54-9ffb-42e2-9424-a181e64c7678','ace1af42-bca2-411d-91d9-bde375544c87',NULL,'alggggggggggggggg',1,'2025-01-11 22:09:41.140861','',0,0,1,1,1,1,1,NULL,'2022-10-12','Ashburn','United States'),('cda40800-bccb-45f7-a22a-448e0a57de5f','e975974b-784c-4187-a5da-cb8439bd300a',NULL,NULL,'jari casillas',4,'2025-01-10 15:19:45.932201','',0,0,4,4,4,4,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','',NULL,NULL),('ddbab05b-8aed-4d38-bfcf-a532f1d2fc1c','2335631a-a5ba-42d3-96f5-d22cfc214054',NULL,NULL,'rfw;lrghrwoyblreihvliervowruhtrvunrvt',3,'2025-01-11 18:45:11.186841','',1,0,4,3,4,4,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','2025-01-11 18:45:10.998488',NULL,NULL),('e2ebcc4c-9f1b-424b-97bc-0663ba17b3d0','183aad54-9ffb-42e2-9424-a181e64c7678','ace1af42-bca2-411d-91d9-bde375544c87',NULL,'this a good player',4,'2025-01-10 14:33:07.967583','',0,0,4,4,4,4,4,NULL,'',NULL,NULL),('e65da70c-c9b3-42b4-9a95-528c024e14ca','2335631a-a5ba-42d3-96f5-d22cfc214054',NULL,NULL,'dcfvgbhnjmk,dfghjkldfghjkdfghj',3,'2025-01-11 18:39:07.455327','',1,0,4,4,3,4,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','2025-01-11 18:39:07.270142',NULL,NULL),('fe06e0a5-ed91-43bf-b7f8-ae1297b7dfed','183aad54-9ffb-42e2-9424-a181e64c7678',NULL,NULL,'mbappe no messi',4,'2025-01-10 14:56:36.859685','',0,0,4,4,4,4,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','',NULL,NULL),('ff35e0a6-e83e-442b-9752-5fb388d0bb4a','2335631a-a5ba-42d3-96f5-d22cfc214054',NULL,NULL,'odegaard ronlado',4,'2025-01-10 15:12:03.112051','',0,0,4,4,4,4,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','',NULL,NULL);
/*!40000 ALTER TABLE `review` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role`
--

DROP TABLE IF EXISTS `role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role`
--

LOCK TABLES `role` WRITE;
/*!40000 ALTER TABLE `role` DISABLE KEYS */;
INSERT INTO `role` VALUES (1,'admin'),(4,'branch_admin'),(3,'company_admin'),(2,'user');
/*!40000 ALTER TABLE `role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(130) NOT NULL,
  `email` varchar(120) NOT NULL,
  `password` varchar(120) NOT NULL,
  `name` varchar(50) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` int DEFAULT NULL,
  `company_id` varchar(130) DEFAULT NULL,
  `branch_id` varchar(130) DEFAULT NULL,
  `created_at` varchar(120) NOT NULL,
  `avatar` varchar(120) NOT NULL,
  `state` int NOT NULL,
  `last_login` varchar(120) NOT NULL,
  `is_hidden` tinyint(1) DEFAULT NULL,
  `otp_verified` tinyint(1) DEFAULT NULL,
  `city` varchar(120) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `branch_id` (`branch_id`),
  KEY `company_id` (`company_id`),
  KEY `role` (`role`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`id`) ON DELETE CASCADE,
  CONSTRAINT `users_ibfk_2` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`) ON DELETE CASCADE,
  CONSTRAINT `users_ibfk_3` FOREIGN KEY (`role`) REFERENCES `role` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('0527d49f-94f4-4c31-84c2-b5fbcd24ac8d','admin_email4@email.com','$2b$12$Eujq8FPNPNQMW0GXNhku7.gjfQH2z4DaFlRLb8/d3OEEDsWau0ET.','company.name admin',NULL,3,'df4cbd19-603f-4f06-bb34-58e8771436d1',NULL,'2025-01-10 22:28:47.850276','logo',0,'2025-01-10 22:28:47.850281',0,NULL,NULL),('05fa68ba-a894-4a23-93c7-7a06466b0557','admin_email2@email.com','$2b$12$kh9hz2OkXDhcoco7rXgaUOwWlWUzttE6zQo6ib8YqaBi3oc4o3i9S','company.name admin',NULL,3,'2c4be26c-744b-4547-96ba-3032bd1c4a18',NULL,'2025-01-10 22:07:58.408802','logo',0,'2025-01-10 22:07:58.408807',0,NULL,NULL),('064a100d-c4b7-497c-8633-85b7f0ef1363','iheb@gmail.com','$2b$12$pBlktE5NnzUXvKl291/iHOB003wCgQ.sALnFuahWtz.4QMJOgdQBe','iheb khbibch','0777778888',NULL,NULL,NULL,'2025-01-10 00:28:05.953939','https://avatar.iran.liara.run/public/boy',0,'2025-01-10 00:28:05.953944',0,NULL,NULL),('08aaebda-46c9-46a3-ac9a-a405787f6e1d','mohh@gmail.com','$2b$12$0XFp.NrADAt51kepU92wEe3NnYsOnZTNcUpIEUaLRuLxooeLa8PES','moh moh','0777777762',NULL,NULL,NULL,'2025-01-09 12:21:51.849357','https://avatar.iran.liara.run/public/boy',0,'2025-01-09 12:21:51.849363',0,NULL,NULL),('09080a53-df84-4de5-82c7-d4710e4667ec','akram5@gmail.com','$2b$12$v/44v3CHkidE9eB/7WWlGuXqlAHJYjbHuzxf.qpR7WZc77XDK/t8u','akram','0774406688',2,NULL,NULL,'2025-01-11 01:18:29.559959','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 01:18:29.559965',0,NULL,NULL),('0ac489dd-9b60-4141-b41a-a2d700d628a1','email6','$2b$12$/F6YVjdBkzOYQ4jL9IM5mOAD/1qHAlTxyP8Rm1pK2S6.dwX.BXQeO','name6',NULL,3,'4144bb73-3945-4d6d-82d2-36f6494c94b0',NULL,'2024-12-12 16:04:07.372683','avatar',1,'',NULL,NULL,NULL),('0e7f2448-38f4-4d2c-8e5a-ce78ecd5b577','admin1@email.com','$2b$12$oLFsSfrRkqQi0yPZS3lBZOP6fdlKYQKOBq4sHlnZ2yXikJEEHInOa','admin1','05456313535',1,NULL,NULL,'2025-01-11 14:37:59.570318','https://llywvssiygqpkshmhrts.supabase.co/storage/v1/object/public/Users/images/IMAGE 2023-12-01 08:39:28.jpg?',0,'2025-01-11 21:18:49.198548',0,NULL,NULL),('169a89f6-ee54-416d-857e-70676519a95f','lite23@gmail.com','$2b$12$VenlepiWBjKKfm3Xr3FQSOkOv8ITM6eTZP3GdbGHkB8fCCfnw4lvi','Lite','0793172754',2,NULL,NULL,'2025-01-11 01:21:30.683235','https://llywvssiygqpkshmhrts.supabase.co/storage/v1/object/public/Users/images/photo_2025-01-11_02-23-02.jpg?',0,'2025-01-11 21:02:38.143898',0,NULL,NULL),('172ad5da-3037-4b3d-8721-3f210d4733da','email5','$2b$12$F.oZcD.MpEk.8Z0AxxSbkePH9CmyGveR2gsH/QblAlKDBuAgRNje6','name5',NULL,3,'4144bb73-3945-4d6d-82d2-36f6494c94b0',NULL,'2024-12-12 16:03:48.798409','avatar',1,'',NULL,NULL,NULL),('183aad54-9ffb-42e2-9424-a181e64c7678','user1@email.com','$2b$12$kzHVC8codgELIolKiiFl2uXG8w2C4B25vlIc44hwZji8e8tEfTUpC','user 1','025788665655',2,NULL,NULL,'2025-01-09 13:51:34.564921','avatar',0,'2025-01-09 13:51:34.564928',0,NULL,NULL),('2335631a-a5ba-42d3-96f5-d22cfc214054','azuza@gmail.com','$2b$12$tqIb/aP23R2.6iTY5MeKn.E9Kz96eeE0v.ZUIxXGK.nu1A17vw9jO','Mekideche Iheb','0777777765',NULL,NULL,NULL,'2025-01-09 12:29:36.111818','https://llywvssiygqpkshmhrts.supabase.co/storage/v1/object/public/Users/images/photo_2025-01-10_01-48-06.jpg?',0,'2025-01-11 22:12:07.488358',0,NULL,NULL),('27549ae1-4ac6-4881-b182-81d8521b6454','sohaib@gmail.com','$2b$12$sK/JajYdYpgxT36Qbte6R.wjZELbmOHq01gn723jikIswSdrtydHu','sohaib mouadh','0777777760',NULL,NULL,NULL,'2025-01-09 11:49:43.665619','https://avatar.iran.liara.run/public/boy?username=sohaib%20mouadh',0,'2025-01-09 11:49:43.665625',0,NULL,NULL),('2cdb2f1c-a942-4d1a-a409-c87c20ebc346','email9','$2b$12$Sxpx2yAhZIXV2RKnIzQbZetGyonW1LUgOPbkQVJrkrfazQxKUzHVu','name9',NULL,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','829ccca7-4123-4f13-a785-a410aa2f3ae3','2024-12-12 16:25:07.257859','avatar',1,'',NULL,NULL,NULL),('318c5ec8-0408-4c0d-926f-e39d6e674887','akram112@gmail.com','$2b$12$2xwAcEdFreAO8OVc.kKEw.4qEeL6fGJDGgql4UVpCyky4su0vIkDG','akram','0773406669',NULL,NULL,NULL,'2025-01-11 01:11:59.959385','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 01:11:59.959391',0,NULL,NULL),('3833838a-d69d-4f09-afd5-f51130f34296','example@example.com','$2b$12$H26T.8sq/3pldj5cz9WsMeOS1zdoYml.LbfAgKXkkDh.CYN0vzyo.','John','1234567890',1,NULL,NULL,'2025-01-10 14:35:47.736826','https://example.com/avatar.jpg',0,'2025-01-10 14:35:47.736826',0,NULL,NULL),('394e8288-86a1-4e94-b640-98e008fdc969','litee@gmail.com','$2b$12$3AWHSQXrispUZzx2PGYtyulsA3FHQr6nEludn./zQJl9HtwjHwrfK','akram litee','0777777761',NULL,NULL,NULL,'2025-01-09 12:13:02.137045','https://avatar.iran.liara.run/public/boy',0,'2025-01-09 12:13:02.137051',0,NULL,NULL),('43373d77-603d-464f-850d-e7d95daed69d','akram3@gmail.com','$2b$12$oSRvRhts8jnEpeEvR.1lvedHNNN97FLNTiDzC/wpA2c9P/9wxFmDK','akram','0774406688',NULL,NULL,NULL,'2025-01-11 01:16:11.606068','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 01:16:11.606074',0,NULL,NULL),('4478d164-f619-4715-b6ca-10c0e5466093','me@gmail.com','$2b$12$37eaUZVsBcMVCkkrNO85sOmEyxv2j5kHznkAV9.zGqcg.HW5CD76O','youcef MHAMMDI','+69923123123',1,NULL,NULL,'2025-01-10 08:25:25.743611','https://llywvssiygqpkshmhrts.supabase.co/storage/v1/object/public/Users/images/Screenshot 2025-01-08 at 20.44.36.png?',0,'2025-01-10 08:25:25.743616',0,NULL,NULL),('4a33da5d-9f94-4ce9-a4d3-1fea61712424','youceff@gmail.com','$2b$12$XXqvOyQhfNmIoY69uBCOBeqw6fbyrhUSeof985NK3AVSUCzaasC5a','Youcef beza99','0773406666',NULL,NULL,NULL,'2025-01-11 00:58:11.051250','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 00:58:11.051255',0,NULL,NULL),('4e94f6c9-ec77-4ce0-862a-7cbb3e5bf116','Ooredoo@gmail.com','$2b$12$E.qlv4YMvtii7jXWPQjPbOJbMpmeJ60zgNldXWYpBfgK0u8EJjF0G','company.name admin',NULL,3,'8d634fd6-8cb0-4797-92e6-aa4d4492c6f2',NULL,'2025-01-10 20:36:33.987814','https://www.gAOore',0,'2025-01-10 20:36:33.987819',0,NULL,NULL),('513075d4-aa7a-44d3-afcd-34d5ca0bce53','moh@gmail.com','$2b$12$s9ccpZK7G7I.buOKBGXx1udluczGJ2uHDWNxG4HAwKU/JazAfS1Om','moh moh','0777777762',NULL,NULL,NULL,'2025-01-09 12:16:12.278692','https://avatar.iran.liara.run/public/boy',0,'2025-01-09 12:16:12.278697',0,NULL,NULL),('5a41a600-e81c-44ee-8711-6ae74cd3d4b3','admin_branch@emaillll.com','$2b$12$j0ghvm/49XA6KgSLwgh22utT63oiUdeG6bRPFLUUtIJyoe0JmOBwa','branch admin',NULL,3,'4144bb73-3945-4d6d-82d2-36f6494c94b0',NULL,'2025-01-11 14:09:05.153751','ffdsf',0,'2025-01-11 14:09:05.153751',0,NULL,NULL),('5c8601f6-9187-4743-aaac-f516b470f4e6','akram4@gmail.com','$2b$12$DgQ6.JfVSUoONr7i8WNTnOPFS1tgY6hWZ0dkBVV8z8tlKP.XEHMFi','akram','0774406688',NULL,NULL,NULL,'2025-01-11 01:17:37.829123','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 01:17:37.829129',0,NULL,NULL),('5d48727d-c776-4031-a0ca-c696b6cc790a','admin@emaillll.com','$2b$12$nHZYYMNQPnZB7AIxloHcZORrd0jBIkZQpdmSaiIiJTyNROMenUl1m','company admin',NULL,3,'4144bb73-3945-4d6d-82d2-36f6494c94b0',NULL,'2025-01-11 14:07:00.993179','ffdsf',0,'2025-01-11 22:28:28.646278',0,NULL,NULL),('6344bd22-9592-42e6-b598-6574d6e3ff7c','mohhh@gmail.com','$2b$12$KmZoed6W.K7ZmUu5NtBg5eQ3yY1q9DIT./sUaJxj5VaoI0YGJP9x2','moh moh','0777777762',NULL,NULL,NULL,'2025-01-09 12:26:17.610184','https://avatar.iran.liara.run/public/boy',0,'2025-01-09 12:26:17.610189',0,NULL,NULL),('6a7db0d1-8ac0-4230-8bc0-0771987749cf','a@email.com','$2b$12$XYzLdnemtm2VYXzEy9XpweH5qWEGTtpSzzTQsE9x078h3RMGBXQB2','aaaaaaaaaaaaaaaaaaaaaaaaaaa',NULL,2,NULL,NULL,'2025-01-10 00:39:58.190604','a',0,'2025-01-10 00:39:58.190609',0,NULL,NULL),('8133a693-4803-4b3b-9011-f11767c5b772','lite@gmail.com','$2b$12$b7sErsbSOmzJawNZL0NCGOEzswSgpYiOA40v04ctA3C7716BbVYnO','akram lite','0777777770',NULL,NULL,NULL,'2025-01-09 08:41:43.344121','https://avatar.iran.liara.run/public/boy?username=akram%20lite',0,'2025-01-09 08:41:43.344126',0,NULL,NULL),('845ccd42-9ed8-4f4b-a1a5-cfffb7c4aa99','user1@example.com','$2b$12$idU72Ge5.7edVVurXEBOlOI3.0VWCvblWFWIRwfSVEWCCxHfi7Cnu','John Doe','+123456789',1,NULL,NULL,'2024-12-14 13:34:44.327616','https://example.com/avatar.jpg',1,'2024-12-14 13:34:44.327622',0,NULL,NULL),('863c29ab-b0c2-41f1-a91f-1e6b489f69bd','admin_email3@email.com','$2b$12$3wsqvvEFMIxcNGBTNEWKqeKxMx1tLATXNbADqVby1CS/TRBvQUAMS','company.name admin',NULL,3,'aafaf8c4-3523-41ba-b153-bc5c0101eea4',NULL,'2025-01-10 22:23:37.773632','logo',0,'2025-01-10 22:23:37.773637',0,NULL,NULL),('8825f99a-029b-4439-82c0-6e5a3c3af9dd','admin21@email.com','$2b$12$GnAQDuN1xMq17uNcS3ua1ewt2pAC.TkeEop8Q6E5zDAeWbPiheWK.','iheb',NULL,3,'4144bb73-3945-4d6d-82d2-36f6494c94b0',NULL,'2025-01-09 20:40:54.348386','https://llywvssiygqpkshmhrts.supabase.co/storage/v1/object/public/Users/images/pexels-andiravsanjani-3678428.jpg?',0,'2025-01-09 20:40:54.348386',0,NULL,NULL),('88aa5a64-9fe9-4166-bd50-1c5085ce4e9c','akram1@gmail.com','$2b$12$u.gAFqVT.s2w62yq5xwDWeV4bud01IYiY5wJk2g/JfSIdcP2LSlha','akram','0773406668',NULL,NULL,NULL,'2025-01-11 01:10:56.521556','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 01:10:56.521561',0,NULL,NULL),('8a705907-5f9d-4608-9816-389e297e4fe1','youcef@gmail.com','$2b$12$m755UVGZo1Nf.S29NUNmk.oKQMtOcGZxh4s4OpKAjQSPfTc5QDuny','Youcef beza9','0773406666',NULL,NULL,NULL,'2025-01-11 00:51:47.834357','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 00:51:47.834362',0,NULL,NULL),('8c961e11-c15a-42c6-a4bc-5ec552bcc661','akram@gmail.com','$2b$12$enA23pa/0kAFyvH0pRZUEekfNgzwD8wOwThHrqxIA4wiR6mliUaJy','litte khbibech','0777778887',NULL,NULL,NULL,'2025-01-10 00:41:14.671906','https://avatar.iran.liara.run/public/boy',0,'2025-01-10 00:41:14.671911',0,NULL,NULL),('909b222d-49be-4eb5-a93e-149561a5b638','akram6@gmail.com','$2b$12$g5Ok1E3IRUaTbUlBIlb8yOzjIofa5CFNEq7LI9icjVZwKFPgobDEy','akram','0774406688',2,NULL,NULL,'2025-01-11 01:18:59.448458','https://llywvssiygqpkshmhrts.supabase.co/storage/v1/object/public/Users/images/photo_2025-01-11_02-19-35.jpg?',0,'2025-01-11 01:18:59.448464',0,NULL,NULL),('918fd7ec-b51d-4153-a2d9-ed51f24c1d3d','pepsi1@gmail.com','$2b$12$B7wS942N86sVyST9FX1PZOkA6uhlHDAfbksBSgvtmGbndSwPWnYda','company.name admin',NULL,3,'981b773e-d3db-4411-8cef-2c0eefccc96f',NULL,'2025-01-10 21:05:15.768659','https://images.app.goo.gl/nTLDWYMTaz4UMkrz8',0,'2025-01-10 21:05:15.768664',0,NULL,NULL),('92b4fcdc-abdc-4759-927d-28cf85ff68ac','akram.benamrane2@gmail.com','$2b$12$4MsnnwLTwmtg.Ig9JzKnLOjDpqDuO8bddwaNhDU7ims4GnoINaECy','Akram Benamrane','0555376693',1,NULL,NULL,'2024-12-14 21:05:35.848196','https://example.com/avatar.png',0,'2024-12-14 21:05:35.848202',0,NULL,NULL),('9364a491-318b-469c-92ee-7d22a5a77004','user@example.com','$2b$12$yjP2/GCf1EfNHvwOBaa47.FIlQzlErrZuRNLNFJZ53uogqyBYMKm.','John Doe','+123456789',1,NULL,NULL,'2024-12-14 13:32:52.127880','https://example.com/avatar.jpg',0,'2024-12-14 13:32:52.127885',0,NULL,NULL),('98923334-ff28-4232-a5c8-ea07c3166d9b','meki23@gmail.com','$2b$12$k.tyyvKK.njOkpOzjk3NsOTNOj3DXGYki.F30AFOU0dbbihnLUMnC','ihenb',NULL,NULL,NULL,NULL,'2025-01-08 14:19:45.320145','fds',0,'2025-01-08 14:19:45.320145',0,NULL,NULL),('a0e34658-0d9b-4ae9-b4e4-759fc7ac5fdd','admin_email@email.com','$2b$12$EtShAi8MVZWuGE83zpn5tejDCS4qWEUONc5CZnERrMaFbvb6jkIwK','company.name admin',NULL,3,'986273c0-c6bd-4de3-becb-ce856dbcfc7c',NULL,'2025-01-10 20:52:40.478783','logo',0,'2025-01-10 20:52:40.478783',0,NULL,NULL),('a4351d27-505e-4ba3-b548-91a5bbcf1b13','cr7@gmail.com','$2b$12$VXILSWga76CXK.iJPymjk.aPw.oIC8snuRfpKtRXH0W2pLLTkgZMe','Cristaino Ronaldo','0777777777',NULL,NULL,NULL,'2025-01-08 16:06:53.577401','https://avatar.iran.liara.run/public/boy?username=Cristaino%20Ronaldo',0,'2025-01-08 16:06:53.577406',0,NULL,NULL),('ae76739e-ae5e-4b80-ac32-5c7c5ee533cb','admin_branch@emailll.com','$2b$12$GV4JsimL1SxOHpFp5zlFQOOyZnQQKdo.LDcaQRxHJdib2RtmkzOmW','branch admin',NULL,4,'4144bb73-3945-4d6d-82d2-36f6494c94b0','829ccca7-4123-4f13-a785-a410aa2f3ae3','2025-01-11 14:10:20.592782','ffdsf',0,'2025-01-11 14:10:20.592782',0,NULL,NULL),('aef86492-8b79-403f-80c3-46c913ca1bf0','pepzzsi1@gmail.com','$2b$12$gwy4Aw7oLdyqehbYHX99NuU7I3in9uWuj0NzOj2ha0.esmgEA09cq','company.name admin',NULL,3,'0d28982c-850d-47a8-b477-defcc1e6b7bf',NULL,'2025-01-10 21:03:41.348594','aaaaaaaaaaaaaaa',0,'2025-01-10 21:03:41.348599',0,NULL,NULL),('b3b3acd6-04b9-4570-bbaa-a4edf2ca6c22','youcefff@gmail.com','$2b$12$sz.Y8BgAjDJeWDZ3wuUm7u5JwOQh9cmL2CJrOGlTWha0Mn5dpC07e','Youcef beza999','0773406666',NULL,NULL,NULL,'2025-01-11 01:00:32.483526','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 01:00:32.483531',0,NULL,NULL),('b483dd41-75ed-46f5-82f5-a4d8916ce73c','youcefbz9@gmail.com','$2b$12$maTGJyMql3xlI4sldrjH/e0XIHMhm1CnuM5NJ1aHL1WPdhrzwq9qG','yocef bza9','0773406667',NULL,NULL,NULL,'2025-01-11 01:01:47.767676','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 01:01:47.767681',0,NULL,NULL),('bbf298f4-9fc7-48f0-b114-31f3d12016c0','iheb.dia.el.hak.mekideche@ensia.edu.dz','$2b$12$hHT4k5m5WDIl0aS2qPcJeeDiQtc0ViGJ/n9Xm//InJiALKBKaFs/.','Iheb mekideche','1234567890',2,NULL,NULL,'2025-01-11 18:02:15.707740','https://example.com/avatar.jpg',0,'2025-01-11 18:02:15.707758',0,NULL,NULL),('bc9e1a34-6b2e-46ad-95ff-e6154c7733ed','aaaaa@gmail.com','$2b$12$5zXsOPCmfeRHxrUWh5RZZOqtU/Hh8bJjkM6Gksot5a12prPImpsh6','jack','0773333333',NULL,NULL,NULL,'2025-01-08 13:46:54.707385','https://avatar.iran.liara.run/public/boy?username=jack',0,'2025-01-08 13:46:54.707390',0,NULL,NULL),('bcab03bd-8169-4afd-b355-8d93ab3b3b8a','email7','$2b$12$cEnxF.77GfKetqIyoB1md.Zydp88AHEldBPy5GQFswf0XYE3Ygl3G','name7',NULL,3,'5313149f-6bbf-4d8e-ad17-7e0c54df2963',NULL,'2024-12-12 16:13:28.814825','avatar',1,'',NULL,NULL,NULL),('bf3837f9-c560-47c0-beb5-02871dfea36d','akram.benamrane@gmail.com','$2b$12$s6o9/mWmSGhnWUyJi0suNOVXJj31g39prlOrPoy6QVLF2idNtKvqu','Akram Benamrane','0555376693',1,NULL,NULL,'2024-12-14 20:36:47.737308','https://example.com/avatar.png',0,'2024-12-14 20:36:47.737313',1,NULL,NULL),('bfe0a39f-b71d-4353-a234-4a70404680c4','cr77@gmail.com','$2b$12$zUVk1zZ8TXBRkXtbCHfUW.UyP1RD9xbrjjXoeN2qQBJjuorjcoY4a','Cristaino Ronaldoo','0777777775',NULL,NULL,NULL,'2025-01-08 16:22:20.671755','https://avatar.iran.liara.run/public/boy?username=Cristaino%20Ronaldoo',0,'2025-01-08 16:22:20.671761',0,NULL,NULL),('d45f5697-3163-4b5d-af44-37e932bb68a7','pepzazsi1@gmail.com','$2b$12$vn8c7p3A58aAMRXKRg3xsOlii0hepWWNBkixN5hyOo76JjMlVKM6u','company.name admin',NULL,3,'afcc5bd4-16c5-4521-ae3a-83b8ab11e068',NULL,'2025-01-10 20:32:17.712776','aaaaaaaaaaaaaaaaa',0,'2025-01-10 20:32:17.712782',0,NULL,NULL),('d7cd3a54-6979-432a-a86d-b36149de921d','djalil@gmail.com','$2b$12$bY2X7SG8yYBh9aZYFlk2EuDPUAxtCTplo1hHjCMdBaCiPfvRiaLi.','djalil elazizi','0666666666',NULL,NULL,NULL,'2025-01-08 23:32:11.878123','https://avatar.iran.liara.run/public/boy?username=djalil%20elazizi',0,'2025-01-08 23:32:11.878129',0,NULL,NULL),('e0aed24f-c05e-492a-b34d-ef14118b6490','ramy@gmail.com','$2b$12$gyz1cNbEUzd6dHLD9cLwwOSo0yDyzeAp.Cc5H5KHM1Rt0HbotIauK','ramy rym','0777777718',NULL,NULL,NULL,'2025-01-10 14:01:52.123851','https://avatar.iran.liara.run/public/boy',0,'2025-01-10 14:01:52.123856',0,NULL,NULL),('e5bc02c0-c080-4116-8043-380cb03145d7','mm@gmail.com','$2b$12$m/fWb42qbwNLQSQp0k6Ksu.3bisr7Lf/W6/yzG0SKJ1pcOxvJVIgm','mm','0777777771',NULL,NULL,NULL,'2025-01-08 16:56:10.234322','https://avatar.iran.liara.run/public/boy?username=mm',0,'2025-01-08 16:56:10.234327',0,NULL,NULL),('e7536b54-fa43-4db2-80bf-b568db0f1f00','akram11@gmail.com','$2b$12$EwK22IstnhC.xMAOcOQ.auM5YhT4NVbDrNZra3bUFx.We6Rpfqr8.','akram','0773406668',NULL,NULL,NULL,'2025-01-11 01:11:35.442478','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 01:11:35.442484',0,NULL,NULL),('e975974b-784c-4187-a5da-cb8439bd300a','mouiz@gmail.com','$2b$12$jvPColHUhUZKI98oHS6cpOZ6.pGOPF3vIcocMRbZ7NDlIKjEJdnku','mouiz kamilya','0633333333',NULL,NULL,NULL,'2025-01-10 14:03:43.631396','https://avatar.iran.liara.run/public/boy',0,'2025-01-10 14:03:43.631401',0,NULL,NULL),('e97c9a41-8259-41d5-8577-f7182124a737','akram23@gmail.com','$2b$12$0AtPqj8SK/itKO.wcjKFmupMSHrkSd5SfkG42pdB79zM6vQzkCHei','akram','0774406688',NULL,NULL,NULL,'2025-01-11 01:14:35.360059','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 01:14:35.360064',0,NULL,NULL),('eba0726e-4d85-40f2-b916-1aac75a09563','lite1@gmail.com','$2b$12$u8N3BVr8.O7SdBWmyWEY7e54UAFbn7ejlBpXHTsK0ILopUncuaKni','lite degla','0722222222',NULL,NULL,NULL,'2025-01-10 00:21:41.684202','https://avatar.iran.liara.run/public/boy',0,'2025-01-10 00:21:41.684206',0,NULL,NULL),('f44c846a-8872-4bb5-90fa-8472310a5176','akram2@gmail.com','$2b$12$UP0Z8RnhzsEWhFPM5vkcVe9hNWw9skuIBLH4bL3XkmrMFndNzvYkC','akram','0774406669',NULL,NULL,NULL,'2025-01-11 01:13:51.205968','https://avatar.iran.liara.run/public/boy',0,'2025-01-11 01:13:51.205974',0,NULL,NULL),('fdbe1217-7e0d-4313-a68c-c63b15b169b1','aa@gmail.com','$2b$12$pT1reSgwVk49P3L88AHxw.Wz3ikz3DpRiICAC.bwNXFIy.zLX3KL2','aa aa','0777777778',NULL,NULL,NULL,'2025-01-08 16:33:25.603843','https://avatar.iran.liara.run/public/boy?username=aa%20aa',0,'2025-01-08 16:33:25.603849',0,NULL,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `visits`
--

DROP TABLE IF EXISTS `visits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `visits` (
  `id` int NOT NULL AUTO_INCREMENT,
  `interval_start` datetime NOT NULL,
  `interval_end` datetime NOT NULL,
  `visit_count` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `visits`
--

LOCK TABLES `visits` WRITE;
/*!40000 ALTER TABLE `visits` DISABLE KEYS */;
INSERT INTO `visits` VALUES (1,'2025-01-11 00:00:00','2025-01-11 04:00:00',5);
/*!40000 ALTER TABLE `visits` ENABLE KEYS */;
UNLOCK TABLES;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-01-11 23:34:52
