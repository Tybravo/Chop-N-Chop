import type { Metadata } from "next";
import { vendorLabel, type Drop } from "@/services/customer/menu.service";

const API = process.env.NEXT_PUBLIC_API_URL || "https://drive-thru-afia.onrender.com";
const KEPT_FOR_SECONDS = 5 * 60;
/** Chat apps give up on a preview soon after this. */
const PATIENCE_MS = 6_000;

async function getDrops(when: "today" | "upcoming"): Promise<Drop[]> {
  const answer = await fetch(`${API}/api/v1/drops/${when}`, {
    headers: { "X-App-Brand": "CHOP_N_CHOP" },
    next: { revalidate: KEPT_FOR_SECONDS },
    signal: AbortSignal.timeout(PATIENCE_MS),
  });
  return answer.ok ? answer.json() : [];
}

/** Chat apps skip pictures that are too big, so Cloudinary makes a small one in the shape of a preview. */
const previewImage = (url: string) =>
  url.startsWith("https://res.cloudinary.com/") ? url.replace("/image/upload/", "/image/upload/c_fill,w_1200,h_630,q_auto,f_jpg/") : url;

/** What WhatsApp and others show for a link to a meal. Empty if the meal isn't in any drop or the backend doesn't answer. */
export async function mealPreview(ref: string, dropId?: string): Promise<Metadata> {
  const drops = (await Promise.all([getDrops("today"), getDrops("upcoming")].map((load) => load.catch(() => [])))).flat();
  const meals = drops.flatMap((drop) => drop.meals.filter((meal) => (meal.dishId ?? meal.id) === ref).map((meal) => ({ ...meal, dropId: drop.id })));
  const meal = meals.find((other) => other.dropId === dropId) ?? meals[0];
  if (!meal) return {};

  const title = `${meal.name} from ${vendorLabel(meal.vendorName)}`;
  const description = meal.description || "Order it on Chop-n-Chop and choose when it's delivered.";
  const images = meal.imageUrl ? [{ url: previewImage(meal.imageUrl), alt: meal.name }] : [];
  return {
    title: `${title} | Chop-n-Chop`,
    description,
    openGraph: { type: "website", siteName: "Chop-n-Chop", title, description, images },
    twitter: { card: meal.imageUrl ? "summary_large_image" : "summary", title, description, images },
  };
}
