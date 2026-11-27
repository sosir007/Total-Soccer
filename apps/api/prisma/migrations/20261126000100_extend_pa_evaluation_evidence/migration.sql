ALTER TABLE "PlayerPaEvaluation"
  ADD COLUMN "suggestedPa" INTEGER,
  ADD COLUMN "evidenceStatus" TEXT NOT NULL DEFAULT 'UNREVIEWED',
  ADD COLUMN "careerAssessment" TEXT,
  ADD COLUMN "honorAssessment" TEXT,
  ADD COLUMN "comparisonAssessment" TEXT,
  ADD COLUMN "evaluationReason" TEXT,
  ADD COLUMN "sourceContext" JSONB;

ALTER TABLE "PlayerPaEvaluation"
  ADD CONSTRAINT "PlayerPaEvaluation_suggestedPa_check"
    CHECK ("suggestedPa" IS NULL OR "suggestedPa" BETWEEN 0 AND 200),
  ADD CONSTRAINT "PlayerPaEvaluation_evidenceStatus_check"
    CHECK ("evidenceStatus" IN ('UNREVIEWED', 'PARTIAL', 'VERIFIED'));
