const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
  }
});

const workshops = [
  { title: "Your First Great Presentation", date: new Date(2027, 0, 22, 14, 0, 0), label: "JAN 22, 2027" },
  { title: "InnovateX", date: new Date(2027, 0, 31, 14, 0, 0), label: "JAN 31, 2027" },
  { title: "Design Thinking, Made Simple", date: new Date(2027, 1, 5, 11, 0, 0), label: "FEB 5, 2027" },
];
const countdownFields = {
  days: document.querySelector("#days"),
  hours: document.querySelector("#hours"),
  minutes: document.querySelector("#minutes"),
  seconds: document.querySelector("#seconds"),
};
const countdownTitle = document.querySelector("#countdown-title");
const countdownDate = document.querySelector("#countdown-date");

function updateCountdown() {
  const nextWorkshop = workshops.find((workshop) => workshop.date.getTime() > Date.now());

  if (!nextWorkshop) {
    Object.values(countdownFields).forEach((field) => {
      field.textContent = "00";
    });
    countdownDate.textContent = "DATE TO BE ANNOUNCED";
    countdownTitle.textContent = "New workshop dates coming soon!";
    return;
  }

  const remaining = nextWorkshop.date.getTime() - Date.now();
  countdownDate.textContent = nextWorkshop.label;
  countdownTitle.textContent = nextWorkshop.title;
  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);
  const seconds = Math.floor((remaining % 60_000) / 1_000);

  countdownFields.days.textContent = String(days).padStart(2, "0");
  countdownFields.hours.textContent = String(hours).padStart(2, "0");
  countdownFields.minutes.textContent = String(minutes).padStart(2, "0");
  countdownFields.seconds.textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

const form = document.querySelector("#registration-form");
const formStatus = document.querySelector("#form-status");
const validationRules = {
  name: (value) => value.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters).",
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Enter a valid email address.",
  department: (value) => value ? "" : "Please choose your department.",
  workshop: (value) => value ? "" : "Please choose a workshop.",
};

function validateField(field) {
  const error = validationRules[field.name](field.value);
  const errorElement = document.querySelector(`#${field.name}-error`);

  field.setAttribute("aria-invalid", String(Boolean(error)));
  field.setAttribute("aria-describedby", errorElement.id);
  errorElement.textContent = error;
  return !error;
}

Object.keys(validationRules).forEach((name) => {
  const field = form.elements.namedItem(name);
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") validateField(field);
  });
  field.addEventListener("change", () => validateField(field));
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  formStatus.classList.remove("is-error");

  const fields = Object.keys(validationRules).map((name) => form.elements.namedItem(name));
  const isValid = fields.map(validateField).every(Boolean);

  if (!isValid) {
    formStatus.textContent = "Please check the highlighted fields and try again.";
    formStatus.classList.add("is-error");
    fields.find((field) => field.getAttribute("aria-invalid") === "true").focus();
    return;
  }

  const selectedWorkshop = form.elements.namedItem("workshop").selectedOptions[0].textContent.split(" · ")[0];
  formStatus.textContent = `Thanks, ${form.elements.namedItem("name").value.trim()}! You’re on the list for ${selectedWorkshop}. This demo does not send or save registrations.`;
  form.reset();
  fields.forEach((field) => {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  });
  Object.keys(validationRules).forEach((name) => {
    document.querySelector(`#${name}-error`).textContent = "";
  });
});
