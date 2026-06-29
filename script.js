/* ==========================================================
   script.js  –  Student Registration Portal
   Author : Student Project
   Purpose: Form validation, data collection, localStorage,
            and dynamic profile card rendering.

   KEY CONCEPTS USED (good for viva answers):
   ─────────────────────────────────────────
   1. Arrow functions   – submit handler and helpers
   2. DOM manipulation  – getElementById / querySelector
   3. localStorage      – setItem / getItem
   4. Event listeners   – addEventListener
   5. Form validation   – custom JS (no HTML5 required attr)
   6. FileReader API    – to read uploaded photo as base64
   7. Template literals – for readable string building
   ========================================================== */


/* ── STEP 1: Wait for the HTML to fully load ──────────────*/
document.addEventListener('DOMContentLoaded', () => {

  /* Grab the form and reset button by their IDs */
  const form     = document.getElementById('regForm');
  const resetBtn = document.getElementById('resetBtn');

  /* ── STEP 2: SUBMIT HANDLER (arrow function) ────────────
     Using an arrow function as required by the assignment.
     Arrow functions: const name = (params) => { body }
     ─────────────────────────────────────────────────────── */
  form.addEventListener('submit', (event) => {

    /* Prevent the default browser behaviour (page refresh) */
    event.preventDefault();

    /* Run all validations; stop if any field is invalid */
    if (!validateForm()) return;

    /* Collect all form values into a JS object */
    const studentData = collectFormData();

    /* Save the object to localStorage as a JSON string */
    saveToLocalStorage(studentData);

    /* Read the uploaded photo (if any) then show the card.
       FileReader is async, so we pass a callback. */
    handlePhoto(studentData);
  });


  /* ── STEP 3: RESET BUTTON HANDLER ──────────────────────
     Clear validation styles and hide the profile card.
     ─────────────────────────────────────────────────────── */
  resetBtn.addEventListener('click', () => {
    /* Small delay so the native reset finishes first */
    setTimeout(() => {
      clearErrors();
      document.getElementById('fileNameDisplay').textContent = 'No file chosen';
      document.getElementById('profileCard').classList.add('hidden');
    }, 0);
  });


  /* ── STEP 4: FILE INPUT – show chosen filename ──────────*/
  document.getElementById('photo').addEventListener('change', function () {
    /* 'this' refers to the file input element */
    const display = document.getElementById('fileNameDisplay');
    display.textContent = this.files.length > 0
      ? this.files[0].name
      : 'No file chosen';
  });

}); // end DOMContentLoaded


/* ==========================================================
   VALIDATION FUNCTION
   Checks every required field and shows error messages.
   Returns true if ALL fields pass, false if any fail.
   ========================================================== */
const validateForm = () => {

  clearErrors();  /* Remove any previous error highlights */

  let isValid = true;   /* Flag – will be set to false on any error */

  /* Helper: mark a field invalid and show a message */
  const showError = (fieldId, errorId, message) => {
    const field = document.getElementById(fieldId);
    const errEl = document.getElementById(errorId);
    if (field) field.classList.add('invalid');
    if (errEl) errEl.textContent = message;
    isValid = false;
  };

  /* ── 1. Full Name ── */
  const name = document.getElementById('fullName').value.trim();
  if (!name) {
    showError('fullName', 'err-fullName', 'Full name is required.');
  } else if (name.length < 3) {
    showError('fullName', 'err-fullName', 'Name must be at least 3 characters.');
  }

  /* ── 2. Email ── */
  const email = document.getElementById('email').value.trim();
  /* Simple regex: something@something.something */
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    showError('email', 'err-email', 'Email address is required.');
  } else if (!emailPattern.test(email)) {
    showError('email', 'err-email', 'Enter a valid email address.');
  }

  /* ── 3. Password ── */
  const password = document.getElementById('password').value;
  if (!password) {
    showError('password', 'err-password', 'Password is required.');
  } else if (password.length < 6) {
    showError('password', 'err-password', 'Password must be at least 6 characters.');
  }

  /* ── 4. Age ── */
  const age = document.getElementById('age').value;
  if (!age) {
    showError('age', 'err-age', 'Age is required.');
  } else if (age < 10 || age > 60) {
    showError('age', 'err-age', 'Age must be between 10 and 60.');
  }

  /* ── 5. Date of Birth ── */
  const dob = document.getElementById('dob').value;
  if (!dob) {
    showError('dob', 'err-dob', 'Date of birth is required.');
  }

  /* ── 6. Course ── */
  const course = document.getElementById('course').value;
  if (!course) {
    showError('course', 'err-course', 'Please select a course.');
  }

  /* ── 7. Gender (radio) ── */
  /* querySelectorAll returns a NodeList; spread into array to use .find() */
  const genderSelected = [...document.querySelectorAll('input[name="gender"]')]
    .find(radio => radio.checked);
  if (!genderSelected) {
    document.getElementById('err-gender').textContent = 'Please select a gender.';
    isValid = false;
  }

  /* ── 8. Skills / Hobbies (checkboxes) ── */
  const skillsChecked = [...document.querySelectorAll('input[name="skills"]')]
    .filter(cb => cb.checked);
  if (skillsChecked.length === 0) {
    document.getElementById('err-skills').textContent = 'Select at least one skill or hobby.';
    isValid = false;
  }

  /* ── 9. Address ── */
  const address = document.getElementById('address').value.trim();
  if (!address) {
    showError('address', 'err-address', 'Address is required.');
  } else if (address.length < 10) {
    showError('address', 'err-address', 'Please enter a more complete address.');
  }

  return isValid;   /* true = all good, false = has errors */
};


