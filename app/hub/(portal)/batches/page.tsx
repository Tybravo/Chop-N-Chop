"use client";

import { BatchList } from "@/components/hub/batches/BatchList";
import { DropPage } from "@/components/hub/DropPage";

export default function HubBatchesPage() {
  return (
    <DropPage title="Batches">
      {(hubId, drop) => <BatchList key={drop.id} hubId={hubId} dropId={drop.id} />}
    </DropPage>
  );
}
