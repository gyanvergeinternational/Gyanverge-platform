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
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
});

let savedLanguage = "en";
try {
  savedLanguage = localStorage.getItem("gyanverge-language") || "en";
} catch (error) {}

// Replace the old email-preview form with the published Google Form link.
const enquiryForm = document.getElementById("enquiryForm");
if (enquiryForm) {
  enquiryForm.innerHTML = `
    <div class="section-label" style="margin-bottom:12px" data-en="STUDENT ENQUIRY" data-hi="विद्यार्थी पूछताछ">STUDENT ENQUIRY</div>
    <p style="font-size:14px;color:#53657a;margin:0 0 22px" data-en="Click below to open our secure enquiry form. A parent or guardian should submit the details." data-hi="हमारा पूछताछ फॉर्म खोलने के लिए नीचे क्लिक करें। जानकारी अभिभावक द्वारा भरी जानी चाहिए।">Click below to open our secure enquiry form. A parent or guardian should submit the details.</p>
    <a class="btn btn-primary submit-btn" href="https://docs.google.com/forms/d/e/1FAIpQLScpXTuVQit5LZh-FfWbNPHm5ANdQylCiARcbaVIjhSMP_MNyQ/viewform" target="_blank" rel="noopener noreferrer" data-en="Open Student Enquiry Form →" data-hi="विद्यार्थी पूछताछ फॉर्म खोलें →">Open Student Enquiry Form →</a>
    <p class="form-note" data-en="Please share only necessary details. Do not enter a student's home address or other sensitive information." data-hi="केवल जरूरी जानकारी दें। विद्यार्थी का घर का पता या अन्य संवेदनशील जानकारी न भरें।">Please share only necessary details. Do not enter a student's home address or other sensitive information.</p>
  `;
}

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
if (year) year.textContent = new Date().getFullYear();

setLanguage(savedLanguage);
