(function () {
  "use strict";

  const toast = document.querySelector(".toast");
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  document.querySelectorAll("[data-sweet-item]").forEach((item) => {
    const quantity = item.querySelector("output");
    item.querySelectorAll("[data-quantity]").forEach((button) => {
      button.addEventListener("click", () => {
        const next = Math.max(1, Math.min(20, Number(quantity.value || quantity.textContent) + Number(button.dataset.quantity)));
        quantity.value = String(next);
        quantity.textContent = String(next);
      });
    });

    const buyButton = item.querySelector("[data-buy]");
    buyButton.addEventListener("click", () => {
      showToast(`Added ${quantity.textContent} × ${item.dataset.name} to your sweet order!`);
    });
  });
})();
