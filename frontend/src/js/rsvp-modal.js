window.TruveSol = window.TruveSol || {};

(function (ns) {
  const dialog = document.getElementById("rsvp-dialog");
  if (!dialog) return;

  const formView = document.getElementById("rsvp-form-view");
  const confirmView = document.getElementById("rsvp-confirm-view");
  const form = document.getElementById("rsvp-form");
  const errorBox = document.getElementById("rsvp-error");
  const eventNameEl = document.getElementById("rsvp-event-name");

  let currentEvent = null;

  function resetDialog() {
    form.reset();
    errorBox.style.display = "none";
    errorBox.textContent = "";
    formView.style.display = "block";
    confirmView.style.display = "none";
  }

  function open(event) {
    currentEvent = event;
    eventNameEl.textContent = event.title;
    resetDialog();
    dialog.showModal();
  }

  dialog.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => dialog.close());
  });

  dialog.addEventListener("close", () => {
    currentEvent = null;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentEvent) return;

    const fullName = form.name.value.trim();
    const spaceIdx = fullName.indexOf(" ");
    const firstName = spaceIdx === -1 ? fullName : fullName.slice(0, spaceIdx);
    const lastName = spaceIdx === -1 ? "—" : fullName.slice(spaceIdx + 1).trim();

    const payload = {
      event_slug: currentEvent.slug,
      event_title: currentEvent.title,
      first_name: firstName,
      last_name: lastName || "—",
      email: form.email.value.trim(),
      phone: form.phone.value.trim() || null,
      company: form.company.value.trim() || null,
      role: form.role.value,
      notes: form.notes.value.trim() || null,
    };

    errorBox.style.display = "none";
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      await ns.api.submitRsvp(payload);
      formView.style.display = "none";
      confirmView.style.display = "block";
      document.dispatchEvent(
        new CustomEvent("truvesol:rsvp-success", { detail: { slug: currentEvent.slug } })
      );
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.style.display = "block";
    } finally {
      submitBtn.disabled = false;
    }
  });

  ns.rsvpModal = { open };
})(window.TruveSol);
