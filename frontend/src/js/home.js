(function () {
  const { api, render } = window.TruveSol;
  const container = document.getElementById("home-events");
  if (!container) return;

  api
    .getEvents()
    .then((events) => {
      const preview = events.slice(0, 3);
      if (preview.length === 0) {
        container.innerHTML = '<p class="empty-state">No events scheduled yet — check back soon.</p>';
        return;
      }
      container.innerHTML = `<div class="grid grid-3">${preview.map(render.eventCard).join("")}</div>`;
      render.wireRsvpButtons(container, preview);
    })
    .catch(() => {
      container.innerHTML = '<p class="empty-state">Couldn\'t load events right now.</p>';
    });
})();
