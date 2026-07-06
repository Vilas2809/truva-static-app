(function () {
  const { api, render } = window.TruveSol;
  const root = document.getElementById("event-detail");
  if (!root) return;

  const slug = new URLSearchParams(window.location.search).get("slug");
  let currentEvent = null;

  function renderNotFound() {
    root.innerHTML = `
      <div class="empty-state">
        <h2>Event not found</h2>
        <p>This event may have been removed or the link is incorrect.</p>
        <a class="btn btn-primary" href="events.html">Back to Events</a>
      </div>
    `;
  }

  function renderEvent(event) {
    currentEvent = event;
    const soldOut = event.spots <= 0;

    document.title = `${event.title} — Truve Sol`;

    root.innerHTML = `
      <a class="back-link" href="events.html">&larr; Back to events</a>
      <div class="hero-small">
        <span class="badge badge-type">${render.escapeHtml(event.type)}</span>
        ${event.featured ? '<span class="badge badge-featured">Featured</span>' : ""}
        <h1>${render.escapeHtml(event.title)}</h1>
        <p class="lead">${render.escapeHtml(event.date)} &middot; ${render.escapeHtml(event.time)} &middot; ${render.escapeHtml(event.venue)}</p>
      </div>
      <div class="event-detail-grid">
        <div>
          <div class="event-image" style="margin-bottom:1.5rem;">
            ${event.image_url ? `<img src="${render.escapeHtml(event.image_url)}" alt="" />` : "☀︎"}
          </div>
          <h3>About this event</h3>
          <p>${render.escapeHtml(event.long_description || event.description)}</p>

          ${
            event.agenda.length
              ? `<h3>Agenda</h3><ul class="agenda-list">${event.agenda
                  .map(
                    (a) =>
                      `<li><span class="time">${render.escapeHtml(a.time)}</span><span>${render.escapeHtml(a.item)}</span></li>`
                  )
                  .join("")}</ul>`
              : ""
          }

          ${
            event.speakers.length
              ? `<h3 class="mt-2">Speakers &amp; hosts</h3><div class="speaker-grid">${event.speakers
                  .map(
                    (s) =>
                      `<div class="speaker"><div class="avatar">${render.escapeHtml(
                        s.name.split(" ").map((n) => n[0]).join("").slice(0, 2)
                      )}</div><div>${render.escapeHtml(s.name)}</div><div class="meta">${render.escapeHtml(s.role)}</div></div>`
                  )
                  .join("")}</div>`
              : ""
          }
        </div>
        <div class="card sidebar-card">
          <div class="row"><span class="label">Price</span><span>${render.escapeHtml(event.price)}</span></div>
          <div class="row"><span class="label">Availability</span><span>${soldOut ? "Sold out" : `${event.spots} of ${event.capacity} spots left`}</span></div>
          <div class="row"><span class="label">Location</span><span>${render.escapeHtml(event.venue)}${event.address ? ", " + render.escapeHtml(event.address) : ""}</span></div>
          <div style="margin-top:1.25rem; display:flex; flex-direction:column; gap:0.75rem;">
            <button id="detail-rsvp-btn" class="btn btn-primary btn-block" ${soldOut ? "disabled" : ""}>
              ${soldOut ? "Sold out" : "RSVP"}
            </button>
            <button id="detail-share-btn" class="btn btn-secondary btn-block">Share</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("detail-rsvp-btn").addEventListener("click", () => {
      window.TruveSol.rsvpModal.open(event);
    });

    document.getElementById("detail-share-btn").addEventListener("click", async () => {
      const shareData = { title: event.title, url: window.location.href };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
        } catch {
          /* user cancelled */
        }
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard.");
      }
    });
  }

  function load() {
    if (!slug) {
      renderNotFound();
      return;
    }
    api
      .getEvent(slug)
      .then(renderEvent)
      .catch(() => renderNotFound());
  }

  document.addEventListener("truvesol:rsvp-success", load);
  load();
})();
