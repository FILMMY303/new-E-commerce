-- Add product ownership so each member can manage their own products
ALTER TABLE `product`
  ADD COLUMN `ownerId` INTEGER NULL;

ALTER TABLE `product`
  ADD INDEX `Product_ownerId_fkey`(`ownerId`);

ALTER TABLE `product`
  ADD CONSTRAINT `Product_ownerId_fkey`
  FOREIGN KEY (`ownerId`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
