ALTER TABLE "PlayerCareer" ADD COLUMN "showInClubProfile" BOOLEAN NOT NULL DEFAULT true;

-- Preserve the existing club visibility before the two controls become independent.
UPDATE "PlayerCareer" SET "showInClubProfile" = "showInProfile";

CREATE INDEX "PlayerCareer_showInClubProfile_idx" ON "PlayerCareer"("showInClubProfile");
