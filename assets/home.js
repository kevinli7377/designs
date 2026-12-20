const contactForm = document.querySelector(".contact-form");

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(contactForm);
  const subject = encodeURIComponent(fields.get("subject"));
  const body = encodeURIComponent(
    `${fields.get("message")}\r\n\r\n${fields.get("name")}\r\n${fields.get("email")}`
  );

  window.location.href = `${contactForm.action}?subject=${subject}&body=${body}`;
});
