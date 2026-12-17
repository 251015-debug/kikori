"use client"
import AuthForm from "@/components/auth/AuthForm";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {

  const router = useRouter()

  const [serverError,setServerError] = useState("")
  const [isSubmitting , setIsSubmitting] = useState(false)

  async function onSubmit({email,password,displayName}) {
    const supabase  = createClient()

    setIsSubmitting(true)
    setServerError("")
    try{
      const {data,error} = await supabase.auth.signUp({email,password,options:{data:{displayName}}})
      if(error){
        setServerError('登録できませんでした。もう一度お試しください')
        return
      }
			if(data.user && data.session){
				
				router.push('/')
        router.refresh()
				//console.log("登録完了")
			}	
			else if(data.user && !data.session){
				setServerError("ログイン状態を確認できませんでした。ログイン画面からログインしなおしてください。")
				return	
			}
			else if(!data.user){
				setServerError("ユーザーがありません")
				return
			}

    }finally{
      setIsSubmitting(false)

    }
    
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <AuthForm mode="signup" onSubmit={onSubmit} serverError={serverError} isSubmitting={isSubmitting} />
    </main>
  );
}
