import { redirect, RedirectType } from "next/navigation";

export default function MorePage() {
  redirect("/goals", RedirectType.replace);
}
