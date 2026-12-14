const $ = (id) => document.getElementById(id);
let settings;
let statusTimer;

function showStatus(text) {
  $("status").textContent = text;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => ($("status").textContent = ""), 2000);
}

async function save() {
  await browser.storage.local.set(settings);
  document.body.classList.toggle("disabled", !settings.enabled);
  showStatus(settings.email ? "Saved" : "Saved. Add your account number to start redirecting.");
}

function renderServices() {
  const list = $("services");
  list.textContent = "";
  for (const svc of PGD_SERVICES) {
    const li = document.createElement("li");

    const text = document.createElement("div");
    const name = document.createElement("div");
    name.className = "svc-name";
    name.textContent = svc.name;
    const desc = document.createElement("div");
    desc.className = "svc-desc";
    desc.textContent = svc.description;
    text.append(name, desc);

    const label = document.createElement("label");
    label.className = "switch";
    label.title = `Use personal account for ${svc.name}`;
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = !!settings.services[svc.id];
    input.setAttribute("aria-label", svc.name);
    input.addEventListener("change", () => {
      settings.services[svc.id] = input.checked;
      save();
    });
    const slider = document.createElement("span");
    slider.className = "slider";
    label.append(input, slider);

    li.append(text, label);
    list.append(li);
  }
}

async function init() {
  settings = pgdMergeSettings(await browser.storage.local.get(["enabled", "email", "services"]));

  $("enabled").checked = settings.enabled;
  $("enabled").addEventListener("change", (e) => {
    settings.enabled = e.target.checked;
    save();
  });

  const email = $("email");
  email.value = settings.email;
  email.addEventListener("change", () => {
    const value = email.value.trim();
    const valid = value === "" || /^\d{1,2}$/.test(value) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    email.classList.toggle("invalid", !valid);
    if (!valid) {
      showStatus("Enter a number like 1, or an email address.");
      return;
    }
    settings.email = value;
    save();
  });

  document.body.classList.toggle("disabled", !settings.enabled);
  renderServices();
}

init();
