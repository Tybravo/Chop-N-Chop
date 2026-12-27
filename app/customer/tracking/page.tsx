import { redirect } from "next/navigation";

/** Orders have one list now. Old links and bookmarks still lead there. */
export default function OldOrdersPage() {
  redirect("/customer/drops");
}
