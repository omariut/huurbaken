-- Postcode is free text in the form now (no per-country format check), so
-- relax the length constraint from 4–10 to 1–20 characters.
alter table public.leads drop constraint if exists leads_postcode_check;
alter table public.leads
  add constraint leads_postcode_check check (char_length(postcode) between 1 and 20);
