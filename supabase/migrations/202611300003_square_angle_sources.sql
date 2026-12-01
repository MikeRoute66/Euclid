-- Square construction certificates expose their right-angle properties.
-- The affected previous proof routes remain valid; keep verified best times.
begin;
update public.best_times set course_version='5ea857cdc72db6afaef2'
 where course_version='ed8bf0ed749c06a8a1a9';
commit;
