import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();

  // SECURITY FIX [M-2]: Check session.user.id, not just session.user.
  // A malformed JWT could have a truthy user object with undefined id.
  if (!session?.user?.id) redirect("/login");

  return (
    <>
      <header className="dashboard-header">
        <h2>🚀 MyApp</h2>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
        >
          <button
            type="submit"
            style={{
              background: "none",
              border: "1px solid #eee",
              borderRadius: 8,
              padding: "8px 16px",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
              color: "#666",
            }}
          >
            Sign out
          </button>
        </form>
      </header>

      <div className="dashboard-body">
        <div className="welcome-card">
          <h1>Hey, {session.user.name ?? "there"} 👋</h1>
          <p>You're logged in. Build something awesome.</p>
          <span className="badge">{session.user.email}</span>
        </div>

        {/* ── Add your hackathon features below this line ── */}
      </div>
    </>
  );
}
