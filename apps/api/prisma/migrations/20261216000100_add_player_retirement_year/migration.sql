ALTER TABLE "Player" ADD COLUMN "retirementYear" INTEGER;

ALTER TABLE "Player" ADD CONSTRAINT "Player_retirement_time_check" CHECK (
  ("retirementYear" IS NULL OR "retirementYear" BETWEEN 1800 AND 2200)
  AND ("retirementDate" IS NULL OR "retirementYear" IS NULL)
);
