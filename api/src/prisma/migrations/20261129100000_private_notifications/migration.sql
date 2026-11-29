BEGIN;
CREATE TABLE notifications (
  id uuid PRIMARY KEY, key text NOT NULL UNIQUE, subject text NOT NULL, body text NOT NULL,
  audience text NOT NULL, fingerprint text, "senderId" uuid REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  "paymentId" uuid UNIQUE REFERENCES payments(id) ON UPDATE CASCADE ON DELETE CASCADE,
  "createdAt" timestamptz(6) NOT NULL DEFAULT now()
);
CREATE INDEX "notifications_createdAt_idx" ON notifications ("createdAt");
CREATE TABLE notice_deliveries (
  id uuid PRIMARY KEY, "noticeId" uuid NOT NULL REFERENCES notifications(id) ON UPDATE CASCADE ON DELETE CASCADE,
  "userId" uuid, "guardianId" uuid, "staffId" uuid, email text, "readAt" timestamptz(6),
  "emailState" text NOT NULL CHECK ("emailState" IN ('QUEUED','SENDING','ACCEPTED','FAILED','SKIPPED')),
  reason text, attempts integer NOT NULL DEFAULT 0, "nextAttempt" timestamptz(6) NOT NULL DEFAULT now(),
  UNIQUE ("noticeId","userId")
);
CREATE INDEX "notice_deliveries_userId_readAt_idx" ON notice_deliveries ("userId","readAt");
CREATE INDEX "notice_deliveries_emailState_nextAttempt_idx" ON notice_deliveries ("emailState","nextAttempt");
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notice_deliveries ENABLE ROW LEVEL SECURITY;
INSERT INTO permissions (id,module,action) VALUES (gen_random_uuid(),'notifications','send'),(gen_random_uuid(),'notifications','history') ON CONFLICT DO NOTHING;
INSERT INTO role_permissions (role_id,permission_id)
SELECT roles.id, permissions.id FROM roles CROSS JOIN permissions WHERE roles.name='ADMIN' AND permissions.module='notifications' ON CONFLICT DO NOTHING;
COMMIT;
