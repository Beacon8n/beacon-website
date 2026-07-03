const RECEIPTS = [
  { employee: "Jordan T. Ellis",   date: "06/03/2026", merchant: "The Home Depot",         amount: "$184.27", property: "4200 Ridgeline Drive — Unit 101", memo: "New garbage disposal, unit 101 leak fix",  img: "assets/invoice-01.png", invoiceNo: "INV-2026-0611" },
  { employee: "Marcus Alvarez",    date: "06/05/2026", merchant: "Ace Hardware",           amount: "$62.15",  property: "4200 Ridgeline Drive — Unit 214", memo: "Lockset + weatherstrip, unit 214",         img: "assets/invoice-02.png", invoiceNo: "INV-2026-0612" },
  { employee: "Devon Price",       date: "06/09/2026", merchant: "Sherwin-Williams",       amount: "$211.40", property: "4200 Ridgeline Drive — Unit 308", memo: "Paint + supplies, turnover unit 308",      img: "assets/invoice-03.png", invoiceNo: "INV-2026-0613" },
  { employee: "Casey Nakamura",    date: "06/12/2026", merchant: "Lowe's",                 amount: "$97.83",  property: "4200 Ridgeline Drive — Unit 12",  memo: "HVAC filter + thermostat batteries, unit 12", img: "assets/invoice-04.png", invoiceNo: "INV-2026-0614" },
  { employee: "Riley Okafor",      date: "06/15/2026", merchant: "Ferguson Plumbing Supply", amount: "$342.60", property: "4200 Ridgeline Drive — Unit 5B",  memo: "Water heater element + valve, unit 5B",   img: "assets/invoice-05.png", invoiceNo: "INV-2026-0615" },
];

const FIELD_FEED = [
  { label: "Vendor matched to GL account" },
  { label: "Property & owner identified" },
  { label: "Line-item description cleaned up by AI" },
  { label: "Invoice total calculated" },
];

const CAPTIONS = {
  data: "This is what property managers already have — a stack of employee credit-card receipts, submitted but not yet billed.",
  mapping: "Beacon reads each receipt, matches it to the right property owner, and drafts a clean invoice line — automatically.",
  ready: "Every invoice lands ready to send. No manual entry, no chasing receipts, no spreadsheet.",
};

const colLeft   = document.getElementById("colLeft");
const playBtn   = document.getElementById("playBtn");
const captionText = document.getElementById("captionText");

const arrowLeft  = document.getElementById("arrowLeft");
const arrowRight = document.getElementById("arrowRight");
const dropZone   = document.getElementById("dropZone");
const dropIdle   = document.getElementById("dropIdle");
const dropLoading = document.getElementById("dropLoading");
const fieldFeed  = document.getElementById("fieldFeed");

const outputPlaceholder = document.getElementById("outputPlaceholder");
const thumbFan = document.getElementById("thumbFan");
const customizeCta = document.getElementById("customizeCta");

const lightbox        = document.getElementById("lightbox");
const lightboxImg     = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose   = document.getElementById("lightboxClose");
const lightboxPrev    = document.getElementById("lightboxPrev");
const lightboxNext    = document.getElementById("lightboxNext");

const formModal      = document.getElementById("formModal");
const formModalClose = document.getElementById("formModalClose");
const formModalCount = document.getElementById("formModalCount");
const formPrev       = document.getElementById("formPrev");
const formNext       = document.getElementById("formNext");
const fEmployee = document.getElementById("fEmployee");
const fDate     = document.getElementById("fDate");
const fAmount   = document.getElementById("fAmount");
const fMerchant = document.getElementById("fMerchant");
const fProperty = document.getElementById("fProperty");
const fMemo     = document.getElementById("fMemo");

const LEFT_PLACEHOLDER_HTML = colLeft.innerHTML;
let lightboxIndex = 0;
let formIndex = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function setCaption(text) {
  captionText.classList.remove("visible");
  setTimeout(() => {
    captionText.textContent = text;
    if (text) captionText.classList.add("visible");
  }, text ? 150 : 0);
}

function renderFormCard() {
  const r = RECEIPTS[0];
  colLeft.innerHTML = `
    <div class="data-card" id="intakeCard">
      <div class="data-card-head">
        <span class="drag-dots">⠿</span>
        <span>BillBack Receipt Intake</span>
        <span class="record-count">5 submitted</span>
      </div>
      <div class="form-preview">
        <div class="form-preview-row"><span class="form-preview-label">Employee</span><span class="form-preview-value">${r.employee}</span></div>
        <div class="form-preview-row"><span class="form-preview-label">Merchant</span><span class="form-preview-value">${r.merchant}</span></div>
        <div class="form-preview-row"><span class="form-preview-label">Amount</span><span class="form-preview-value">${r.amount}</span></div>
        <div class="form-preview-row"><span class="form-preview-label">Property</span><span class="form-preview-value">${r.property}</span></div>
      </div>
      <div class="edit-affordance">✎ Click to view &amp; edit →</div>
    </div>
  `;
  document.getElementById("intakeCard").addEventListener("click", () => openFormModal(0));
}

