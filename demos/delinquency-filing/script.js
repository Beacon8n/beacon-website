const TENANTS = [
  { name: "Marcus J. Whitfield",      unit: "Unit 101", amount: "$1,450.00", img: "assets/sample-01.png" },
  { name: "Priya Chandrasekaran",     unit: "Unit 214", amount: "$980.00",   img: "assets/sample-02.png" },
  { name: "Daniel O. Reyes",          unit: "Unit 308", amount: "$2,100.00", img: "assets/sample-03.png" },
  { name: "Samantha K. Brooks",       unit: "Unit 12",  amount: "$725.50",   img: "assets/sample-04.png" },
  { name: "Terrence & Angela Moore",  unit: "Unit 5B",  amount: "$1,600.00", img: "assets/sample-05.png" },
];

const FIELD_FEED = [
  { label: "Tenant name & address", pending: false },
  { label: "Landlord / agent name", pending: false },
  { label: "Landlord address & phone", pending: false },
  { label: "Amount owed", pending: false },
  { label: "Notice period (7 days)", pending: false },
  { label: "Service method", pending: false },
  { label: "Date", pending: true },
  { label: "Signature", pending: true },
];

const CAPTIONS = {
  data: "This is what property managers already have sitting in their inbox — a raw monthly export.",
  mapping: "Beacon reads it, matches every tenant to the exact legal fields, and fills the state-required form — automatically.",
  ready: "Every notice comes back court-ready. Only the date and signature are left — by design.",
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

const LEFT_PLACEHOLDER_HTML = colLeft.innerHTML;
let lightboxIndex = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function setCaption(text) {
  captionText.classList.remove("visible");
  setTimeout(() => {
    captionText.textContent = text;
    if (text) captionText.classList.add("visible");
  }, text ? 150 : 0);
}

function renderDataCard() {
  colLeft.innerHTML = `
    <div class="data-card">
      <div class="data-card-head">
        <span class="drag-dots">⠿</span>
        <span>delinquency_export.csv</span>
        <span class="record-count">5 records</span>
      </div>
      <table class="data-table">
        <thead><tr><th>Tenant</th><th>Unit</th><th>Amount Owed</th></tr></thead>
        <tbody>
          ${TENANTS.map(t => `<tr><td>${t.name}</td><td>${t.unit}</td><td>${t.amount}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function runFieldFeed() {
  fieldFeed.innerHTML = "";
  FIELD_FEED.forEach((field, i) => {
    const li = document.createElement("li");
    li.className = field.pending ? "pending" : "";
    li.style.animationDelay = `${i * 0.22}s`;
    li.innerHTML = `<span class="tick">${field.pending ? "…" : "✓"}</span> ${field.label}${field.pending ? " — reserved for filing" : ""}`;
    fieldFeed.appendChild(li);
  });
}

function renderFan() {
  outputPlaceholder.classList.add("hidden");
  thumbFan.classList.remove("hidden");
  thumbFan.innerHTML = TENANTS.map((t, i) => `
    <div class="thumb" data-i="${i}" style="animation-delay:${i * 0.12}s">
      <img src="${t.img}" alt="Filled DC 100a for ${t.name}">
      <div class="thumb-caption">${t.name}</div>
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
  renderDataCard();
  setCaption(CAPTIONS.data);

  await sleep(900);
  arrowLeft.classList.remove("hidden");
  dropZone.classList.add("working");

  await sleep(1300);
  dropIdle.classList.add("hidden");
  dropLoading.classList.remove("hidden");
  setCaption(CAPTIONS.mapping);
  runFieldFeed();

  await sleep(2600);
  dropLoading.classList.add("hidden");
  dropIdle.classList.remove("hidden");

  await sleep(200);
  arrowRight.classList.remove("hidden");
  setCaption(CAPTIONS.ready);

  await sleep(1300);
  dropZone.classList.remove("working");
  renderFan();

  await sleep(TENANTS.length * 120 + 600);
  playBtn.disabled = false;
  playBtn.textContent = "Run It Again";
  customizeCta.classList.remove("hidden");
}

playBtn.addEventListener("click", playWorkflow);

function openLightbox(i) {
  lightboxIndex = i;
  updateLightbox();
  lightbox.classList.remove("hidden");
}
function updateLightbox() {
  const t = TENANTS[lightboxIndex];
  lightboxImg.src = t.img;
  lightboxImg.alt = `Filled DC 100a for ${t.name}`;
  lightboxCaption.textContent = `${t.name} — ${t.unit} — ${t.amount} owed`;
}
lightboxClose.addEventListener("click", () => lightbox.classList.add("hidden"));
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.classList.add("hidden"); });
lightboxPrev.addEventListener("click", () => { lightboxIndex = (lightboxIndex - 1 + TENANTS.length) % TENANTS.length; updateLightbox(); });
lightboxNext.addEventListener("click", () => { lightboxIndex = (lightboxIndex + 1) % TENANTS.length; updateLightbox(); });

document.addEventListener("keydown", (e) => {
  if (lightbox.classList.contains("hidden")) return;
  if (e.key === "Escape") lightbox.classList.add("hidden");
  if (e.key === "ArrowLeft") lightboxPrev.click();
  if (e.key === "ArrowRight") lightboxNext.click();
});
