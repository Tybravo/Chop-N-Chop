"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { addHours } from "@/lib/drop-times";
import { dropWindowService } from "@/services/admin/dropWindow.service";
import { ConfigureDropWindowRequest, DROP_WINDOW_TYPES, DropWindowResponse } from "@/types/admin";
import { DropForm } from "./DropForm";
import { HOURS_TO_COOK } from "./drop-window-labels";

interface EditDropWindowModalProps {
  window: DropWindowResponse;
  onClose: () => void;
  onSaved: () => void;
}

/** The vendors' time stays empty if it's simply two hours after orders close. */
function toRequest({ deliveryDate, ordersOpenAt, ordersCloseAt, dropMenus }: DropWindowResponse): ConfigureDropWindowRequest {
  const deadline = dropMenus[0]?.vendorDropoffDeadline?.slice(0, 16);
  const isChosen = deadline?.startsWith(deliveryDate) && (deadline !== addHours(ordersCloseAt, HOURS_TO_COOK) || !ordersCloseAt.startsWith(deliveryDate));
  return {
    meals: DROP_WINDOW_TYPES.filter((meal) => dropMenus.some((menu) => menu.category === meal)),
    deliveryDate,
    ordersOpenAt: ordersOpenAt.slice(0, 16),
    ordersCloseAt: ordersCloseAt.slice(0, 16),
    vendorsArriveBy: isChosen ? deadline!.slice(11) : "",
  };
}

export function EditDropWindowModal({ window: dropWindow, onClose, onSaved }: EditDropWindowModalProps) {
  const [initial] = useState(() => toRequest(dropWindow));
  return (
    <Modal isOpen onClose={onClose} title="Edit drop" className="max-w-xl">
      <DropForm initial={initial} onSave={(drop) => dropWindowService.updateWindow(dropWindow.id, drop)} onSaved={onSaved} />
    </Modal>
  );
}
