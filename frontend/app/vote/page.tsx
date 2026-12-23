import type { Metadata } from "next";
import { Ballot } from "./ballot";

export const metadata: Metadata = { title: "Ballot" };

export default function Page() {
  return <Ballot />;
}
