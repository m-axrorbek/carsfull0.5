//elementlar
const elContainer = document.getElementById("container");
const elPrev = document.getElementById("Prev");
const elNext = document.getElementById("Next");

const elSuccess = document.getElementById("Success");

const elCarForm = document.getElementById("carAddForm");
const elCarEditForm = document.getElementById("carEditForm");

const elAddModal = document.getElementById("my_modal_1");
const elEditModal = document.getElementById("editModal");

const elLoader = document.getElementById("loader");
const elSkeleton = document.getElementById("templateSkeleton");
const elCardTemplate = document.getElementById("templateCard");
const elSubmitButton = document.getElementById("submitButton");
//audios
const deleteSound = new Audio("delete.sound.mp3");
const EditInfoSound = new Audio("click.mp3");
const EditaddSound = new Audio("click.mp3");
const SubmitSound = new Audio("click.mp3");

let limit = 6;
let skip = 0;
let editingId = null;
 //dark , light mdoes
let elHtml = document.documentElement; 
let elDarkBtn = document.querySelector('.dark__mode');
let elLightBtn = document.querySelector('.light__mode');
let savedMode = localStorage.getItem('mode');

elDarkBtn.addEventListener('click', () => {
  elHtml.setAttribute('data-theme', 'dark');
  elDarkBtn.classList.add('hidden');
  elLightBtn.classList.remove('hidden');
  localStorage.setItem('mode', 'dark');
});

elLightBtn.addEventListener('click', () => {
  elHtml.setAttribute('data-theme', 'light');
  elLightBtn.classList.add('hidden');
  elDarkBtn.classList.remove('hidden');
  localStorage.setItem('mode', 'light');
});

if (savedMode === 'dark') {
  elHtml.setAttribute('data-theme', 'dark');
  elDarkBtn.classList.add('hidden');
  elLightBtn.classList.remove('hidden');
} else {
  elHtml.setAttribute('data-theme', 'light');
  elLightBtn.classList.add('hidden');
  elDarkBtn.classList.remove('hidden');
}


function showSuccess() {
  elSuccess.style.display = "flex";
  setTimeout(() => (elSuccess.style.display = "none"), 1500);
}

function showError(input, message) {
  input.classList.add("input-error");
  let err = input.nextElementSibling;
  if (!err || !err.classList.contains("text-error")) {
    err = document.createElement("p");
    err.className = "text-error text-sm mt-1";
    input.after(err);
  }
  err.textContent = message;
}

function clearError(input) {
  input.classList.remove("input-error");
  const err = input.nextElementSibling;
  if (err && err.classList.contains("text-error")) err.remove();
}

function loader(show) {
  elLoader.innerHTML = "";
  if (show) {
    Array.from({ length: 6 }).forEach(() => {
      elLoader.append(elSkeleton.content.cloneNode(true));
    });
  }
}

// VALIDATION
function validateForm(form) {
  let valid = true;
  const inputs = form.querySelectorAll("input[name]");

  inputs.forEach(input => {
    if (!input.value.trim()) {
      showError(input, "Iltimos bo'sh joyni to'diring");
      valid = false;
    } else {
      clearError(input);
    }
  });

  return valid;
}

// API
function request() {
  loader(true);
  elContainer.innerHTML = "";

  fetch(
    `https://json-api.uz/api/project/fn44-amaliyot/cars?limit=${limit}&skip=${skip}`
  )
    .then(res => res.json())
    .then(res => renderUI(res.data))
    .finally(() => loader(false));
}

function getById(id) {
  fetch(`https://json-api.uz/api/project/fn44-amaliyot/cars/${id}`)
    .then(res => res.json(

    ))
    .then(res => {
      EditInfoSound.currentTime = 0;
      EditInfoSound.play();
      editingId = id;
      EditInfoSound.play();

      Object.keys(res).forEach(key => {
        if (elCarEditForm[key]) {
          elCarEditForm[key].value = res[key];
        }
      });

      elEditModal.showModal();
    });
}

function addCar(data) {
  fetch("https://json-api.uz/api/project/fn44-amaliyot/cars", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(res => res.json())
    .then(res => {
      renderUI([res], false);
      elCarForm.reset();
    });
}

function updateCar(id, data) {
  fetch(`https://json-api.uz/api/project/fn44-amaliyot/cars/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(() => {
      request();
      elEditModal.close();
    });
}

function deleteCar(id, btn) {
  fetch(`https://json-api.uz/api/project/fn44-amaliyot/cars/${id}`, {
    method: "DELETE",
  })
    .then(res => {
      if (!res.ok) throw new Error();
      btn.closest(".card").remove();
      deleteSound.currentTime = 0;
      deleteSound.play();
      showSuccess();
    })
    .catch(() => {
      btn.disabled = false;
      btn.textContent = "Delete";
    });
}

function renderUI(data, clean = true) {
  if (clean) elContainer.innerHTML = "";

  elPrev.style.display = skip === 0 ? "none" : "inline-block";

  data.forEach(car => {
    const card = elCardTemplate.content.cloneNode(true);

    card.querySelector(".card-title").textContent = car.name;
    card.querySelector(".card-year").textContent = `Yil: ${car.year}`;
    card.querySelector(".card-engine").textContent = `Motor: ${car.engine || "-"}`;
    card.querySelector(".card-fuel").textContent = `Yoqilg‘i: ${car.fuelType}`;

    card.querySelector(".js-delete-button").id = car.id;
    card.querySelector(".js-edit-button").id = car.id;

    elContainer.append(card);
  });
}


// EVENTS
elContainer.addEventListener("click", e => {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.classList.contains("js-delete-button")) {
    btn.disabled = true;
    deleteCar(btn.id, btn);
  }

  if (btn.classList.contains("js-edit-button")) {

    getById(btn.id);
  }
});

elPrev.addEventListener("click", () => {
  skip = Math.max(0, skip - limit);
  request();
});

elNext.addEventListener("click", () => {
  skip += limit;
  request();
});

// ADD SUBMIT
elCarForm.addEventListener("submit", e => {
  EditaddSound.currentTime = 0;
  EditaddSound.play();
  e.preventDefault();
  if (!validateForm(elCarForm)) return;
  const data = Object.fromEntries(new FormData(elCarForm));
  addCar(data);
  elAddModal.close();
});

// EDIT SUBMIT
elCarEditForm.addEventListener("submit", e => {
  SubmitSound.currentTime = 0;
  SubmitSound.play();
  e.preventDefault();
  if (!validateForm(elCarEditForm)) return;
  const data = Object.fromEntries(new FormData(elCarEditForm));
  updateCar(editingId, data);
  elEditModal.close();
});

request();

particlesJS("particles-js", {
  particles: {
    number: { value: 190 },
    color: { value: "#ffffff" },
    shape: { type: "circle" },
    opacity: { value: 0.8 },
    size: { value: 3, random: true },
    move: {
      enable: true,
      speed: 2,
      direction: "bottom",
      out_mode: "out"
    }
  },
  interactivity: {
    events: {
      onhover: { enable: false },
      onclick: { enable: false }
    }
  },
  retina_detect: true
});