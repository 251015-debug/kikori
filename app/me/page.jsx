import ProfileSummary from "@/components/me/ProfileSummary";
import JoinedTreeList from "@/components/me/JoinedTreeList";
import { getJoinedTrees, getProfile } from "@/lib/data/profile";

export default async function MePage() {
  const [profile, joinedTrees] = await Promise.all([
    getProfile(),
    getJoinedTrees(),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <ProfileSummary profile={profile} />
      <JoinedTreeList trees={joinedTrees} />
    </main>
  );
}
