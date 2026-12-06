import { PlayfulHero } from "@/components/hero/PlayfulHero";
import { CaseArchive, FinalCall, JudgeForm, ScoreAnatomy } from "@/components/LandingSections";

export default function Landing() {
  return (
    <main className="flex-1 bg-cream">
      <PlayfulHero />
      <ScoreAnatomy />
      <JudgeForm />
      <CaseArchive />
      <FinalCall />
      <footer className="flex flex-col justify-between gap-2 bg-cream px-6 pb-10 text-[12px] text-ink/55 sm:flex-row md:px-10">
        <span>Verdict is an independent study tool, not affiliated with or endorsed by DECA Inc.</span>
        <span>Past events open on deca.org.</span>
      </footer>
    </main>
  );
}
