-- CreateIndex
CREATE INDEX "sessions_organizationId_storeId_courseId_startAt_idx" ON "sessions"("organizationId", "storeId", "courseId", "startAt");