/* ==========================================================
   CLEAR ERRORS
   Removes 'invalid' class and empties all error messages.
   ========================================================== */
const clearErrors = () => {
  /* Remove red border from all inputs, selects, textareas */
  document.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
  /* Clear every error message element */
  document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
};


/* ==========================================================
   COLLECT FORM DATA
   Reads every field and returns a plain JavaScript object.
   ========================================================== */
const collectFormData = () => {

  /* Collect all checked checkboxes into an array of their values */
  const skills = [...document.querySelectorAll('input[name="skills"]:checked')]
    .map(cb => cb.value);

  /* Get the selected radio button value */
  const gender = document.querySelector('input[name="gender"]:checked').value;

  /* Build and return the student object */
  const student = {
    fullName  : document.getElementById('fullName').value.trim(),
    email     : document.getElementById('email').value.trim(),
    age       : document.getElementById('age').value,
    dob       : document.getElementById('dob').value,
    gender    : gender,
    course    : document.getElementById('course').value,
    skills    : skills,            /* array */
    address   : document.getElementById('address').value.trim(),
    registeredAt: new Date().toLocaleString()   /* timestamp */
  };

  return student;
};


/* ==========================================================
   SAVE TO LOCALSTORAGE
   Converts the JS object to a JSON string and stores it.
   Key: 'studentRegistration'
   ========================================================== */
const saveToLocalStorage = (data) => {
  /* JSON.stringify converts object → string for storage */
  localStorage.setItem('studentRegistration', JSON.stringify(data));
  console.log('✅ Saved to localStorage:', data);
};


/* ==========================================================
   HANDLE PHOTO
   Uses the FileReader API to read the selected image as a
   base64 URL. If no photo is selected, falls back to initials.
   This is asynchronous – we pass a callback to show the card
   once the file is (or isn't) read.
   ========================================================== */
const handlePhoto = (studentData) => {

  const photoInput = document.getElementById('photo');

  if (photoInput.files && photoInput.files[0]) {
    /* A file was chosen – read it */
    const reader = new FileReader();

    /* When reading is done, this callback fires */
    reader.onload = (e) => {
      /* e.target.result is the base64 image string */
      showProfileCard(studentData, e.target.result);
    };

    reader.readAsDataURL(photoInput.files[0]);

  } else {
    /* No file chosen – pass null, card will use initials */
    showProfileCard(studentData, null);
  }
};


/* ==========================================================
   SHOW PROFILE CARD
   Populates all the profile card elements with collected data
   and makes the card visible.
   ========================================================== */
const showProfileCard = (data, photoSrc) => {

  /* ── Avatar: photo or initials ── */
  const photoEl    = document.getElementById('profilePhoto');
  const initialsEl = document.getElementById('avatarInitials');

  if (photoSrc) {
    /* Show the actual image */
    photoEl.src = photoSrc;
    photoEl.classList.remove('hidden');
    initialsEl.classList.add('hidden');
  } else {
    /* Generate initials from the name, e.g. "Aryan Sharma" → "AS" */
    const initials = data.fullName
      .split(' ')
      .map(word => word[0])     /* first letter of each word */
      .slice(0, 2)              /* max 2 letters             */
      .join('')
      .toUpperCase();
    initialsEl.textContent = initials;
    initialsEl.classList.remove('hidden');
    photoEl.classList.add('hidden');
  }

  /* ── Name & Course (in the header) ── */
  document.getElementById('profileName').textContent   = data.fullName;
  document.getElementById('profileCourse').textContent = `📚 ${data.course}`;

  /* ── Detail rows ── */
  document.getElementById('profileEmail').textContent   = data.email;
  document.getElementById('profileAge').textContent     = `${data.age} years`;
  document.getElementById('profileGender').textContent  = data.gender;
  document.getElementById('profileAddress').textContent = data.address;

  /* Format the DOB nicely: "1995-08-15" → "15 August 1995" */
  if (data.dob) {
    const dobDate = new Date(data.dob);
    document.getElementById('profileDob').textContent = dobDate.toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  /* Skills: join array with commas → "Web Dev, AI/ML, Gaming" */
  document.getElementById('profileSkills').textContent = data.skills.join(', ');

  /* ── Show the card (remove the 'hidden' class) ── */
  const card = document.getElementById('profileCard');
  card.classList.remove('hidden');

  /* Smooth scroll to the card so user can see it */
  card.scrollIntoView({ behavior: 'smooth', block: 'start' });
};


/* ==========================================================
   TOGGLE PASSWORD VISIBILITY
   Called from the 👁 button's onclick in the HTML.
   ========================================================== */
const togglePassword = () => {
  const pwInput = document.getElementById('password');
  /* If currently password type → switch to text (visible) */
  pwInput.type = pwInput.type === 'password' ? 'text' : 'password';
};


/* ==========================================================
   AUTO-LOAD from localStorage on page refresh
   If a previous registration exists, restore it silently.
   (Useful to demonstrate localStorage persistence in viva.)
   ========================================================== */
window.addEventListener('load', () => {
  const saved = localStorage.getItem('studentRegistration');
  if (saved) {
    const data = JSON.parse(saved);
    console.log('📦 Previous registration found in localStorage:', data);
    /* Optionally show the card with saved data immediately */
    /* showProfileCard(data, null); */
    /* Commented out so the form stays clean on reload.
       Uncomment the line above to auto-display old data. */
  }
});
