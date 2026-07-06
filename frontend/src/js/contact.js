(function () {
  const { api } = window.TruveSol;
  const form = document.getElementById("contact-form");
  if (!form) return;

  const messageBox = document.getElementById("contact-message");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      first_name: form.first_name.value.trim(),
      last_name: form.last_name.value.trim(),
      email: form.email.value.trim(),
      linkedin_url: form.linkedin_url.value.trim() || null,
      role: form.role.value || null,
      inquiry_type: form.inquiry_type.value,
      message: form.message.value.trim() || null,
    };

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    messageBox.style.display = "none";

    try {
      await api.submitContact(payload);
      messageBox.className = "form-message success";
      messageBox.textContent = "Thanks — we've received your message and will be in touch soon.";
      messageBox.style.display = "block";
      form.reset();
    } catch (err) {
      messageBox.className = "form-message error";
      messageBox.textContent = err.message;
      messageBox.style.display = "block";
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
