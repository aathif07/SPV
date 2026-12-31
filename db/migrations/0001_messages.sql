CREATE TABLE IF NOT EXISTS `messages` (
	`id` varchar(36) NOT NULL,
	`topic` varchar(32) NOT NULL,
	`name` varchar(120) NOT NULL,
	`mobile` varchar(20) NOT NULL,
	`district` varchar(80),
	`constituency` varchar(120),
	`message` text NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `messages_id` PRIMARY KEY(`id`),
	INDEX `messages_created_at_idx` (`created_at`)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;