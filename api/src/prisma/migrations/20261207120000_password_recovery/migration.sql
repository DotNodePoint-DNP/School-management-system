ALTER TABLE "users"
  ADD COLUMN "recovery_email_verified" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "session_version" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "recovery_token_hash" TEXT,
  ADD COLUMN "recovery_expires_at" TIMESTAMPTZ(6);
CREATE UNIQUE INDEX "users_recovery_token_hash_key" ON "users"("recovery_token_hash");
ALTER TABLE "refresh_tokens" ADD COLUMN "session_version" INTEGER NOT NULL DEFAULT 0;

-- Cover password and contact changes from every account-management workflow.
CREATE FUNCTION invalidate_account_recovery() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.email IS DISTINCT FROM OLD.email THEN
    NEW.recovery_email_verified := false;
  END IF;
  IF NEW.email IS DISTINCT FROM OLD.email OR NEW.password_hash IS DISTINCT FROM OLD.password_hash
     OR NEW.is_active IS DISTINCT FROM OLD.is_active THEN
    NEW.session_version := OLD.session_version + 1;
    NEW.recovery_token_hash := NULL;
    NEW.recovery_expires_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER invalidate_account_recovery BEFORE UPDATE OF email, password_hash, is_active
  ON "users" FOR EACH ROW EXECUTE FUNCTION invalidate_account_recovery();
