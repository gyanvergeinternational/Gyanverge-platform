
function setLanguage(lang) {
  document.documentElement.lang = lang;
  document.body.classList.toggle("hindi", lang === "hi");

  document.querySelectorAll("[data-en][data-hi]").forEach(element => {
    element.innerHTML = element.dataset[lang];
  });

  document.querySelectorAll(".lang-btn").forEach(button => {
    const active = button.dataset.lang === lang;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  try {
    localStorage.setItem("gyanverge-language", lang);
  } catch (error) {}
}

document.querySelectorAll(".lang-btn").forEach(button => {
  button.addEventListener("click", () => {
    setLanguage(button.dataset.lang);
  });
});

let savedLanguage = "en";

try {
  savedLanguage = localStorage.getItem("gyanverge-language") || "en";
} catch (error) {}

setLanguage(savedLanguage);

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("mainNav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

const form = document.getElementById("enquiryForm");

if (form) {
  form.addEventListener("submit", function(event) {
    event.preventDefault();

    const data = new FormData(form);

    const subject = encodeURIComponent("GYANVERGE Class Enquiry");

    const body = encodeURIComponent(
      "Name: " + data.get("name") +
      "\nEmail: " + data.get("email") +
      "\nCountry: " + data.get("country") +
      "\nClass: " + data.get("level") +
      "\nFormat: " + data.get("format") +
      "\nMessage: " + data.get("message")
    );

    const email = "gyanvergeofficial@gmail.com";

    window.location.href =
      "mailto:" + email + "?subject=" + subject + "&body=" + body;
  });
}
