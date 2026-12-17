(function () {
  "use strict";

  const form = document.getElementById("contact-form");
  const status = document.getElementById("contact-status");
  if (!form || !status) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const phone = String(data.get("phone")).trim();
    const email = String(data.get("email")).trim();
    const message = String(data.get("message")).trim();
    const subject = encodeURIComponent(`Website message from ${name}`);
    const body = encodeURIComponent(
      `${message}\n\nName: ${name}\nNumber: ${phone}\nEmail: ${email}`
    );

    status.textContent = "Opening your email app with your message ready to send.";
    window.location.href = `mailto:KogowaLebanon@gmail.com?subject=${subject}&body=${body}`;
  });
})();
