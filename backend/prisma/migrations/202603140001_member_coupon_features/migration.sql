-- Add missing payment and coupon fields on order table
ALTER TABLE `order`
  ADD COLUMN `stripePaymentId` VARCHAR(191) NOT NULL DEFAULT '',
  ADD COLUMN `amount` INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'pending_review',
  ADD COLUMN `currentcy` VARCHAR(191) NOT NULL DEFAULT 'thb',
  ADD COLUMN `proofFile` TEXT NULL,
  ADD COLUMN `couponCode` VARCHAR(191) NULL,
  ADD COLUMN `couponDiscount` DOUBLE NOT NULL DEFAULT 0,
  ADD COLUMN `finalTotal` DOUBLE NOT NULL DEFAULT 0;

-- Store forgot-password reset tokens
CREATE TABLE `passwordresettoken` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `tokenHash` VARCHAR(191) NOT NULL,
  `expiresAt` DATETIME(3) NOT NULL,
  `usedAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `userId` INTEGER NOT NULL,

  UNIQUE INDEX `PasswordResetToken_tokenHash_key`(`tokenHash`),
  INDEX `PasswordResetToken_userId_idx`(`userId`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Store coupons created by owner/admin
CREATE TABLE `coupon` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `discountType` VARCHAR(191) NOT NULL DEFAULT 'PERCENT',
  `discountValue` DOUBLE NOT NULL,
  `maxDiscount` DOUBLE NULL,
  `minSpend` DOUBLE NOT NULL DEFAULT 0,
  `usageLimit` INTEGER NULL,
  `usedCount` INTEGER NOT NULL DEFAULT 0,
  `enabled` BOOLEAN NOT NULL DEFAULT true,
  `expiresAt` DATETIME(3) NULL,
  `createdById` INTEGER NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

  UNIQUE INDEX `Coupon_code_key`(`code`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Coupon ownership for users (claim/use)
CREATE TABLE `usercoupon` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `userId` INTEGER NOT NULL,
  `couponId` INTEGER NOT NULL,
  `claimedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `usedAt` DATETIME(3) NULL,
  `orderId` INTEGER NULL,

  UNIQUE INDEX `UserCoupon_orderId_key`(`orderId`),
  UNIQUE INDEX `UserCoupon_userId_couponId_key`(`userId`, `couponId`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `passwordresettoken`
  ADD CONSTRAINT `PasswordResetToken_userId_fkey`
  FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `coupon`
  ADD CONSTRAINT `Coupon_createdById_fkey`
  FOREIGN KEY (`createdById`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `usercoupon`
  ADD CONSTRAINT `UserCoupon_userId_fkey`
  FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `UserCoupon_couponId_fkey`
  FOREIGN KEY (`couponId`) REFERENCES `coupon`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `UserCoupon_orderId_fkey`
  FOREIGN KEY (`orderId`) REFERENCES `order`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;