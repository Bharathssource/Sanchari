-- AddTripSeoFields
ALTER TABLE "trips" ADD COLUMN "meta_title" VARCHAR(150);
ALTER TABLE "trips" ADD COLUMN "meta_description" TEXT;
