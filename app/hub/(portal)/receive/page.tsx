"use client";

import { DropPage } from "@/components/hub/DropPage";
import { ExpectedMeals } from "@/components/hub/receiving/ExpectedMeals";

export default function HubReceivePage() {
  return (
    <DropPage title="Receive meals">
      {(hubId, drop) => <ExpectedMeals key={drop.id} hubId={hubId} drop={drop} />}
    </DropPage>
  );
}
