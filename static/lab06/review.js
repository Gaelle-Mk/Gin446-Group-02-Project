/* =========================================================================
   GIN446 – Web Programming · Chapter 7 - JavaScript Part 2
   Lab 06: Review Before You Submit

   Student name : Carlo Efrem,
                  Gaelle Makdissi
   Student ID   : 202400150,
                  202301219

   Only HTML, CSS and JavaScript. Do not modify profile.html, style.css or
   confirmation.html: all your work is in this file.
   Test often: save, reload profile.html (F5), keep the console open (F12).
   ========================================================================= */

// The elements you need (already selected for you)
const form = document.getElementById("profile-form");
const panel = document.getElementById("review");
const list = document.getElementById("review-list");
const editBtn = document.getElementById("edit-btn");
const confirmBtn = document.getElementById("confirm-btn");


/* TASK 1 + TASK 2 – Intercept and validate the submission
   - Listen to the "submit" event of the form.
   - Cancel its default action, so the page stays here.
   - If the form is not valid: show the browser's warnings and stop.
   - If it is valid: showReview(collectData());                            */
form.addEventListener("submit", function (event) {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  showReview(collectData());
});


/* TASK 3 – Collect every value
   Return an ARRAY of objects { label, value }, one per field, for example:
     [ { label: "Full name", value: "Lea Haddad" },
       { label: "Skills",    value: "programming, ai" }, ... ]
   Fields: fullname, email, studentId, age, major, graduation (radio),
           skills (checkboxes), software (multiple select), bio, consent.   */
function collectData() {
  const rows = [];

  rows.push({
    label: "Full name",
    value: document.getElementById("fullname").value
  });

  rows.push({
    label: "Email",
    value: document.getElementById("email").value
  });

  rows.push({
    label: "Student ID",
    value: document.getElementById("studentId").value
  });

  rows.push({
    label: "Age",
    value: document.getElementById("age").value
  });

  const majorSelect = document.getElementById("major");
  const selectedMajorText = majorSelect.options[majorSelect.selectedIndex].text;
  rows.push({
    label: "Major",
    value: selectedMajorText
  });

  const checkedGrad = document.querySelector('input[name="graduation"]:checked');
  rows.push({
    label: "Expected graduation",
    value: checkedGrad ? checkedGrad.parentElement.textContent.trim() : "(none)"
  });

  const checkedSkills = Array.from(document.querySelectorAll('input[name="skills"]:checked'))
    .map(cb => cb.parentElement.textContent.trim());
  rows.push({
    label: "Areas of experience",
    value: checkedSkills.length > 0 ? checkedSkills.join(", ") : "(none)"
  });

  const softwareSelect = document.getElementById("software");
  const selectedSoftware = Array.from(softwareSelect.selectedOptions).map(opt => opt.text);
  rows.push({
    label: "Software",
    value: selectedSoftware.length > 0 ? selectedSoftware.join(", ") : "(none)"
  });

  const bioValue = document.getElementById("bio").value.trim();
  rows.push({
    label: "Short bio",
    value: bioValue !== "" ? bioValue : "(none)"
  });

  const consentChecked = document.getElementById("consent").checked;
  rows.push({
    label: "Consent",
    value: consentChecked ? "Confirmed" : "Not confirmed"
  });

  return rows;
}

/* TASK 4 – Fill and open the review panel
   For each row: create a <dt> (label) and a <dd> (value) with createElement,
   fill them with textContent, append them to the list.
   Clear the list first. Then hide the form and open the panel (classList). */
function showReview(rows) {
   list.innerHTML = "";

  rows.forEach(row => {
    const dt = document.createElement("dt");
    dt.textContent = row.label;

    const dd = document.createElement("dd");
    dd.textContent = row.value;

    list.appendChild(dt);
    list.appendChild(dd);
  });
  
  form.classList.add("hidden");
  panel.classList.add("open");
}


/* TASK 5 – Edit: close the panel and show the form again (no reload).      */
editBtn.addEventListener("click", function () {
panel.classList.remove("open");
  form.classList.remove("hidden");
});


/* TASK 6 – Confirm & Submit: send the form to confirmation.html,
   WITHOUT firing the "submit" event again (no loop).                       */
confirmBtn.addEventListener("click", function () {
  form.submit();
});