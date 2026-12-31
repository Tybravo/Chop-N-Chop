"use client";

import { useState } from "react";
import { dropWindowService } from "@/services/admin/dropWindow.service";
import { DropForm, newDrop } from "./DropForm";

export default function AddDropWindowTab({ onCreated }: { onCreated: () => void }) {
  const [initial] = useState(newDrop);
  return (
    <div className="admin-card shadow-sm max-w-2xl p-4 sm:p-6">
      <DropForm isNew initial={initial} onSave={dropWindowService.createWindow} onSaved={onCreated} />
    </div>
  );
}
