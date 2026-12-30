"use client";

import { useEffect } from "react";

export default function RememberRsvp() {
  useEffect(() => {
    if (/^#edit=[A-Za-z0-9_-]{43}$/.test(location.hash)) {
      sessionStorage.setItem("pendingRsvp", location.hash);
      history.replaceState(null, "", location.pathname + location.search);
    }
  }, []);
  return null;
}
