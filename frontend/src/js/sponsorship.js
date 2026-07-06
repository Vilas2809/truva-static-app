(function () {
  const { api } = window.TruveSol;

  const banner = document.getElementById("payment-banner");
  const params = new URLSearchParams(window.location.search);
  const payment = params.get("payment");

  if (banner && payment) {
    if (payment === "success") {
      banner.className = "banner success";
      banner.textContent = "Thank you — your sponsorship payment was successful!";
    } else if (payment === "cancelled") {
      banner.className = "banner cancelled";
      banner.textContent = "Checkout was cancelled. No payment was made.";
    }
    if (payment === "success" || payment === "cancelled") {
      banner.style.display = "block";
      window.history.replaceState({}, "", window.location.pathname);
      setTimeout(() => {
        banner.style.display = "none";
      }, 8000);
    }
  }

  const checkoutBtn = document.getElementById("session-sponsor-btn");
  if (!checkoutBtn) return;

  const errorBox = document.getElementById("checkout-error");

  checkoutBtn.addEventListener("click", async () => {
    checkoutBtn.disabled = true;
    errorBox.style.display = "none";

    const origin = window.location.origin;
    try {
      const result = await api.createCheckoutSession({
        packageId: "session_sponsor",
        successUrl: `${origin}/sponsorship.html?payment=success`,
        cancelUrl: `${origin}/sponsorship.html?payment=cancelled`,
      });
      window.location.href = result.url;
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.style.display = "block";
      checkoutBtn.disabled = false;
    }
  });
})();
