"use client"


import ProfileSummary from "@/components/me/ProfileSummary";
import JoinedTreeList from "@/components/me/JoinedTreeList";
import { getJoinedTrees, getProfile } from "@/lib/data/profile";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";


export default  function MePage() {
  const supabase = createClient()
  const router = useRouter()

  const profile = getProfile()
  const joinedTrees = getJoinedTrees()

  async function onLogout (){
      const {data, error } = await supabase.auth.signOut()
      if(error){
        return "ログアウトできませんでした。もう一度お試しください"
      }
      router.push("/login");
      router.refresh();
    }


  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <ProfileSummary profile={profile} onLogout={onLogout} />
      <JoinedTreeList trees={joinedTrees} />
    </main>
  );
}
