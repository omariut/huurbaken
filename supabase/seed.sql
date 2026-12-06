-- Local/demo seed data. All people, emails and phone numbers are fictional.
-- Runs automatically on `npx supabase db reset`. For a hosted project, run
-- it once in the SQL editor (skip the auth.users part and create the admin
-- in the dashboard instead; see README).

-- Demo admin (local only): admin@huurbaken.test / huurbaken-demo-2026
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) values (
  '00000000-0000-0000-0000-000000000000', '11111111-1111-4111-8111-111111111111', 'authenticated', 'authenticated',
  'admin@huurbaken.test', extensions.crypt('huurbaken-demo-2026', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{"name":"Demo Admin"}', now(), now(), '', '', '', ''
);
insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
values (gen_random_uuid(), '11111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111',
  jsonb_build_object('sub', '11111111-1111-4111-8111-111111111111', 'email', 'admin@huurbaken.test', 'email_verified', true),
  'email', now(), now(), now());
insert into public.admins (user_id) values ('11111111-1111-4111-8111-111111111111');

insert into public.leads (id, created_at, updated_at, locale, owner_name, email, phone, property_type, street, postcode, city, country, units, rental_status, monthly_rent, timeline, message, consent, status, lat, lng) values
('5af30553-5ec4-4e08-a9a3-b2e95d65a441', now() - interval '11.82 days', now() - interval '11.82 days', 'nl', 'Mark Peters', 'mark.1@example.com', '+31 6 4733 5741', 'single_family', 'Kerkstraat 12', '6556 XH', 'Nijmegen', 'NL', 1, 'partially_rented', 1340, '6_months', 'Het dak moet binnen twee jaar vervangen worden.', true, 'viewing', 51.82471, 5.85555),
('e27a984d-6548-41d0-bfcd-9eb1a7cad415', now() - interval '36.83 days', now() - interval '36.83 days', 'nl', 'Kees Hendriks', 'kees.2@example.com', '+31 6 6168 7572', 'apartment', 'Molenweg 9', '5697 MB', 'Eindhoven', 'NL', 1, 'fully_rented', 1530, 'exploring', null, true, 'contacted', 51.42017, 5.43366),
('c0398710-8976-4334-a281-7efdae849217', now() - interval '6.32 days', now() - interval '6.32 days', 'en', 'Wim de Vries', 'wim.3@example.com', '+31 6 7252 8668', 'apartment', 'Kerkstraat 99', '3029 GR', 'Rotterdam', 'NL', 1, 'vacant', null, '6_months', 'Inherited from my parents, I live abroad.', true, 'contacted', 51.90109, 4.47118),
('3d4cbf37-4eb9-4eff-8e88-cb2dd4e80839', now() - interval '39.04 days', now() - interval '39.04 days', 'nl', 'Frank Koch', 'frank.4@example.com', '+49 156 9897858', 'apartment', 'Goethestraße 98', '04256', 'Leipzig', 'DE', 1, 'fully_rented', 760, '3_months', 'Huurders wonen er al jaren, prettig contact.', true, 'offer', 51.36238, 12.41779),
('1064005c-3985-43cf-bf76-be1d1efa2197', now() - interval '18.51 days', now() - interval '18.51 days', 'en', 'Stefan Weber', 'stefan.5@example.com', '+49 168 4374754', 'portfolio', 'Bergstraße 28', '30721', 'Hannover', 'DE', 53, 'fully_rented', 54700, 'asap', 'Inherited from my parents, I live abroad.', true, 'offer', 52.3812, 9.70501),
('a748dbcf-ac61-4e63-8dde-29a6baa4b71a', now() - interval '17.91 days', now() - interval '17.91 days', 'nl', 'Mark Peters', 'mark.6@example.com', null, 'single_family', 'Hoofdstraat 63', '2579 EX', 'Den Haag', 'NL', 1, 'fully_rented', 1310, 'asap', null, true, 'new', 52.04414, 4.32352),
('f8102383-03c7-4ba8-9605-e7708a63f881', now() - interval '4.29 days', now() - interval '4.29 days', 'nl', 'Anouk Visser', 'anouk.7@example.com', '+31 6 8579 5092', 'apartment', 'Dorpsstraat 72', '3067 ER', 'Rotterdam', 'NL', 1, 'fully_rented', 1510, '3_months', 'Huurders wonen er al jaren, prettig contact.', true, 'new', 51.90438, 4.47626),
('958ca9ba-0cd6-40c2-8ea2-622b504867ba', now() - interval '30.95 days', now() - interval '30.95 days', 'nl', 'Jan Bakker', 'jan.8@example.com', null, 'portfolio', 'Stationsweg 109', '2059 KS', 'Haarlem', 'NL', 20, 'fully_rented', 30860, '3_months', 'Wil graag rustig afbouwen, geen haast.', true, 'contacted', 52.36081, 4.64698),
('a53f8a28-abf3-43fc-a181-3d25655238a6', now() - interval '30.14 days', now() - interval '30.14 days', 'en', 'Anna Richter', 'anna.9@example.com', '+49 172 9770838', 'multi_family', 'Bahnhofstraße 54', '48734', 'Münster', 'DE', 14, 'vacant', null, 'exploring', 'Inherited from my parents, I live abroad.', true, 'viewing', 51.94967, 7.65129),
('d12dbc9a-aaf9-4531-8200-b1f08768a84f', now() - interval '41.33 days', now() - interval '41.33 days', 'nl', 'Markus Schneider', 'markus.10@example.com', null, 'multi_family', 'Schillerstraße 48', '30170', 'Hannover', 'DE', 18, 'partially_rented', 11480, '6_months', null, true, 'bought', 52.40181, 9.69236),
('f1eedba3-1343-4e61-9ca3-c4480279b6a6', now() - interval '23.26 days', now() - interval '23.26 days', 'nl', 'Bas Mulder', 'bas.11@example.com', '+31 6 1058 6464', 'mixed_use', 'Stationsweg 12', '5616 CR', 'Eindhoven', 'NL', 3, 'fully_rented', 4210, '3_months', null, true, 'contacted', 51.44434, 5.50316),
('c84a7b28-550a-4b46-acab-3301bc8f7d29', now() - interval '37.04 days', now() - interval '37.04 days', 'nl', 'Jan Meijer', 'jan.12@example.com', '+31 6 3532 4878', 'mixed_use', 'Lindenlaan 159', '2641 DN', 'Delft', 'NL', 3, 'vacant', null, '3_months', 'Wil graag rustig afbouwen, geen haast.', true, 'offer', 51.99761, 4.38584),
('6f3f920c-98b8-44cc-9bc0-44fc09cb3942', now() - interval '24.47 days', now() - interval '24.47 days', 'nl', 'Anouk de Boer', 'anouk.13@example.com', '+31 6 9785 6425', 'multi_family', 'Lindenlaan 174', '8018 KN', 'Zwolle', 'NL', 4, 'fully_rented', 4530, '6_months', 'Geërfd van mijn ouders, ik woon zelf in het buitenland.', true, 'new', 52.51298, 6.13142),
('4ce1eb90-e669-4833-b841-d0a01fe771d6', now() - interval '26.25 days', now() - interval '26.25 days', 'en', 'Anna Weber', 'anna.14@example.com', '+49 176 4305700', 'multi_family', 'Hauptstraße 67', '48546', 'Münster', 'DE', 15, 'fully_rented', 14820, '6_months', null, true, 'viewing', 51.97071, 7.60872),
('55cee5db-9e87-404c-a208-6977a9f25336', now() - interval '27.74 days', now() - interval '27.74 days', 'en', 'Markus Weber', 'markus.15@example.com', '+49 165 8418210', 'single_family', 'Goethestraße 60', '10904', 'Berlin', 'DE', 1, 'fully_rented', 820, '3_months', 'Long-term tenants, good relationship.', true, 'lost', 52.53037, 13.37746),
('87f8424d-aae6-4fc1-b6f2-dbfecd29a36f', now() - interval '35.66 days', now() - interval '35.66 days', 'nl', 'Esther de Boer', 'esther.16@example.com', '+31 6 3881 9486', 'mixed_use', 'Lindenlaan 57', '2093 AD', 'Haarlem', 'NL', 5, 'fully_rented', null, '6_months', null, true, 'viewing', 52.4144, 4.68534),
('b4d7e28e-271e-4ee2-b1a6-b1f1620e99d3', now() - interval '3.57 days', now() - interval '3.57 days', 'nl', 'Anouk Peters', 'anouk.17@example.com', '+31 6 2269 5681', 'apartment', 'Stationsweg 113', '2676 TJ', 'Delft', 'NL', 1, 'fully_rented', 1500, 'asap', 'Het dak moet binnen twee jaar vervangen worden.', true, 'new', 52.00649, 4.34019),
('3875394c-e5d6-46e6-9a6e-c2f5ccc42903', now() - interval '22.70 days', now() - interval '22.70 days', 'nl', 'Anouk de Boer', 'anouk.18@example.com', '+31 6 1096 6763', 'single_family', 'Lindenlaan 123', '1084 AX', 'Amsterdam', 'NL', 1, 'partially_rented', 1380, '3_months', 'Wil graag rustig afbouwen, geen haast.', true, 'lost', 52.35398, 4.90266),
('6bebac31-d4f8-4d72-b382-1cfdc083b73a', now() - interval '32.02 days', now() - interval '32.02 days', 'nl', 'Thomas Schmidt', 'thomas.19@example.com', '+49 152 5364698', 'portfolio', 'Marktplatz 24', '28238', 'Bremen', 'DE', 32, 'fully_rented', 31840, 'asap', 'Geërfd van mijn ouders, ik woon zelf in het buitenland.', true, 'new', 53.07752, 8.8266),
('770c7798-37cc-463b-b2a0-345990604f62', now() - interval '8.02 days', now() - interval '8.02 days', 'en', 'Anna Klein', 'anna.20@example.com', '+49 151 5148725', 'apartment', 'Hauptstraße 97', '01767', 'Dresden', 'DE', 1, 'partially_rented', 890, '6_months', null, true, 'lost', 51.06641, 13.70408),
('6daa2e68-8861-4e18-98e2-58880a8381be', now() - interval '33.48 days', now() - interval '33.48 days', 'nl', 'Mark Vos', 'mark.21@example.com', '+31 6 4978 2669', 'multi_family', 'Kerkstraat 152', '1058 PH', 'Amsterdam', 'NL', 13, 'partially_rented', 6440, '6_months', null, true, 'contacted', 52.34174, 4.91885),
('9c3eb2d5-91e1-4a96-b6f7-2255c01f36bf', now() - interval '11.86 days', now() - interval '11.86 days', 'nl', 'Lotte Bakker', 'lotte.22@example.com', '+31 6 8136 5397', 'single_family', 'Hoofdstraat 120', '2376 KZ', 'Leiden', 'NL', 1, 'partially_rented', 1040, 'exploring', null, true, 'contacted', 52.15028, 4.49643),
('5e781fd7-94e0-43ba-a9f9-48b24e6384bb', now() - interval '9.46 days', now() - interval '9.46 days', 'nl', 'Anouk Jansen', 'anouk.23@example.com', '+31 6 8800 9041', 'single_family', 'Molenweg 177', '6562 TW', 'Nijmegen', 'NL', 1, 'partially_rented', null, '6_months', 'Wil graag rustig afbouwen, geen haast.', true, 'new', 51.80813, 5.86179),
('fa02eaec-96ef-4ad6-b97e-670346c8adfe', now() - interval '8.21 days', now() - interval '8.21 days', 'en', 'Sabine Weber', 'sabine.24@example.com', '+49 157 6294016', 'apartment', 'Bahnhofstraße 93', '52336', 'Aachen', 'DE', 1, 'partially_rented', 840, '6_months', null, true, 'new', 50.80413, 6.11716),
('70c2903f-7a8d-43aa-b82a-65e048ca7651', now() - interval '18.07 days', now() - interval '18.07 days', 'en', 'Stefan Weber', 'stefan.25@example.com', null, 'multi_family', 'Gartenstraße 36', '01646', 'Dresden', 'DE', 21, 'fully_rented', 24190, '3_months', 'Inherited from my parents, I live abroad.', true, 'bought', 51.07833, 13.71255);

insert into public.lead_status_events (lead_id, from_status, to_status, changed_by, created_at) values
('5af30553-5ec4-4e08-a9a3-b2e95d65a441', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '9.14 days'),
('5af30553-5ec4-4e08-a9a3-b2e95d65a441', 'contacted', 'viewing', '11111111-1111-4111-8111-111111111111', now() - interval '6.80 days'),
('e27a984d-6548-41d0-bfcd-9eb1a7cad415', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '26.68 days'),
('c0398710-8976-4334-a281-7efdae849217', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '3.29 days'),
('3d4cbf37-4eb9-4eff-8e88-cb2dd4e80839', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '34.04 days'),
('3d4cbf37-4eb9-4eff-8e88-cb2dd4e80839', 'contacted', 'viewing', '11111111-1111-4111-8111-111111111111', now() - interval '32.90 days'),
('3d4cbf37-4eb9-4eff-8e88-cb2dd4e80839', 'viewing', 'offer', '11111111-1111-4111-8111-111111111111', now() - interval '25.35 days'),
('1064005c-3985-43cf-bf76-be1d1efa2197', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '17.72 days'),
('1064005c-3985-43cf-bf76-be1d1efa2197', 'contacted', 'viewing', '11111111-1111-4111-8111-111111111111', now() - interval '14.61 days'),
('1064005c-3985-43cf-bf76-be1d1efa2197', 'viewing', 'offer', '11111111-1111-4111-8111-111111111111', now() - interval '13.17 days'),
('958ca9ba-0cd6-40c2-8ea2-622b504867ba', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '29.43 days'),
('a53f8a28-abf3-43fc-a181-3d25655238a6', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '25.26 days'),
('a53f8a28-abf3-43fc-a181-3d25655238a6', 'contacted', 'viewing', '11111111-1111-4111-8111-111111111111', now() - interval '15.23 days'),
('d12dbc9a-aaf9-4531-8200-b1f08768a84f', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '38.77 days'),
('d12dbc9a-aaf9-4531-8200-b1f08768a84f', 'contacted', 'viewing', '11111111-1111-4111-8111-111111111111', now() - interval '31.36 days'),
('d12dbc9a-aaf9-4531-8200-b1f08768a84f', 'viewing', 'offer', '11111111-1111-4111-8111-111111111111', now() - interval '25.10 days'),
('d12dbc9a-aaf9-4531-8200-b1f08768a84f', 'offer', 'bought', '11111111-1111-4111-8111-111111111111', now() - interval '23.39 days'),
('f1eedba3-1343-4e61-9ca3-c4480279b6a6', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '21.11 days'),
('c84a7b28-550a-4b46-acab-3301bc8f7d29', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '28.90 days'),
('c84a7b28-550a-4b46-acab-3301bc8f7d29', 'contacted', 'viewing', '11111111-1111-4111-8111-111111111111', now() - interval '20.88 days'),
('c84a7b28-550a-4b46-acab-3301bc8f7d29', 'viewing', 'offer', '11111111-1111-4111-8111-111111111111', now() - interval '18.43 days'),
('4ce1eb90-e669-4833-b841-d0a01fe771d6', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '21.17 days'),
('4ce1eb90-e669-4833-b841-d0a01fe771d6', 'contacted', 'viewing', '11111111-1111-4111-8111-111111111111', now() - interval '19.09 days'),
('55cee5db-9e87-404c-a208-6977a9f25336', 'new', 'lost', '11111111-1111-4111-8111-111111111111', now() - interval '26.62 days'),
('87f8424d-aae6-4fc1-b6f2-dbfecd29a36f', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '26.97 days'),
('87f8424d-aae6-4fc1-b6f2-dbfecd29a36f', 'contacted', 'viewing', '11111111-1111-4111-8111-111111111111', now() - interval '20.72 days'),
('3875394c-e5d6-46e6-9a6e-c2f5ccc42903', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '19.27 days'),
('3875394c-e5d6-46e6-9a6e-c2f5ccc42903', 'contacted', 'viewing', '11111111-1111-4111-8111-111111111111', now() - interval '15.38 days'),
('3875394c-e5d6-46e6-9a6e-c2f5ccc42903', 'viewing', 'offer', '11111111-1111-4111-8111-111111111111', now() - interval '11.16 days'),
('3875394c-e5d6-46e6-9a6e-c2f5ccc42903', 'offer', 'lost', '11111111-1111-4111-8111-111111111111', now() - interval '6.70 days'),
('770c7798-37cc-463b-b2a0-345990604f62', 'new', 'lost', '11111111-1111-4111-8111-111111111111', now() - interval '4.79 days'),
('6daa2e68-8861-4e18-98e2-58880a8381be', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '26.16 days'),
('9c3eb2d5-91e1-4a96-b6f7-2255c01f36bf', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '8.71 days'),
('70c2903f-7a8d-43aa-b82a-65e048ca7651', 'new', 'contacted', '11111111-1111-4111-8111-111111111111', now() - interval '17.22 days'),
('70c2903f-7a8d-43aa-b82a-65e048ca7651', 'contacted', 'viewing', '11111111-1111-4111-8111-111111111111', now() - interval '16.51 days'),
('70c2903f-7a8d-43aa-b82a-65e048ca7651', 'viewing', 'offer', '11111111-1111-4111-8111-111111111111', now() - interval '14.48 days'),
('70c2903f-7a8d-43aa-b82a-65e048ca7651', 'offer', 'bought', '11111111-1111-4111-8111-111111111111', now() - interval '12.19 days');

insert into public.lead_notes (lead_id, author_id, body, created_at) values
('5af30553-5ec4-4e08-a9a3-b2e95d65a441', '11111111-1111-4111-8111-111111111111', 'Bezichtiging gepland, huurders zijn geïnformeerd.', now() - interval '5.01 days'),
('e27a984d-6548-41d0-bfcd-9eb1a7cad415', '11111111-1111-4111-8111-111111111111', 'Energielabel C, onderhoud kozijnen nodig.', now() - interval '13.02 days'),
('e27a984d-6548-41d0-bfcd-9eb1a7cad415', '11111111-1111-4111-8111-111111111111', 'Bezichtiging gepland, huurders zijn geïnformeerd.', now() - interval '16.82 days'),
('c0398710-8976-4334-a281-7efdae849217', '11111111-1111-4111-8111-111111111111', 'Bezichtiging gepland, huurders zijn geïnformeerd.', now() - interval '2.88 days'),
('c0398710-8976-4334-a281-7efdae849217', '11111111-1111-4111-8111-111111111111', 'Huurcontracten opgevraagd, komen deze week binnen.', now() - interval '4.49 days'),
('3d4cbf37-4eb9-4eff-8e88-cb2dd4e80839', '11111111-1111-4111-8111-111111111111', 'Bezichtiging gepland, huurders zijn geïnformeerd.', now() - interval '21.93 days'),
('1064005c-3985-43cf-bf76-be1d1efa2197', '11111111-1111-4111-8111-111111111111', 'Called owner: prefers communication in English.', now() - interval '2.77 days'),
('958ca9ba-0cd6-40c2-8ea2-622b504867ba', '11111111-1111-4111-8111-111111111111', 'Bod verstuurd met onderbouwing.', now() - interval '11.84 days'),
('a53f8a28-abf3-43fc-a181-3d25655238a6', '11111111-1111-4111-8111-111111111111', 'Huurcontracten opgevraagd, komen deze week binnen.', now() - interval '14.36 days'),
('d12dbc9a-aaf9-4531-8200-b1f08768a84f', '11111111-1111-4111-8111-111111111111', 'Bod verstuurd met onderbouwing.', now() - interval '24.89 days'),
('d12dbc9a-aaf9-4531-8200-b1f08768a84f', '11111111-1111-4111-8111-111111111111', 'Bod verstuurd met onderbouwing.', now() - interval '24.02 days'),
('f1eedba3-1343-4e61-9ca3-c4480279b6a6', '11111111-1111-4111-8111-111111111111', 'Eerste gesprek gehad: eigenaar wil binnen 3 maanden verkopen.', now() - interval '7.35 days'),
('c84a7b28-550a-4b46-acab-3301bc8f7d29', '11111111-1111-4111-8111-111111111111', 'Called owner: prefers communication in English.', now() - interval '11.62 days'),
('c84a7b28-550a-4b46-acab-3301bc8f7d29', '11111111-1111-4111-8111-111111111111', 'Bod verstuurd met onderbouwing.', now() - interval '9.48 days'),
('4ce1eb90-e669-4833-b841-d0a01fe771d6', '11111111-1111-4111-8111-111111111111', 'Bezichtiging gepland, huurders zijn geïnformeerd.', now() - interval '13.93 days'),
('4ce1eb90-e669-4833-b841-d0a01fe771d6', '11111111-1111-4111-8111-111111111111', 'Eigenaar heeft bedenktijd gevraagd tot eind van de maand.', now() - interval '10.09 days'),
('55cee5db-9e87-404c-a208-6977a9f25336', '11111111-1111-4111-8111-111111111111', 'Huurcontracten opgevraagd, komen deze week binnen.', now() - interval '11.62 days'),
('55cee5db-9e87-404c-a208-6977a9f25336', '11111111-1111-4111-8111-111111111111', 'Bod verstuurd met onderbouwing.', now() - interval '16.72 days'),
('87f8424d-aae6-4fc1-b6f2-dbfecd29a36f', '11111111-1111-4111-8111-111111111111', 'Bezichtiging gepland, huurders zijn geïnformeerd.', now() - interval '22.13 days'),
('87f8424d-aae6-4fc1-b6f2-dbfecd29a36f', '11111111-1111-4111-8111-111111111111', 'Owner chose another buyer; keep in touch for later.', now() - interval '14.80 days'),
('3875394c-e5d6-46e6-9a6e-c2f5ccc42903', '11111111-1111-4111-8111-111111111111', 'Energielabel C, onderhoud kozijnen nodig.', now() - interval '11.67 days'),
('770c7798-37cc-463b-b2a0-345990604f62', '11111111-1111-4111-8111-111111111111', 'Eigenaar heeft bedenktijd gevraagd tot eind van de maand.', now() - interval '1.41 days'),
('6daa2e68-8861-4e18-98e2-58880a8381be', '11111111-1111-4111-8111-111111111111', 'Huurcontracten opgevraagd, komen deze week binnen.', now() - interval '13.51 days'),
('6daa2e68-8861-4e18-98e2-58880a8381be', '11111111-1111-4111-8111-111111111111', 'Called owner: prefers communication in English.', now() - interval '18.24 days'),
('9c3eb2d5-91e1-4a96-b6f7-2255c01f36bf', '11111111-1111-4111-8111-111111111111', 'Eigenaar heeft bedenktijd gevraagd tot eind van de maand.', now() - interval '4.01 days'),
('9c3eb2d5-91e1-4a96-b6f7-2255c01f36bf', '11111111-1111-4111-8111-111111111111', 'Eigenaar heeft bedenktijd gevraagd tot eind van de maand.', now() - interval '5.80 days'),
('70c2903f-7a8d-43aa-b82a-65e048ca7651', '11111111-1111-4111-8111-111111111111', 'Bezichtiging gepland, huurders zijn geïnformeerd.', now() - interval '3.69 days');

-- Local only: a signed-in user WITHOUT admin rights, to test the "no access"
-- screen. viewer@huurbaken.test / huurbaken-viewer-2026
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) values (
  '00000000-0000-0000-0000-000000000000', '22222222-2222-4222-8222-222222222222', 'authenticated', 'authenticated',
  'viewer@huurbaken.test', extensions.crypt('huurbaken-viewer-2026', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
) on conflict do nothing;
insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
values (gen_random_uuid(), '22222222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222',
  jsonb_build_object('sub', '22222222-2222-4222-8222-222222222222', 'email', 'viewer@huurbaken.test', 'email_verified', true),
  'email', now(), now(), now()) on conflict do nothing;
