INSERT INTO public.admins (user_id)
VALUES ('2a9d0646-c908-4337-9267-0c05b8b5dac1')
ON CONFLICT (user_id) DO NOTHING;