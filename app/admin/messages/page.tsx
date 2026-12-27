import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/app/api/auth/[...nextauth]/route";
import { getDb } from "@/lib/mongodb";
import AdminSidebar from "../component/AdminSidebar";
import MessagesManager, {
  type AdminMessageItem,
} from "../component/MessagesManager";

const DB_NAME = process.env.MONGODB_DB || "portfolio";

async function AdminMessagesContent() {
  const session = await auth();
  if (!session) {
    redirect("/");
  }

  let messages: AdminMessageItem[] = [];
  try {
    const db = await getDb(DB_NAME);
    const docs = await db
      .collection("messages")
      .find({})
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();

    messages = docs.map((d) => ({
      _id: String(d._id),
      name: String(d.name ?? ""),
      email: String(d.email ?? ""),
      subject: String(d.subject ?? ""),
      message: String(d.message ?? ""),
      status:
        d.status === "read" || d.status === "archived" ? d.status : "unread",
      emailSent: Boolean(d.emailSent),
      createdAt:
        d.createdAt instanceof Date
          ? d.createdAt.toISOString()
          : String(d.createdAt ?? ""),
    }));
  } catch (error) {
    console.error("AdminMessagesContent error:", error);
  }

  const handleSignOut = async () => {
    "use server";
    await signOut({ redirectTo: "/" });
  };

  return (
    <div className="admin-shell relative min-h-screen w-full overflow-x-clip bg-[#09090b] font-sans text-zinc-100">
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-70"
        style={{
          backgroundImage: "var(--admin-grid)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="relative z-10 flex min-h-screen">
        <AdminSidebar
          userName={session.user?.name}
          userImage={session.user?.image}
          onSignOut={handleSignOut}
        />

        <main className="w-full min-w-0 flex-1 space-y-6 px-4 pb-10 pt-24 sm:px-6 lg:ml-72 lg:px-10 lg:py-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                Messages reçus
              </h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Consulte, réponds et archive les demandes envoyées depuis le
                formulaire de contact.
              </p>
            </div>
            <Link
              href="/emails"
              className="w-fit rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Gérer les modèles e-mail
            </Link>
          </div>

          <MessagesManager initialMessages={messages} />
        </main>
      </div>
    </div>
  );
}

export default function AdminMessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#09090b] text-sm text-zinc-400">
          Chargement des messages...
        </div>
      }
    >
      <AdminMessagesContent />
    </Suspense>
  );
}
