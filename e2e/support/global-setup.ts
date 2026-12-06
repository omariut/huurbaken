import { deleteTestLeads, db } from "./db";
import { startMockResend } from "./mock-resend";

export default async function globalSetup() {
  // Fail fast with a clear message if the local stack isn't up.
  const { error } = await db().from("admins").select("user_id").limit(1);
  if (error) throw new Error(`Local Supabase not reachable (${error.message}). Run: npx supabase start && npx supabase db reset`);

  await deleteTestLeads(); // leftovers from an interrupted run
  const server = await startMockResend(3299);

  // Returned function = global teardown.
  return async () => {
    server.close();
    await deleteTestLeads();
  };
}
