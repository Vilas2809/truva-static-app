window.TruveSol = window.TruveSol || {};

(function (ns) {
  const API_BASE = "__API_BASE_URL__";

  async function request(path, options) {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    let body = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    if (!res.ok) {
      const message = (body && body.detail) || "Something went wrong. Please try again.";
      const err = new Error(message);
      err.status = res.status;
      throw err;
    }
    return body;
  }

  ns.api = {
    getEvents: () => request("/events"),
    getEvent: (slug) => request(`/events/${encodeURIComponent(slug)}`),
    submitRsvp: (payload) =>
      request("/rsvp", { method: "POST", body: JSON.stringify(payload) }),
    submitContact: (payload) =>
      request("/contact", { method: "POST", body: JSON.stringify(payload) }),
    createCheckoutSession: (payload) =>
      request("/stripe/create-checkout-session", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  };
})(window.TruveSol);
