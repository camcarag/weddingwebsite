import { connection } from "next/server";
import WeddingContent from "./WeddingContent";

export default async function WeddingPage() {
  await connection();
  const onlineRsvp = Boolean(process.env.RSVP_WEB_APP_URL && process.env.RSVP_WEB_APP_SECRET);
  return <WeddingContent onlineRsvp={onlineRsvp} />;
}
