CREATE TABLE `achievements` (
	`id` varchar(36) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`title_en` varchar(300) NOT NULL,
	`title_ta` varchar(300),
	`summary_en` text NOT NULL,
	`summary_ta` text,
	`content_en` mediumtext NOT NULL,
	`content_ta` mediumtext,
	`image_url` text,
	`image_alt` varchar(300),
	`icon` varchar(32) NOT NULL DEFAULT 'award',
	`highlight` boolean NOT NULL DEFAULT false,
	`sort_order` int NOT NULL DEFAULT 0,
	`status` varchar(16) NOT NULL DEFAULT 'published',
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `achievements_id` PRIMARY KEY(`id`),
	CONSTRAINT `achievements_slug_unique` UNIQUE(`slug`)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `admin_users` (
	`id` varchar(36) NOT NULL,
	`email` varchar(255) NOT NULL,
	`password_hash` text NOT NULL,
	`name` varchar(120) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `admin_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_users_email_unique` UNIQUE(`email`)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `posts` (
	`id` varchar(36) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`title_en` varchar(300) NOT NULL,
	`title_ta` varchar(300),
	`excerpt_en` text NOT NULL,
	`excerpt_ta` text,
	`content_en` mediumtext NOT NULL,
	`content_ta` mediumtext,
	`cover_image_url` text,
	`cover_image_alt` varchar(300),
	`category` varchar(80),
	`status` varchar(16) NOT NULL DEFAULT 'draft',
	`published_at` datetime(3),
	`author_id` varchar(36),
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `posts_id` PRIMARY KEY(`id`),
	CONSTRAINT `posts_slug_unique` UNIQUE(`slug`)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` varchar(36) NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `sessions_token_hash_unique` UNIQUE(`token_hash`)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
ALTER TABLE `posts` ADD CONSTRAINT `posts_author_id_admin_users_id_fk` FOREIGN KEY (`author_id`) REFERENCES `admin_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_user_id_admin_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `admin_users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `achievements_status_sort_idx` ON `achievements` (`status`,`sort_order`);--> statement-breakpoint
CREATE INDEX `posts_status_published_at_idx` ON `posts` (`status`,`published_at`);--> statement-breakpoint
CREATE INDEX `sessions_user_id_idx` ON `sessions` (`user_id`);