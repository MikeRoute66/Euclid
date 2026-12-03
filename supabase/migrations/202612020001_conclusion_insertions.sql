-- Record new proof statements at their position before the conclusion.
-- Legacy append-only events and every previously recorded source proof remain valid.
begin;
update public.best_times set course_version='38a18deb23785f789ab2'
 where course_version='5ea857cdc72db6afaef2';
commit;
