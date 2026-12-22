 
    INSERT INTO public.admins (user_id)
    VALUES ('66700fd2-92be-4302-8cdf-c61c32094956')
    ON CONFLICT (user_id) DO NOTHING;