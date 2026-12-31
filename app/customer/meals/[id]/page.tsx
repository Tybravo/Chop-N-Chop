import type { Metadata } from "next";
import { MealPage } from "@/components/customer/meals/MealPage";
import { DROP_PARAM } from "@/lib/meal-link";
import { mealPreview } from "@/lib/meal-preview";

export async function generateMetadata({ params, searchParams }: PageProps<"/customer/meals/[id]">): Promise<Metadata> {
  const dropId = (await searchParams)[DROP_PARAM];
  return mealPreview((await params).id, typeof dropId === "string" ? dropId : undefined);
}

export default async function Page({ params }: PageProps<"/customer/meals/[id]">) {
  return <MealPage id={(await params).id} />;
}