function runFieldFeed() {
  fieldFeed.innerHTML = "";
  FIELD_FEED.forEach((field, i) => {
    const li = document.createElement("li");
    li.style.animationDelay = `${i * 0.22}s`;
    li.innerHTML = `<span class="tick">✓</span> ${field.label}`;
    fieldFeed.appendChild(li);
  });
}

function renderFan() {
  outputPlaceholder.classList.add("hidden");
  thumbFan.classList.remove("hidden");
  thumbFan.innerHTML = RECEIPTS.map((r, i) => `
    <div class="thumb" data-i="${i}" style="animation-delay:${i * 0.12}s">
      <img src="${r.img}" alt="Invoice for ${r.property}">
      <div class="thumb-caption">${r.invoiceNo}</div>
    </div>
  `).join("");
  thumbFan.querySelectorAll(".thumb").forEach((el) => {
    el.addEventListener("click", () => openLightbox(parseInt(el.dataset.i, 10)));
  });
}

function resetStage() {
  colLeft.innerHTML = LEFT_PLACEHOLDER_HTML;
  setCaption("");
  arrowLeft.classList.add("hidden");
  arrowRight.classList.add("hidden");
  dropZone.classList.remove("working");
  dropLoading.classList.add("hidden");
  dropIdle.classList.remove("hidden");
  outputPlaceholder.classList.remove("hidden");
  thumbFan.classList.add("hidden");
  thumbFan.innerHTML = "";
  customizeCta.classList.add("hidden");
}

async function playWorkflow() {
  playBtn.disabled = true;
  resetStage();

  await sleep(150);
  renderFormCard();
  setCaption(CAPTIONS.data);

  await sleep(900);
  arrowLeft.classList.remove("hidden");
  dropZone.classList.add("working");

  await sleep(1300);
  dropIdle.classList.add("hidden");
  dropLoading.classList.remove("hidden");
  setCaption(CAPTIONS.mapping);
  runFieldFeed();

  await sleep(2400);
  dropLoading.classList.add("hidden");
  dropIdle.classList.remove("hidden");

  await sleep(200);
  arrowRight.classList.remove("hidden");
  setCaption(CAPTIONS.ready);

  await sleep(1300);
  dropZone.classList.remove("working");
  renderFan();

  await sleep(RECEIPTS.length * 120 + 600);
  playBtn.disabled = false;
  playBtn.textContent = "Run It Again";
  customizeCta.classList.remove("hidden");
}

playBtn.addEventListener("click", playWorkflow);

// Editable intake-form popup
function openFormModal(i) {
  formIndex = i;
  updateFormModal();
  formModal.classList.remove("hidden");
}
function updateFormModal() {
  const r = RECEIPTS[formIndex];
  fEmployee.value = r.employee;
  fDate.value = r.date;
  fAmount.value = r.amount;
  fMerchant.value = r.merchant;
  fProperty.value = r.property;
  fMemo.value = r.memo;
  formModalCount.textContent = `${formIndex + 1} of ${RECEIPTS.length}`;
}
formModalClose.addEventListener("click", () => formModal.classList.add("hidden"));
formModal.addEventListener("click", (e) => { if (e.target === formModal) formModal.classList.add("hidden"); });
formPrev.addEventListener("click", () => { formIndex = (formIndex - 1 + RECEIPTS.length) % RECEIPTS.length; updateFormModal(); });
formNext.addEventListener("click", () => { formIndex = (formIndex + 1) % RECEIPTS.length; updateFormModal(); });

// Invoice output lightbox
function openLightbox(i) {
  lightboxIndex = i;
  updateLightbox();
  lightbox.classList.remove("hidden");
}
function updateLightbox() {
  const r = RECEIPTS[lightboxIndex];
  lightboxImg.src = r.img;
  lightboxImg.alt = `Invoice for ${r.property}`;
  lightboxCaption.textContent = `${r.invoiceNo} — ${r.property} — ${r.amount}`;
}
lightboxClose.addEventListener("click", () => lightbox.classList.add("hidden"));
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.classList.add("hidden"); });
lightboxPrev.addEventListener("click", () => { lightboxIndex = (lightboxIndex - 1 + RECEIPTS.length) % RECEIPTS.length; updateLightbox(); });
lightboxNext.addEventListener("click", () => { lightboxIndex = (lightboxIndex + 1) % RECEIPTS.length; updateLightbox(); });

document.addEventListener("keydown", (e) => {
  if (!formModal.classList.contains("hidden")) {
    if (e.key === "Escape") formModal.classList.add("hidden");
    return;
  }
  if (lightbox.classList.contains("hidden")) return;
  if (e.key === "Escape") lightbox.classList.add("hidden");
  if (e.key === "ArrowLeft") lightboxPrev.click();
  if (e.key === "ArrowRight") lightboxNext.click();
});
