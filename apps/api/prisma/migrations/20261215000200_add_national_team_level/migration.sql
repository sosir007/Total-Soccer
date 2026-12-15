CREATE TYPE "NationalTeamLevel" AS ENUM ('SENIOR', 'OLYMPIC');
ALTER TABLE "PlayerCareer" ADD COLUMN "nationalTeamLevel" "NationalTeamLevel" NOT NULL DEFAULT 'SENIOR';
