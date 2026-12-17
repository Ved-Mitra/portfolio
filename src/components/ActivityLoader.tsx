import ActivitySection from "@/components/ActivitySection";
import { fetchGitHubActivity, fetchLeetCodeActivity } from "@/lib/activity";

export default async function ActivityLoader() {
  const [githubActivity, leetcodeActivity] = await Promise.all([
    fetchGitHubActivity("Ved-Mitra"),
    fetchLeetCodeActivity("Ved_Mitra_Verma"),
  ]);

  return <ActivitySection github={githubActivity} leetcode={leetcodeActivity} />;
}
