import ProfileSummary from "@/components/me/ProfileSummary";
import JoinedTreeList from "@/components/me/JoinedTreeList";
import { getJoinedTrees, getProfile } from "@/lib/data/profile";

export default async function MePage() {
  const [profile, joinedTrees] = await Promise.all([
    getProfile(),
    getJoinedTrees(),
  ]);

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4">
      <ProfileSummary profile={profile} />
      <JoinedTreeList trees={joinedTrees} />
    </main>
  );
}
