(() => {
  "use strict";

  const endpoint = "https://sanctuary-backend-8iqc.onrender.com/api/front-page-illustration";

  async function request(options) {
    const response = await fetch(endpoint, options);
    if (!response.ok) throw new Error("Front-page settings request failed");
    return response.json();
  }

  const hero = document.querySelector(".hero");
  if (!hero) return;

  const choice = document.getElementById("visitor-illustration");
  const preferenceKey = "sanctuaryFrontPageIllustration";
  let settings = { illustration: "clubhouse", show_lettering: true };
  let preference = "";
  try {
    const savedChoice = localStorage.getItem(preferenceKey);
    if (savedChoice === "clubhouse" || savedChoice === "christmas") preference = savedChoice;
  } catch {
    // The switch still works for this page when browser storage is unavailable.
  }

  function renderIllustration() {
    hero.dataset.illustration = preference || settings.illustration;
    hero.dataset.lettering = settings.show_lettering === false ? "off" : "on";
  }

  if (choice) {
    const isButton = choice.tagName === "BUTTON";
    if (!isButton) choice.value = preference;
    choice.hidden = false;
    choice.addEventListener(isButton ? "click" : "change", () => {
      preference = isButton
        ? (hero.dataset.illustration === "christmas" ? "clubhouse" : "christmas")
        : choice.value;
      renderIllustration();
      try {
        if (preference) localStorage.setItem(preferenceKey, preference);
        else localStorage.removeItem(preferenceKey);
      } catch {
        // The current page already reflects the choice.
      }
    });
  }
  renderIllustration();

  const sharedSettings = request({ cache: "no-store" }).then(savedSettings => {
    settings = savedSettings;
    renderIllustration();
    return true;
  }).catch(() => false);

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

    if (!await sharedSettings) {
      status.textContent = "Could not load the front-page settings. Reload the page to retry.";
      return;
    }
    form.elements.illustration.value = settings.illustration;
    form.elements.show_lettering.checked = settings.show_lettering;
    status.textContent = "";
    fields.disabled = false;

    form.addEventListener("submit", async event => {
      event.preventDefault();
      const updatedSettings = {
        illustration: form.elements.illustration.value,
        show_lettering: form.elements.show_lettering.checked,
      };
      fields.disabled = true;
      status.textContent = "Saving…";
      try {
        settings = await request({
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + access.token(),
          },
          body: JSON.stringify(updatedSettings),
        });
        renderIllustration();
        status.textContent = "Front-page settings saved.";
      } catch {
        status.textContent = "Could not save the front-page settings.";
      } finally {
        fields.disabled = false;
      }
    });
  });
})();
