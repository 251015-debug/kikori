import { getAdminAuthorization } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createClient();

  try {
    const authorization = await getAdminAuthorization(supabase);
    if (authorization.error) {
      return Response.json(
        { ok: false, error: authorization.error },
        { status: authorization.status }
      );
    }

    const { data, error } = await supabase.rpc(
      "admin_force_rotate_weekly_trees"
    );

    if (error) throw error;

    const result = data?.[0];
    if (!result) {
      throw new Error("Tree rotation did not return a result");
    }

    return Response.json({
      ok: true,
      processedTrees: result.processed_trees,
      completedTrees: result.completed_trees,
      unfinishedTrees: result.unfinished_trees,
      insertedTrees: result.inserted_trees,
    });
  } catch (error) {
    console.error("Admin tree rotation failed:", error);
    return Response.json(
      { ok: false, error: "tree_rotation_failed" },
      { status: 500 }
    );
  }
}
