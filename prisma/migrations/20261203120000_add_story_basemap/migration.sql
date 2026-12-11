CREATE TYPE "StoryBasemap" AS ENUM ('streets', 'hybrid', 'light');

ALTER TABLE "stories" ADD COLUMN "basemap" "StoryBasemap" NOT NULL DEFAULT 'streets';
