import { Suspense } from "react";
import { notFound } from "next/navigation";
import SharedStays from "./SharedStays";

export default function Page() {
  if (process.env.BOOKSTAY_SHARED_INVENTORY !== "1") notFound();
  return <Suspense fallback={<p>Loading stays…</p>}><SharedStays /></Suspense>;
}
