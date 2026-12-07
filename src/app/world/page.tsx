import { RequireLogin } from "@/components/AccountPill";
import { Fresh } from "@/components/Fresh";
import { World } from "@/components/world/World";

export const metadata = { title: "The lobby — Verdict" };

export default function WorldPage() {
  return (
    <Fresh>
      <RequireLogin />
      <World />
    </Fresh>
  );
}
