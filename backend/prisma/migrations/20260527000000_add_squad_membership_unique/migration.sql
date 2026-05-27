-- AddUniqueConstraint
ALTER TABLE "squad_memberships" ADD CONSTRAINT "squad_memberships_user_id_squad_id_key" UNIQUE ("user_id", "squad_id");
