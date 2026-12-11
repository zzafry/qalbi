-- Teacher's 1-10 mastery rating per activity (null until rated).
ALTER TABLE "activity_record" ADD COLUMN "mastery" INTEGER;
