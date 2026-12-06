export type RoomId = "drill" | "test" | "buzz" | "prep" | "court" | "library" | "nook" | "trophy";

export interface Room {
  id: RoomId;
  name: string;
  href: string;
  /** what you do inside, in one plain line */
  does: string;
  color: string; // door + sign colour
  /** door position along the lobby's back wall (x) */
  x: number;
}

export const ROOMS: Room[] = [
  { id: "drill", name: "Drill Hall", href: "/drill", does: "Ten exam questions, one at a time", color: "#f7d774", x: -11.55 },
  { id: "test", name: "Test Hall", href: "/test", does: "Take a timed exam and get your score back", color: "#9fd6e8", x: -8.25 },
  { id: "buzz", name: "Buzzer Room", href: "/buzz", does: "The judge reads a definition. Buzz in before they finish.", color: "#ffb27a", x: -4.95 },
  { id: "prep", name: "Prep Room", href: "/case", does: "Read a case, 30 minutes on the clock", color: "#a6dcc8", x: -1.65 },
  { id: "court", name: "Courtroom", href: "/court", does: "Present to the judge, answer questions, get scored", color: "#f5a9b8", x: 1.65 },
  { id: "library", name: "Library", href: "/library", does: "Open any case and read it, then practise it", color: "#8fb8f5", x: 4.95 },
  { id: "nook", name: "Study Nook", href: "/learn", does: "Flip cards for every indicator and the whole word bank", color: "#c4bdf2", x: 8.25 },
  { id: "trophy", name: "Trophy Room", href: "/trophy", does: "See what you've won, your score wall, and what to practise next", color: "#f7c948", x: 11.55 },
];

export const roomById = (id: RoomId) => ROOMS.find((r) => r.id === id)!;
