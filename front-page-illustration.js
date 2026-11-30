(() => {
  "use strict";

  const endpoint = "https://sanctuary-backend-8iqc.onrender.com/api/front-page-illustration";

  async function request(options) {
    const response = await fetch(endpoint, options);
    if (!response.ok) throw new Error("Front-page settings request failed");
    return response.json();
  }

  const hero = document.querySelector(".hero");
  if (hero) {
    request({ cache: "no-store" }).then(settings => {
      if (settings.illustration === "christmas") hero.dataset.illustration = "christmas";
      if (settings.show_lettering === false) hero.dataset.lettering = "off";
    }).catch(() => {
      // The clubhouse illustration is already visible.
    });
  }

  const panel = document.getElementById("front-page-settings");
  const access = window.SanctuaryContentAccess;
  if (!panel || !access) return;

  access.ready.then(async authorised => {
    if (!authorised) return;
    const form = panel.querySelector("form");
    const fields = form.querySelector("fieldset");
    const status = panel.querySelector('[role="status"]');
    panel.hidden = false;
    status.textContent = "Loading front-page settings…";

    try {
      const settings = await request({ cache: "no-store" });
      form.elements.illustration.value = settings.illustration;
      form.elements.show_lettering.checked = settings.show_lettering;
      status.textContent = "";
      fields.disabled = false;
    } catch {
      status.textContent = "Could not load the front-page settings. Reload the page to retry.";
      return;
    }

    form.addEventListener("submit", async event => {
      event.preventDefault();
      const settings = {
        illustration: form.elements.illustration.value,
        show_lettering: form.elements.show_lettering.checked,
      };
      fields.disabled = true;
      status.textContent = "Saving…";
      try {
        await request({
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + access.token(),
          },
          body: JSON.stringify(settings),
        });
        status.textContent = "Front-page settings saved.";
      } catch {
        status.textContent = "Could not save the front-page settings.";
      } finally {
        fields.disabled = false;
      }
    });
  });
})();
