import { Edit, Eye, Loader2, Pause, Play, Trash2 } from "lucide-react";

export type WindowAction = "view" | "edit" | "suspend" | "reactivate" | "delete";

const ACTIONS: Record<WindowAction, { label: string; icon: React.ElementType; look: string }> = {
  view: { label: "View", icon: Eye, look: "bg-[#FC6B31] border-[#c04f1d] hover:bg-[#e55a20]" },
  edit: { label: "Edit", icon: Edit, look: "bg-blue-600 border-blue-800 hover:bg-blue-500" },
  suspend: { label: "Suspend", icon: Pause, look: "bg-gray-600 border-gray-800 hover:bg-gray-500" },
  reactivate: { label: "Reactivate", icon: Play, look: "bg-green-600 border-green-800 hover:bg-green-500" },
  delete: { label: "Delete", icon: Trash2, look: "bg-red-600 border-red-800 hover:bg-red-500" },
};

interface WindowActionsProps {
  isOpen: boolean;
  /** The action that is being saved for this window. */
  busy?: string;
  disabled: boolean;
  onAction: (action: WindowAction) => void;
}

export function WindowActions({ isOpen, busy, disabled, onAction }: WindowActionsProps) {
  const shown: WindowAction[] = ["view", "edit", isOpen ? "suspend" : "reactivate", "delete"];
  return (
    <div className="grid grid-cols-2 gap-2 xl:flex xl:justify-end">
      {shown.map((action) => {
        const { label, icon, look } = ACTIONS[action];
        const Icon = busy === action ? Loader2 : icon;
        return (
          <button
            key={action}
            type="button"
            disabled={disabled}
            onClick={() => onAction(action)}
            className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold text-white border-b-4 shadow-md transition-colors disabled:opacity-60 ${look}`}
          >
            <Icon className={`w-4 h-4 ${busy === action ? "animate-spin" : ""}`} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
