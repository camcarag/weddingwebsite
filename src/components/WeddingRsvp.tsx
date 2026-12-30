"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type Answer = { name: string; dinner: string; wedding: string; buddymoon?: string; dietary: string; whatsapp?: string };
type Existing = { email: string; revision: string; answers: Answer[]; key: string };
type Questions = { askBuddymoon: boolean; askWhatsApp: boolean };

function phoneNumber(value: FormDataEntryValue | undefined) {
  return typeof value === "string" ? value.trim().replace(/[ ().-]/g, "") : undefined;
}

async function requestRsvp(data: object) {
  return fetch("/api/rsvp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export default function WeddingRsvp({ online }: { online: boolean }) {
  const [guests, setGuests] = useState<string[]>([]);
  const [questions, setQuestions] = useState<Questions>();
  const [existing, setExisting] = useState<Existing>();
  const [recover, setRecover] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const id = useRef("");
  const verified = guests.length > 0;

  useEffect(() => {
    if (!online) return;
    let active = true;
    async function loadInvite() {
      const fragment = location.hash.startsWith("#edit=") ? location.hash : sessionStorage.getItem("pendingRsvp");
      if (!fragment || !/^#edit=[A-Za-z0-9_-]{43}$/.test(fragment)) return;
      const key = fragment.slice(6);
      const panel = form.current?.closest("details");
      if (panel) {
        panel.open = true;
        panel.scrollIntoView();
      }
      setBusy(true);
      setError("");
      try {
        const response = await requestRsvp({ review: true, key });
        if (!response.ok) throw new Error();
        const result: Existing & Questions = await response.json();
        if (!active) return;
        setExisting({ ...result, key });
        setQuestions({ askBuddymoon: result.askBuddymoon, askWhatsApp: result.askWhatsApp });
        setGuests(result.answers.map(answer => answer.name));
        setRecover(false);
        sessionStorage.removeItem("pendingRsvp");
        history.replaceState(null, "", "#rsvp-details");
      } catch {
        if (active) setError("We couldn’t open this RSVP. Try the link again or request a new email.");
      } finally {
        if (active) setBusy(false);
      }
    }
    void loadInvite();
    return () => { active = false; };
  }, [online]);

  function reset() {
    setGuests([]);
    setQuestions(undefined);
    setExisting(undefined);
    setError("");
    setRecover(false);
    id.current = "";
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      if (verified) id.current ||= crypto.randomUUID();
      const answers = guests.map((name, index) => ({
        name,
        dinner: data[`dinner-${index}`],
        wedding: data[`wedding-${index}`],
        buddymoon: data[`buddymoon-${index}`],
        whatsapp: phoneNumber(data[`whatsapp-${index}`]),
        dietary: data[`dietary-${index}`],
      }));
      const response = await requestRsvp({
        name: data.name, email: data.email, lookup: !verified && !recover, resend: recover,
        key: existing?.key, revision: existing?.revision, answers, id: id.current,
      });
      if (response.status === 409) {
        reset();
        setRecover(true);
        setError("We already have a reply for this invitation. Request an edit link below.");
        return;
      }
      if (response.status === 412) {
        setError("Someone updated this RSVP. Open the link in your latest email to review the changes.");
        return;
      }
      if (response.status === 422) {
        reset();
        setError("We couldn’t match this invitation. Check the name or message Cam or Jon.");
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (result.requested) setMessage("If the details match, we’ll send a copy and private edit link to the original contact email.");
      else if (result.names) {
        setQuestions({ askBuddymoon: result.askBuddymoon, askWhatsApp: result.askWhatsApp });
        setGuests(result.names);
      }
      else if (result.saved) setMessage("Thank you! We’ve saved your RSVP. We’ll email you a copy with a private link to make changes.");
      else throw new Error();
    } catch {
      setError("We couldn’t confirm your request. Please try again or message Cam or Jon.");
    } finally {
      setBusy(false);
    }
  }

  if (!online) return <p>Online RSVPs are unavailable. Please message Cam or Jon.</p>;
  if (message) return <p role="status">{message}</p>;

  function actionLabel() {
    if (busy) return "Please wait…";
    if (recover) return "Email my edit link";
    if (existing) return "Save changes";
    if (!verified) return "Find my invitation";
    return guests.length > 1 ? "Send our RSVP" : "Send my RSVP";
  }

  return (
    <form ref={form} className="wedding-rsvp-form" onSubmit={submit}>
      {existing ? <p>Review your invitation and save any changes. We’ll send an updated copy to {existing.email}.</p>
        : recover ? <p>Enter a guest’s full name and the contact email used for the original RSVP.</p>
        : <p>Enter any guest’s full name to RSVP for everyone on your invitation.</p>}
      <fieldset disabled={busy}>
        {!existing && <label>Guest’s full name
          <input name="name" autoComplete="name" maxLength={150} required readOnly={verified} />
        </label>}
        {!existing && (verified || recover) && (
          <label>Contact email
            <input name="email" type="email" autoComplete="email" maxLength={254} required />
            {!recover && <small>We’ll send your RSVP and a private edit link here.</small>}
          </label>
        )}
        {verified && questions?.askWhatsApp && (
          <div id="whatsapp-info">
            Our wedding coordinator will start a WhatsApp group before the wedding to share weekend updates.{" "}
            {guests.length === 1 ? "Add your number below if you’d like to join." : "Only add numbers for guests who’d like to join."}{" "}
            Group members can see each other’s numbers.
          </div>
        )}
        {guests.map((guest, index) => (
          <fieldset className="rsvp-guest" key={index}>
            <legend>{guest}</legend>
            {([["dinner", "Sunset Salu-Salo · November 28"], ["wedding", "Wedding day · November 29"]] as const).map(([key, label]) => (
              <label key={key}>{label}
                <select name={`${key}-${index}`} required defaultValue={existing?.answers[index][key] ?? ""}>
                  <option value="" disabled>Select a response</option>
                  <option value="Yes">Attending</option>
                  <option value="No">Unable to attend</option>
                </select>
              </label>
            ))}
            {questions?.askBuddymoon && (
              <label>Buddymoon in El Nido (optional)
                <small>November 30 to December 3. No commitment needed!</small>
                <select name={`buddymoon-${index}`} defaultValue={existing?.answers[index].buddymoon ?? ""}>
                  <option value="">Interested in joining us?</option>
                  <option value="Interested">Yes, I’m interested</option>
                  <option value="Maybe">Maybe</option>
                  <option value="No">No, thanks</option>
                </select>
              </label>
            )}
            <label>Dietary requirements (optional)
              <textarea name={`dietary-${index}`} defaultValue={existing?.answers[index].dietary} maxLength={500} rows={2} />
            </label>
            {questions?.askWhatsApp && (
              <label>WhatsApp number (optional)
                <input
                  type="tel" name={`whatsapp-${index}`} autoComplete="off"
                  aria-describedby="whatsapp-info" defaultValue={existing?.answers[index].whatsapp ?? ""}
                  placeholder="+1 202 555 0123" maxLength={32}
                  onChange={event => {
                    const value = event.currentTarget.value;
                    event.currentTarget.setCustomValidity(!value.trim() || /^\+[1-9]\d{6,14}$/.test(phoneNumber(value) ?? "")
                      ? "" : "Enter a phone number starting with + and your country code, or leave this field blank.");
                  }}
                />
                <small>Include your country code, such as +1 or +63.</small>
              </label>
            )}
          </fieldset>
        ))}
        <button type="submit">{actionLabel()}</button>
        <button className="rsvp-secondary" type="button" onClick={() => {
          reset();
          if (!recover && !verified) setRecover(true);
        }}>{recover || verified ? "Find another invitation" : "Already replied? Request an edit link"}</button>
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
