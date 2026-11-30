-- Add the reviewed Book III prefix; preserve previously verified scores.
-- All 77 source routes pass both full and batched validation.
begin;
alter table public.ranked_attempts drop constraint if exists ranked_attempts_proposition_check;
alter table public.ranked_attempts add constraint ranked_attempts_proposition_check
 check (proposition ~ '^(1\.([1-9]|[1-3][0-9]|4[0-8])|2\.([1-9]|1[0-4])|3\.([1-9]|1[0-5]))$');
update public.best_times set course_version='39d381862e34a1b8177b'
 where course_version='425a0109a59cda8e4cdd'
 and proposition ~ '^(1\.|2\.|3\.[1-7]$)';
commit;
