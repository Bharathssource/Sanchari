-- CreateEnum
CREATE TYPE "EnquiryStatus" AS ENUM ('NEW', 'CONTACTED', 'BOOKED', 'CLOSED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED');

-- AlterTable
ALTER TABLE "trips" ADD COLUMN     "activity_duration" VARCHAR(100),
ADD COLUMN     "activity_location" VARCHAR(255),
ADD COLUMN     "badge" VARCHAR(100),
ADD COLUMN     "departure_time" VARCHAR(50),
ADD COLUMN     "discount_percentage" INTEGER,
ADD COLUMN     "distance_from_bangalore" VARCHAR(100),
ADD COLUMN     "guide_included" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "height" VARCHAR(100),
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "is_published" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "is_spiritual" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_sunrise" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "location" VARCHAR(150),
ADD COLUMN     "long_description" TEXT,
ADD COLUMN     "min_age" VARCHAR(20) DEFAULT '5+',
ADD COLUMN     "original_price" INTEGER,
ADD COLUMN     "price" INTEGER,
ADD COLUMN     "region" VARCHAR(150),
ADD COLUMN     "reporting_time" VARCHAR(50),
ADD COLUMN     "return_time" VARCHAR(50),
ADD COLUMN     "short_description" TEXT,
ADD COLUMN     "sort_order" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "tax" VARCHAR(100) DEFAULT 'No Hidden Charges',
ADD COLUMN     "trek_distance" VARCHAR(100),
ADD COLUMN     "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "weekday_requirement" VARCHAR(255),
ALTER COLUMN "adventure_type" SET DEFAULT 'Trek & Adventure';

-- AlterTable
ALTER TABLE "trip_departures" ALTER COLUMN "total_seats" SET DEFAULT 20,
ALTER COLUMN "available_seats" SET DEFAULT 20;

-- AlterTable
ALTER TABLE "pickup_points" ADD COLUMN     "sort_order" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "itinerary_days" ADD COLUMN     "time" VARCHAR(50);

-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "payment_id" VARCHAR(255),
ADD COLUMN     "payment_method" VARCHAR(50),
ADD COLUMN     "payment_order_ref" VARCHAR(255),
ADD COLUMN     "payment_status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "trip_dropping_points" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trip_id" UUID NOT NULL,
    "location_name" VARCHAR(150) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "trip_dropping_points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_highlights" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trip_id" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "trip_highlights_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_inclusions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trip_id" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "trip_inclusions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_exclusions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trip_id" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "trip_exclusions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_carry_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trip_id" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "trip_carry_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_features" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trip_id" UUID NOT NULL,
    "feature_text" VARCHAR(255) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "trip_features_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_notes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trip_id" UUID NOT NULL,
    "note_text" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "trip_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiries" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trip_id" UUID,
    "trip_title" VARCHAR(255),
    "name" VARCHAR(150) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "travel_date" VARCHAR(100),
    "travelers" INTEGER NOT NULL DEFAULT 1,
    "preferred_weekend" VARCHAR(100),
    "notes" TEXT,
    "status" "EnquiryStatus" NOT NULL DEFAULT 'NEW',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "key" VARCHAR(100) NOT NULL,
    "value" TEXT NOT NULL,
    "description" VARCHAR(255),
    "category" VARCHAR(50) DEFAULT 'general',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "trip_dropping_points_trip_id_sort_order_idx" ON "trip_dropping_points"("trip_id", "sort_order");

-- CreateIndex
CREATE INDEX "trip_highlights_trip_id_sort_order_idx" ON "trip_highlights"("trip_id", "sort_order");

-- CreateIndex
CREATE INDEX "trip_inclusions_trip_id_sort_order_idx" ON "trip_inclusions"("trip_id", "sort_order");

-- CreateIndex
CREATE INDEX "trip_exclusions_trip_id_sort_order_idx" ON "trip_exclusions"("trip_id", "sort_order");

-- CreateIndex
CREATE INDEX "trip_carry_items_trip_id_sort_order_idx" ON "trip_carry_items"("trip_id", "sort_order");

-- CreateIndex
CREATE INDEX "trip_features_trip_id_sort_order_idx" ON "trip_features"("trip_id", "sort_order");

-- CreateIndex
CREATE INDEX "trip_notes_trip_id_sort_order_idx" ON "trip_notes"("trip_id", "sort_order");

-- CreateIndex
CREATE INDEX "enquiries_status_idx" ON "enquiries"("status");

-- CreateIndex
CREATE INDEX "enquiries_created_at_idx" ON "enquiries"("created_at");

-- CreateIndex
CREATE INDEX "enquiries_trip_id_idx" ON "enquiries"("trip_id");

-- CreateIndex
CREATE UNIQUE INDEX "site_settings_key_key" ON "site_settings"("key");

-- CreateIndex
CREATE INDEX "site_settings_category_idx" ON "site_settings"("category");

-- CreateIndex
CREATE INDEX "trips_category_id_idx" ON "trips"("category_id");

-- CreateIndex
CREATE INDEX "trips_destination_id_idx" ON "trips"("destination_id");

-- CreateIndex
CREATE INDEX "trips_is_active_idx" ON "trips"("is_active");

-- CreateIndex
CREATE INDEX "trips_is_published_idx" ON "trips"("is_published");

-- CreateIndex
CREATE INDEX "trips_is_featured_idx" ON "trips"("is_featured");

-- CreateIndex
CREATE INDEX "trips_sort_order_idx" ON "trips"("sort_order");

-- CreateIndex
CREATE INDEX "trip_images_trip_id_sort_order_idx" ON "trip_images"("trip_id", "sort_order");

-- CreateIndex
CREATE INDEX "trip_departures_trip_id_start_date_idx" ON "trip_departures"("trip_id", "start_date");

-- CreateIndex
CREATE INDEX "pickup_points_trip_id_sort_order_idx" ON "pickup_points"("trip_id", "sort_order");

-- CreateIndex
CREATE INDEX "itinerary_days_trip_id_day_number_idx" ON "itinerary_days"("trip_id", "day_number");

-- CreateIndex
CREATE INDEX "bookings_user_id_idx" ON "bookings"("user_id");

-- CreateIndex
CREATE INDEX "bookings_departure_id_idx" ON "bookings"("departure_id");

-- CreateIndex
CREATE INDEX "bookings_status_idx" ON "bookings"("status");

-- CreateIndex
CREATE INDEX "bookings_payment_status_idx" ON "bookings"("payment_status");

-- AddForeignKey
ALTER TABLE "trip_dropping_points" ADD CONSTRAINT "trip_dropping_points_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_highlights" ADD CONSTRAINT "trip_highlights_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_inclusions" ADD CONSTRAINT "trip_inclusions_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_exclusions" ADD CONSTRAINT "trip_exclusions_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_carry_items" ADD CONSTRAINT "trip_carry_items_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_features" ADD CONSTRAINT "trip_features_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_notes" ADD CONSTRAINT "trip_notes_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE SET NULL ON UPDATE CASCADE;

