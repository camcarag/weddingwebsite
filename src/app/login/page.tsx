import type { Metadata } from "next";
import Image from "next/image";
import names from "../../../public/wedding/embroidery/camandjon-script.webp";
import sun from "../../../public/wedding/embroidery/Sun.webp";
import heart from "../../../public/wedding/embroidery/Heart.webp";
import IslandStitches, { Burda } from "../wedding/IslandStitches";
import "../wedding/embroidery.css";
import styles from "./login.module.css";
import RememberRsvp from "./RememberRsvp";
import { login } from "./actions";

export const metadata: Metadata = {
  title: "Cam & Jon | Welcome",
  description: "Enter your guest password to join us for our wedding weekend.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className={`wedding-fabric mustard-linen ${styles.page}`}>
      <RememberRsvp />
      <div className={`pina-panel ${styles.panel}`}>
        <IslandStitches />
        <Burda />
        <div className={styles.invitation}>
          <Image className={styles.sun} src={sun} unoptimized alt="" />
          <h1><Image src={names} alt="Cam & Jon" unoptimized preload /></h1>
          <p className={styles.welcome}>Welcome to our wedding weekend!</p>
          <form action={login} className={styles.form}>
            <label className="sr-only" htmlFor="password">Guest password</label>
            <input
              type="password"
              id="password"
              name="password"
              autoComplete="current-password"
              placeholder="Guest password"
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
            />
            {error && (
              <p id="login-error" role="alert" className={styles.error}>
                That password didn’t match. Please try again.
              </p>
            )}
            <button type="submit">Enter</button>
          </form>
          <Image className={styles.heart} src={heart} unoptimized alt="" />
        </div>
      </div>
    </main>
  );
}
