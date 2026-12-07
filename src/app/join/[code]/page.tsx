import { Joiner } from "@/components/Joiner";

/* The invite link. The page itself is static; the code is read from the address bar in the
   browser, so nothing here waits on the server (an async-params version used to hang on
   "Joining your team…" with Cache Components on). */
export default function Page() {
  return (
    <main className="grid min-h-svh place-items-center bg-cream text-ink">
      <Joiner />
    </main>
  );
}
