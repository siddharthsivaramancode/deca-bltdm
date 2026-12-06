import { Suspense } from "react";
import { Joiner } from "@/components/Joiner";

async function Join({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <Joiner code={code} />;
}

export default function Page({ params }: { params: Promise<{ code: string }> }) {
  return (
    <main className="grid min-h-svh place-items-center bg-cream text-ink">
      <Suspense fallback={<p className="text-[18px] font-[800]">Joining your team…</p>}>
        <Join params={params} />
      </Suspense>
    </main>
  );
}
