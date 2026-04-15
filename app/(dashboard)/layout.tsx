import { redirect } from "next/navigation";
import { createClient } from "../utils/supabase/server";
import Sidebar from "../components/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

 // app/(dashboard)/layout.tsx
const profile = {
  username: user.user_metadata.user_name,
  avatar:   user.user_metadata.avatar_url,
  name:     user.user_metadata.full_name,
  plan:     "Pro plan", // or pull from your DB
};

return (
  <div style={{ display: "flex", height: "100vh" }}>
    <Sidebar profile={profile} />
    <main style={{ flex: 1, overflowY: "auto" }}>
      {children}
    </main>
  </div>
);
}