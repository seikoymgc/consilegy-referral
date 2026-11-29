-- 0004: 紹介者の言語（画面とメール）。ja / en
-- 実行場所: Supabase SQL Editor（consilegy-referral プロジェクト）。何度実行しても同じ結果になる
-- 先にこれを実行してから、英語版のコードをデプロイする（列がないと申込・ログインが失敗する）

alter table public.partners add column if not exists locale text not null default 'ja';
do $$ begin
  alter table public.partners add constraint partners_locale_check check (locale in ('ja', 'en'));
exception when duplicate_object then null; end $$;
