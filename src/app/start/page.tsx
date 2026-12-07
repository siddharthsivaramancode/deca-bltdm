import { RequireLogin } from "@/components/AccountPill";
import { Fresh } from "@/components/Fresh";
import { Onboarding } from "@/components/Onboarding";

export const metadata = { title: "Make your case-runner — Verdict" };

export default function StartPage() {
  return (
    <Fresh>
      <RequireLogin />
      <Onboarding />
    </Fresh>
  );
}
