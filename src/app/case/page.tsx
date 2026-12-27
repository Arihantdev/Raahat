import { Suspense } from "react";
import { Wizard } from "./Wizard";

export default function CasePage() {
  return (
    <Suspense fallback={null}>
      <Wizard />
    </Suspense>
  );
}
