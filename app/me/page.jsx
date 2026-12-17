"use client"


import ProfileSummary from "@/components/me/ProfileSummary";
import JoinedTreeList from "@/components/me/JoinedTreeList";
import { getJoinedTrees, getProfile, getProfileChoices } from "@/lib/data/profile";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState ,useEffect } from "react";




export default  function MePage() {
  const router = useRouter()

const [profile, setProfile] = useState(null);
const [joinedTrees, setJoinedTrees] = useState([]);
const [characters, setCharacters] = useState([]);
const [items, setItems] = useState([]);
const [isLoading, setIsLoading] = useState(true);
const [loadError, setLoadError] = useState("");

useEffect(() => {
  let isActive = true;

  async function loadPageData() {
    try {
      const [nextProfile, nextJoinedTrees, profileChoices] = await Promise.all([
        getProfile(),
        getJoinedTrees(),
        getProfileChoices(),
      ]);

      if (isActive) {
        setProfile(nextProfile);
        setJoinedTrees(nextJoinedTrees);
        setCharacters(profileChoices.characters);
        setItems(profileChoices.items);
      }
    } catch {
      if (isActive) setLoadError("マイページを読み込めませんでした");
    } finally {
      if (isActive) setIsLoading(false);
    }
  }

  loadPageData();

  return () => {
    isActive = false;
  };
}, []);
  

  async function onLogout (){
      const supabase = createClient()
      const {data, error } = await supabase.auth.signOut()
      if(error){
        return "ログアウトできませんでした。もう一度お試しください"
      }
      router.push("/login");
      router.refresh();
    }


  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {isLoading ? (
        <p>マイページ読み込み中…</p>
      ): loadError ? (
        <p role="alert">{loadError}</p>
      ) : profile ? (
        <>
          <ProfileSummary profile={profile} onLogout={onLogout} characters={characters} items={items} />
          <JoinedTreeList trees={joinedTrees} />
        </>
      ):(
        <p role="alert">プロフィールを読み込めませんでした </p>
      )}

    </main>
  );
}
