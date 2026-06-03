const steps = [
  { title: "Bienvenida", meta: "Requisitos" },
  { title: "Solicitud", meta: "Datos e INE" },
  { title: "Credencial", meta: "Tipo y QR" },
  { title: "Biometría", meta: "Prueba de vida" },
  { title: "RENAPO", meta: "Comparación" },
  { title: "Listas", meta: "Validación" },
  { title: "Domicilio", meta: "Comprobante" },
  { title: "Cierre", meta: "Formato" }
];

let currentStep = 0;
const completedSteps = new Set();

const stepNav = document.querySelector("#stepNav");
const stepViews = Array.from(document.querySelectorAll(".step-view"));
const prevButton = document.querySelector("#prevButton");
const nextButton = document.querySelector("#nextButton");
const stageNumber = document.querySelector("#stageNumber");
const headerStep = document.querySelector("#headerStep");
const progressFill = document.querySelector("#progressFill");
const progressPercent = document.querySelector("#progressPercent");
const validationMessage = document.querySelector("#validationMessage");

function padStep(index) {
  return String(index + 1).padStart(2, "0");
}

function buildStepNav() {
  stepNav.innerHTML = steps
    .map((step, index) => `
      <button class="step-link" type="button" data-step-target="${index}" aria-label="Ir a ${step.title}">
        <span>${padStep(index)}</span>
        <strong>${step.title}</strong>
        <small>${step.meta}</small>
      </button>
    `)
    .join("");

  stepNav.addEventListener("click", (event) => {
    const link = event.target.closest("[data-step-target]");
    if (!link) return;
    const targetStep = Number(link.dataset.stepTarget);
    goToStep(targetStep);
  });
}

function updateProgress() {
  const percentage = Math.round(((currentStep + 1) / steps.length) * 100);
  progressFill.style.width = `${percentage}%`;
  progressPercent.textContent = `${percentage}%`;
  headerStep.textContent = `Paso ${padStep(currentStep)} / ${String(steps.length).padStart(2, "0")}`;
  stageNumber.textContent = padStep(currentStep);
}

function updateNav() {
  document.querySelectorAll(".step-link").forEach((link, index) => {
    link.classList.toggle("active", index === currentStep);
    link.classList.toggle("completed", completedSteps.has(index));
    link.setAttribute("aria-current", index === currentStep ? "step" : "false");
  });
}

function updateViews() {
  stepViews.forEach((view, index) => {
    view.classList.toggle("active", index === currentStep);
  });
}

function updateControls() {
  prevButton.disabled = currentStep === 0;
  prevButton.style.visibility = currentStep === 0 ? "hidden" : "visible";
  nextButton.textContent = currentStep === steps.length - 1 ? "Finalizar" : "Avanzar";
}

function clearValidationMessage() {
  validationMessage.textContent = "";
  validationMessage.classList.remove("is-error");
  validationMessage.classList.remove("is-success");
}

function render() {
  updateViews();
  updateProgress();
  updateNav();
  updateControls();
  clearValidationMessage();
}

function validateCurrentStep() {
  const form = document.querySelector(`[data-validate-step="${currentStep}"]`);
  if (!form) return true;

  const requiredFields = Array.from(form.querySelectorAll("[required]"));
  const emptyFields = requiredFields.filter((field) => !field.value.trim());

  requiredFields.forEach((field) => {
    field.classList.toggle("is-invalid", emptyFields.includes(field));
  });

  if (emptyFields.length === 0) return true;

  validationMessage.textContent = "Completa los campos principales o usa Escanear ID para llenar la solicitud.";
  validationMessage.classList.add("is-error");
  emptyFields[0].focus();
  return false;
}

function goToStep(nextStep) {
  if (nextStep < 0 || nextStep >= steps.length) return;
  currentStep = nextStep;
  render();
}

function advanceStep() {
  if (!validateCurrentStep()) return;
  completedSteps.add(currentStep);

  if (currentStep === steps.length - 1) {
    validationMessage.textContent = "Onboarding finalizado en modo demostración.";
    validationMessage.classList.add("is-success");
    return;
  }

  currentStep += 1;
  render();
}

function retreatStep() {
  goToStep(currentStep - 1);
}

function fillDemoForm() {
  const values = {
    firstName: "Margarita",
    lastName: "Gomez",
    secondLastName: "Velazquez",
    birthDate: "12/03/1988",
    cic: "183657717",
    curp: "GOVM880312MDFLRR01",
    electorKey: "GMVLMR88070501M100",
    rfc: "GOVM880312"
  };

  Object.entries(values).forEach(([id, value]) => {
    const field = document.querySelector(`#${id}`);
    if (field) {
      field.value = value;
      field.classList.remove("is-invalid");
    }
  });
}

function setStatus(name, message) {
  const status = document.querySelector(`[data-status-for="${name}"]`);
  if (!status) return;
  status.textContent = message;
  status.classList.add("is-ready");
}

function handleMockAction(event) {
  const button = event.target.closest("[data-mock-action]");
  if (!button) return;

  const action = button.dataset.mockAction;

  if (action === "scan") {
    fillDemoForm();
    setStatus("scan", "Escaneo simulado completo. Datos cargados.");
  }

  if (action === "liveness") {
    setStatus("liveness", "Prueba de vida simulada completa. Rostro coincidente.");
  }

  if (action === "format") {
    setStatus("format", "Formato prellenado listo para revisión.");
  }
}

function handleMockUpload(event) {
  const input = event.target.closest("[data-mock-upload]");
  if (!input) return;

  const fileName = input.files && input.files[0] ? input.files[0].name : "Documento cargado";
  setStatus("upload", `${fileName}. Validación simulada completa.`);
}

function bindEvents() {
  prevButton.addEventListener("click", retreatStep);
  nextButton.addEventListener("click", advanceStep);
  document.addEventListener("click", handleMockAction);
  document.addEventListener("change", handleMockUpload);
  document.addEventListener("input", (event) => {
    if (event.target.matches(".is-invalid")) {
      event.target.classList.remove("is-invalid");
    }
    clearValidationMessage();
  });
}

buildStepNav();
bindEvents();
render();
