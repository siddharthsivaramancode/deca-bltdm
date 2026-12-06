import { Fresh } from "@/components/Fresh";
import { TestHall } from "@/components/rooms/TestHall";

export const metadata = { title: "Test Hall — Verdict" };

export default function Page() {
  return (
    <Fresh>
      <TestHall />
    </Fresh>
  );
}
