(function () {
  const { api, render } = window.TruveSol;
  const featuredContainer = document.getElementById("featured-event");
  const gridContainer = document.getElementById("events-grid");
  if (!gridContainer) return;

  let allEvents = [];

  function draw() {
    if (allEvents.length === 0) {
      featuredContainer.style.display = "none";
      gridContainer.innerHTML = '<p class="empty-state">No events scheduled yet — check back soon.</p>';
      return;
    }

    const featured = allEvents.find((e) => e.featured) || allEvents[0];
    const rest = allEvents.filter((e) => e.slug !== featured.slug);

    featuredContainer.style.display = "grid";
    featuredContainer.innerHTML = render.featuredEventCard(featured);
    render.wireRsvpButtons(featuredContainer, [featured]);

    gridContainer.innerHTML = rest.length
      ? `<div class="grid grid-3">${rest.map(render.eventCard).join("")}</div>`
      : "";
    render.wireRsvpButtons(gridContainer, rest);
  }

  function load() {
    api
      .getEvents()
      .then((events) => {
        allEvents = events;
        draw();
      })
      .catch(() => {
        gridContainer.innerHTML = '<p class="empty-state">Couldn\'t load events right now.</p>';
      });
  }

  document.addEventListener("truvesol:rsvp-success", load);
  load();
})();
