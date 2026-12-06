import { Fresh } from "@/components/Fresh";
import { Buzzer } from "@/components/rooms/Buzzer";

export const metadata = { title: "Buzzer Room — Verdict" };

export default function Page() {
  return (
    <Fresh>
      <Buzzer />
    </Fresh>
  );
}
