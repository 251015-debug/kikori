import { mockJoinedTrees, mockProfile } from "@/mocks/profile";

export async function getProfile() {
  return mockProfile;
}

export async function getJoinedTrees() {
  return mockJoinedTrees;
}
