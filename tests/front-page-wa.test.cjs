const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function read(file) {
  return fs.readFileSync(path.join(__dirname, "..", file), "utf8");
}

function storage(entries = {}) {
  const values = new Map(Object.entries(entries));
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
  };
}

async function openHome({ signedIn = true, authorised = true, preference, defaultIllustration = "clubhouse" } = {}) {
  const token = Buffer.from(JSON.stringify({
    mid: "SM99", rid: "SM99/1", exp: Math.floor(Date.now() / 1000) + 3600,
  })).toString("base64url") + ".fictional";
  const sessionStorage = storage(signedIn ? {
    authToken: token, currentMemberId: "SM99", currentResidentId: "SM99/1",
    sanctuaryAccess: "granted",
  } : {});
  const localStorage = storage({ sanctuaryAccessUntil: "1" });
  if (preference) localStorage.setItem("sanctuaryFrontPageIllustration", preference);
  const choice = {
    hidden: true,
    addEventListener(name, fn) { this[name] = fn; },
  };
  const fieldset = { disabled: true };
  const status = {};
  const form = {
    elements: { illustration: {}, show_lettering: {} },
    querySelector: () => fieldset,
    addEventListener(name, fn) { this[name] = fn; },
  };
  const panel = { hidden: true, querySelector: key => key === "form" ? form : status };
  const hero = { dataset: {} };
  const inputs = new Map();
  const requests = [];
  const window = {};
  const context = vm.createContext({
    atob, sessionStorage, localStorage, window,
    document: {
      getElementById(id) {
        if (id === "visitor-illustration") return choice;
        if (id === "front-page-settings") return panel;
        if (!inputs.has(id)) inputs.set(id, {
          style: {}, setAttribute() {}, addEventListener(name, fn) { this[name] = fn; },
        });
        return inputs.get(id);
      },
      querySelector: () => hero,
      querySelectorAll: () => [],
    },
    fetch: async (url, options) => {
      requests.push({ url, options });
      const data = url.endsWith("/api/content-authority")
        ? { can_manage_content: authorised && options.headers.Authorization === "Bearer " + token }
        : { illustration: defaultIllustration, show_lettering: true };
      return { ok: true, status: 200, json: async () => data };
    },
  });
  const home = read("index.html").match(/<script>([\s\S]*?)<\/script>/)[1];
  vm.runInContext(home, context);
  vm.runInContext(read("content-access.js"), context);
  vm.runInContext(read("front-page-illustration.js"), context);
  await window.SanctuaryContentAccess.ready;
  await new Promise(resolve => setImmediate(resolve));
  return { token, panel, form, status, fieldset, requests, sessionStorage, localStorage, inputs, choice, hero };
}

test("Home retains the current WA session when the access-code visit expires", async () => {
  const home = await openHome();
  assert.equal(home.sessionStorage.getItem("sanctuaryAccess"), null);
  assert.equal(home.sessionStorage.getItem("authToken"), home.token);
  assert.equal(home.sessionStorage.getItem("currentMemberId"), "SM99");
  assert.equal(home.panel.hidden, false);
  assert.equal(home.fieldset.disabled, false);
  home.form.elements.illustration.value = "christmas";
  home.form.elements.show_lettering.checked = false;
  await home.form.submit({ preventDefault() {} });
  const save = home.requests.find(({ options }) => options.method === "PUT");
  assert.equal(save.options.headers.Authorization, "Bearer " + home.token);
  assert.deepEqual(JSON.parse(save.options.body), { illustration: "christmas", show_lettering: false });
  assert.equal(home.status.textContent, "Front-page settings saved.");
  home.inputs.get("logout-link").click({ preventDefault() {} });
  assert.equal(home.sessionStorage.getItem("authToken"), null);
});

test("Home controls stay hidden for signed-out and non-WA visitors", async () => {
  assert.equal((await openHome({ signedIn: false })).panel.hidden, true);
  assert.equal((await openHome({ authorised: false })).panel.hidden, true);
});

test("Signed-out visitors can choose either illustration or restore the site default", async () => {
  const home = await openHome({ signedIn: false, defaultIllustration: "christmas" });
  assert.equal(home.choice.hidden, false);
  assert.equal(home.hero.dataset.illustration, "christmas");
  for (const [value, expected] of [["clubhouse", "clubhouse"], ["christmas", "christmas"], ["", "christmas"]]) {
    home.choice.value = value;
    home.choice.change();
    assert.equal(home.hero.dataset.illustration, expected);
    assert.equal(home.localStorage.getItem("sanctuaryFrontPageIllustration"), value || null);
  }
  assert.equal(home.requests.length, 1);
});

test("A returning visitor's choice overrides the shared setting only in their own browser", async () => {
  const home = await openHome({ signedIn: false, preference: "christmas" });
  assert.equal(home.choice.value, "christmas");
  assert.equal(home.hero.dataset.illustration, "christmas");
  const other = await openHome({ signedIn: false });
  assert.equal(other.hero.dataset.illustration, "clubhouse");
});
