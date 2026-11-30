-- Complete Book III. The preceding 77 routes and batched replay remain valid.
-- Preserve verified best times while accepting all 99 reviewed stages.
begin;
alter table public.ranked_attempts drop constraint if exists ranked_attempts_proposition_check;
alter table public.ranked_attempts add constraint ranked_attempts_proposition_check
 check (proposition ~ '^(1\.([1-9]|[1-3][0-9]|4[0-8])|2\.([1-9]|1[0-4])|3\.([1-9]|[12][0-9]|3[0-7]))$');
update public.best_times set course_version='deef9301a05fd1239ca3'
 where course_version='39d381862e34a1b8177b'
 and proposition ~ '^(1\.|2\.|3\.([1-9]|1[0-5])$)';
commit;
