-- JUST Tours CRM - DB Changes on 2026-12-24 / 2026-12-25
-- Schema changes today: NONE (0 new tables, 0 altered columns).
-- Previous schema patches (2026-12-22 AI tables etc.) are already in crmtravel-patch-2026-12-22-complete.sql.
--
-- Data change today:
--   1. Updated `system_settings` (`key = 'ai_provider_settings'`) to enable AI Document Analyzer
--      and AI Business Card Scanner with Google Gemini (`gemini-3.5-flash-lite`) and encrypted API key.
--
-- IMPORTANT:
--   The API key inside `value` is encrypted with local APP_KEY (`Crypt::encryptString`).
--   If your live server uses a DIFFERENT APP_KEY in `crmtravel-app/.env`, either:
--     (a) Run this SQL to enable AI settings & model, then re-enter the Gemini API key once in
--         UI: Settings -> AI Provider Settings -> Save & Test Connection; OR
--     (b) Keep the same APP_KEY.

SET @company_id := (SELECT id FROM companies ORDER BY created_at ASC LIMIT 1);

DELETE FROM system_settings WHERE company_id = @company_id AND `key` = 'ai_provider_settings';

INSERT INTO system_settings (`id`, `company_id`, `key`, `value`, `updated_by`, `created_at`, `updated_at`)
VALUES (
  '01a2a9ab-480e-7eb4-a1a2-e4343fd3b421',
  @company_id,
  'ai_provider_settings',
  '{\"enabled\":true,\"features\":{\"document_analyzer\":true,\"card_scanner\":true},\"active_provider\":\"gemini\",\"execution_mode\":\"sync\",\"timeout_seconds\":30,\"max_retries\":1,\"limits\":{\"daily_requests\":200,\"monthly_requests\":2000},\"providers\":{\"gemini\":{\"model\":\"gemini-3.5-flash-lite\",\"api_key_encrypted\":\"eyJpdiI6IndJWWlmTXNkd25qTGVuVzZxbGg5QkE9PSIsInZhbHVlIjoiaWNFS2dabHh2RXB4UU1kR2FpOTlwYTZPYjd5SjlLZjY1bloxOHlXeklLeUpRK1ZEMmVzYStBR0thRzgvSVFpWUpvclVJMEtPSTlwVEhTdzZ1M1BCTGc9PSIsIm1hYyI6IjQxYWE0OWZkNTJjODQ4NzVmOWFkZDdhOWMyYmViZjM5OWU1MWUwZDc4M2RjY2NmOWJjMTkxMzU0NjU5ODFhNGEiLCJ0YWciOiIifQ==\",\"api_key_masked\":\"AQ.A******7hZg\",\"pricing\":{\"input_per_1m_usd\":null,\"output_per_1m_usd\":null}},\"openai\":{\"model\":\"gpt-4o-mini\",\"api_key_encrypted\":null,\"api_key_masked\":null,\"pricing\":{\"input_per_1m_usd\":null,\"output_per_1m_usd\":null}},\"anthropic\":{\"model\":\"claude-3-5-sonnet-20241022\",\"api_key_encrypted\":null,\"api_key_masked\":null,\"pricing\":{\"input_per_1m_usd\":null,\"output_per_1m_usd\":null}}}}',
  NULL,
  '2026-12-24 20:08:24',
  '2026-12-24 20:08:24'
);
