insert into admins (email, role)
values
  ('admin@example.com', 'admin'),
  ('moderator@example.com', 'moderator')
on conflict (email) do update set role = excluded.role;

insert into nominations (
  id,
  colleague_name,
  company_name,
  company_public,
  department,
  month,
  title,
  story,
  photo_url,
  submitter_name,
  submitter_public,
  submitter_email,
  status,
  reports_count,
  moderation_notes
)
values
  ('11111111-1111-1111-1111-111111111111', 'Samira El Amrani', 'BrightDesk', true, 'Customer Success', '2025-01', 'Redder dan rood', 'Samira dook in elke klantcase en draaide ze binnen 24 uur om naar promoters. Ze coachte het hele team mee.', '/placeholders/nominee-1.svg', 'Jeroen', true, 'jeroen@example.com', 'approved', 0, 'Uitgelicht in nieuwsbrief'),
  ('22222222-2222-2222-2222-222222222222', 'Thomas de Groot', 'Helio Labs', false, 'Engineering', '2025-01', 'Incident hero', 'Thomas vond de race condition in ons betalingsproces en shipte binnen 2 uur een rollback-plan.', '/placeholders/nominee-2.svg', 'Anke', false, 'anke@example.com', 'approved', 1, null),
  ('33333333-3333-3333-3333-333333333333', 'Linh Tran', 'Nova Health', true, 'Operations', '2024-12', 'Weekend redding', 'Linh hield het weekendrooster overeind, regelde extra bezetting en communiceerde transparant naar klanten.', '/placeholders/nominee-3.svg', 'Bas', true, 'bas@example.com', 'approved', 0, null),
  ('44444444-4444-4444-4444-444444444444', 'Marcel van Veen', 'Acorn Retail', true, 'Product', '2024-11', 'Launch captain', 'Marcel stuurde de pilot van onze nieuwe app, verzamelde feedback en draaide 3 iteraties in 1 sprint.', '/placeholders/nominee-1.svg', 'Eva', false, 'eva@example.com', 'approved', 0, null),
  ('55555555-5555-5555-5555-555555555555', 'Chloe Martins', 'Shift Mobility', false, 'Marketing', '2024-10', 'Storyteller', 'Chloe schreef de campagne die onze leads verdubbelde en hielp Sales met battlecards.', '/placeholders/nominee-2.svg', 'Daan', true, 'daan@example.com', 'approved', 0, null),
  ('66666666-6666-6666-6666-666666666666', 'Yara Willems', 'Studio Bloom', true, 'Design', '2025-01', 'UX red-line', 'Yara maakte een design debt roadmap en startte een wekelijkse design jam.', '/placeholders/nominee-3.svg', 'Mila', false, 'mila@example.com', 'pending', 0, null),
  ('77777777-7777-7777-7777-777777777777', 'Ismail Aydi', 'Blue Crane', false, 'Data', '2024-12', 'Data steward', 'Ismail bouwde de eerste betrouwbare KPI-set en documenteerde elke bron.', '/placeholders/nominee-1.svg', 'Sofia', true, 'sofia@example.com', 'pending', 0, null),
  ('88888888-8888-8888-8888-888888888888', 'Noor Rahman', 'Vista', true, 'HR', '2024-09', 'Onboarding pro', 'Noor vernieuwde de onboarding en halveerde de time-to-productivity.', '/placeholders/nominee-2.svg', 'Tim', false, 'tim@example.com', 'rejected', 0, 'Niet verifieerbaar')
on conflict (id) do update set
  colleague_name = excluded.colleague_name,
  company_name = excluded.company_name,
  company_public = excluded.company_public,
  department = excluded.department,
  month = excluded.month,
  title = excluded.title,
  story = excluded.story,
  photo_url = excluded.photo_url,
  submitter_name = excluded.submitter_name,
  submitter_public = excluded.submitter_public,
  submitter_email = excluded.submitter_email,
  status = excluded.status,
  reports_count = excluded.reports_count,
  moderation_notes = excluded.moderation_notes;

insert into reports (id, nomination_id, reason, details, reporter_email, status)
values
  ('99999999-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Language', 'Titel bevatte mogelijk te harde woorden, graag checken.', 'reporter@example.com', 'open')
on conflict (id) do update set
  nomination_id = excluded.nomination_id,
  reason = excluded.reason,
  details = excluded.details,
  reporter_email = excluded.reporter_email,
  status = excluded.status;

insert into removal_requests (id, nomination_id, requester_email, details, status)
values
  ('aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '88888888-8888-8888-8888-888888888888', 'privacy@example.com', 'Graag verwijderen uit publieke feed vanwege privacy.', 'open')
on conflict (id) do update set
  nomination_id = excluded.nomination_id,
  requester_email = excluded.requester_email,
  details = excluded.details,
  status = excluded.status;
