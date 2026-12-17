"use client"
import AuthForm from "@/components/auth/AuthForm";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {

  const router = useRouter()

  const [serverError,setServerError] = useState("")
  const [isSubmitting, setIsSubmitting] =useState(false)

  async function onSubmit({email,password}){
    const supabase = createClient()

    setIsSubmitting(true)

    try{
      const {data,error} = await supabase.auth.signInWithPassword({email,password})
      if(error){
        setServerError('メールアドレスかパスワードが違います')
        return
      }
      router.push('/')
      router.refresh()
    }finally{
      setIsSubmitting(false)
    }



  }
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <AuthForm mode="login" onSubmit={onSubmit} serverError={serverError} isSubmitting={isSubmitting} />
    </main>
  );
}
