-- Public profile URLs (inpro.ai/<slug>) must be unique per consultant.
-- If this fails, two consultants already share a slug: rename one, then re-run.
alter table consultants
  add constraint consultants_slug_unique unique (slug);
