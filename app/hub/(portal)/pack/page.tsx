"use client";

import { DropPage } from "@/components/hub/DropPage";
import { PackingList } from "@/components/hub/packing/PackingList";

export default function HubPackPage() {
  return (
    <DropPage title="Pack orders">
      {(hubId, drop) => <PackingList key={drop.id} hubId={hubId} dropId={drop.id} />}
    </DropPage>
  );
}
