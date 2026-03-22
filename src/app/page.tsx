import Link from "next/link";
import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth();

  return (
    <div className="container">
      <div className="card" style={{ textAlign: "center" }}>
        <h1>🚀 Hackathon Skeleton</h1>
        <p className="subtitle" style={{ marginTop: 8 }}>
          Frontend · Backend · Database · Auth — all wired up.
        </p>

        <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 12 }}>
          {session ? (
            <Link href="/dashboard">
              <button className="btn btn-primary">Go to Dashboard →</button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <button className="btn btn-primary">Login</button>
              </Link>
              <Link href="/register">
                <button className="btn btn-google">Register</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
