window.TruveSol = window.TruveSol || {};

(function (ns) {
  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  function eventCard(event) {
    const soldOut = event.spots <= 0;
    return `
      <article class="event-card">
        <div class="event-image">
          ${event.image_url ? `<img src="${escapeHtml(event.image_url)}" alt="" />` : "☀︎"}
        </div>
        <div class="event-card-body">
          <div>
            <span class="badge badge-type">${escapeHtml(event.type)}</span>
            ${soldOut ? '<span class="badge badge-sold-out">Sold out</span>' : ""}
          </div>
          <h3>${escapeHtml(event.title)}</h3>
          <p>${escapeHtml(event.description)}</p>
          <p class="meta">${escapeHtml(event.date)} &middot; ${escapeHtml(event.time)}</p>
          <p class="meta">${escapeHtml(event.venue)}</p>
          <div class="event-card-actions">
            <a class="btn btn-secondary" href="event.html?slug=${encodeURIComponent(event.slug)}">View details</a>
            <button class="btn btn-primary" data-rsvp-slug="${escapeHtml(event.slug)}" ${soldOut ? "disabled" : ""}>
              ${soldOut ? "Sold out" : "RSVP"}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function featuredEventCard(event) {
    const soldOut = event.spots <= 0;
    return `
      <div class="event-image">
        ${event.image_url ? `<img src="${escapeHtml(event.image_url)}" alt="" />` : "☀︎"}
      </div>
      <div>
        <span class="badge badge-featured">Featured</span>
        <span class="badge badge-type">${escapeHtml(event.type)}</span>
        <h2>${escapeHtml(event.title)}</h2>
        <p>${escapeHtml(event.description)}</p>
        <p class="meta">${escapeHtml(event.date)} &middot; ${escapeHtml(event.time)} &middot; ${escapeHtml(event.venue)}</p>
        <div class="event-card-actions">
          <a class="btn btn-secondary" href="event.html?slug=${encodeURIComponent(event.slug)}">View details</a>
          <button class="btn btn-primary" data-rsvp-slug="${escapeHtml(event.slug)}" ${soldOut ? "disabled" : ""}>
            ${soldOut ? "Sold out" : "RSVP"}
          </button>
        </div>
      </div>
    `;
  }

  function wireRsvpButtons(container, events) {
    container.querySelectorAll("[data-rsvp-slug]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const event = events.find((e) => e.slug === btn.dataset.rsvpSlug);
        if (event) ns.rsvpModal.open(event);
      });
    });
  }

  ns.render = { escapeHtml, eventCard, featuredEventCard, wireRsvpButtons };
})(window.TruveSol);
