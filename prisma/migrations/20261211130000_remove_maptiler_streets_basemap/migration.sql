BEGIN;

-- Preserve stories that selected this style before it was removed.
UPDATE "stories" SET "basemap" = 'streets' WHERE "basemap" = 'maptilerStreets';

-- PostgreSQL enum values are removed by replacing the enum type.
CREATE TYPE "StoryBasemap_new" AS ENUM (
  'streets', 'hybrid', 'light', 'darkmatter', 'pastel', 'outdoor',
  'topo', 'landscape', 'dataviz', 'datavizDark', 'winter', 'openstreetmap'
);

ALTER TABLE "stories" ALTER COLUMN "basemap" DROP DEFAULT;
ALTER TABLE "stories" ALTER COLUMN "basemap" TYPE "StoryBasemap_new"
  USING ("basemap"::text::"StoryBasemap_new");
DROP TYPE "StoryBasemap";
ALTER TYPE "StoryBasemap_new" RENAME TO "StoryBasemap";
ALTER TABLE "stories" ALTER COLUMN "basemap" SET DEFAULT 'streets';

COMMIT;
