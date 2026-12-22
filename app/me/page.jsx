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
        <div className="space-y-4 rounded-xl border border-stone-200 bg-white p-6 text-center shadow-sm">
          <p role="alert" className="text-base font-bold text-stone-800">
            ログインまたは新規登録をしてください
          </p>
          <div className="flex justify-center gap-3">
            <a
              href="/login"
              className="rounded-lg bg-green-700 px-4 py-2 text-sm font-bold text-white hover:bg-green-800"
            >
              ログイン
            </a>
            <a
              href="/signup"
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-800 hover:bg-stone-100"
            >
              新規登録
            </a>
          </div>
        </div>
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
