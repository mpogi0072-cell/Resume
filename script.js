/* =========================================
   CRIMSON NEON PORTFOLIO ENGINE
========================================= */

const $ = (id) => document.getElementById(id);

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function safeURL(value) {
  try {
    const url = new URL(value, window.location.href);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : "#";
  } catch {
    return "#";
  }
}

/* 1. PERSONAL INFORMATION */

$("heroName").textContent = portfolio.name;
$("footerName").textContent = portfolio.name;
$("heroTitle").textContent = portfolio.title;
$("heroBio").textContent = portfolio.bio;
$("aboutText").textContent = portfolio.about;
$("profileImage").src = safeURL(portfolio.profileImage);
$("profileImage").alt = portfolio.name + " profile photo";
$("year").textContent = new Date().getFullYear();

/* 2. AUTOMATIC STATISTICS */

$("experienceCount").textContent =
  portfolio.stats.experiences || portfolio.experience.length + "+";
$("skillsCount").textContent =
  portfolio.stats.skills ?? portfolio.skills.length;
$("certCount").textContent =
  portfolio.stats.certificates ?? portfolio.proofImages.length;

/* 3. PERSONAL INFORMATION CARDS */

$("personalInfo").innerHTML = portfolio.information.map(item => `
  <article class="info-card reveal">
    <small>${escapeHTML(item.label)}</small>
    <p>${escapeHTML(item.value)}</p>
  </article>
`).join("");

/* 4. EXPERIENCE CARDS */

$("experienceList").innerHTML = portfolio.experience.map(item => `
  <article class="timeline-card reveal">
    <small>${escapeHTML(item.date)}</small>
    <h3>${escapeHTML(item.position)}</h3>
    <h4>${escapeHTML(item.company)}</h4>
    <p>${escapeHTML(item.description)}</p>
  </article>
`).join("");

/* 5. SKILLS CARDS */

$("skillsList").innerHTML = portfolio.skills.map(item => `
  <article class="skill-card reveal">
    <div class="skill-icon">${escapeHTML(item.icon || "✦")}</div>
    <h3>${escapeHTML(item.category)}</h3>
    <p>${escapeHTML(item.items)}</p>
  </article>
`).join("");

/* 6. PROOF & CERTIFICATION GALLERY */


/* 7. PROOF IMAGES GALLERY */

const proofGallery = document.getElementById("certificateList");

if (proofGallery) {
  proofGallery.innerHTML = portfolio.proofImages.map(item => `
    <article class="gallery-card reveal">
      <div class="gallery-image">
        <img
          src="${escapeHTML(safeURL(item.image))}"
          alt="${escapeHTML(item.title)}"
          loading="lazy"
        >
      </div>

      <div class="gallery-info">
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.description)}</p>
      </div>
    </article>
  `).join("");
}


/* 7. DRAGGABLE PROOF CARDS */

document.querySelectorAll(".proof-card").forEach(card => {
  let dragging = false;
  let moved = false;
  let startX = 0, startY = 0;
  let currentX = 0, currentY = 0;
  let initialX = 0, initialY = 0;

  card.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    dragging = true;
    moved = false;
    startX = event.clientX;
    startY = event.clientY;
    initialX = currentX;
    initialY = currentY;

    card.classList.add("dragging");
    card.setPointerCapture(event.pointerId);
  });

  card.addEventListener("pointermove", event => {
    if (!dragging) return;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;

    currentX = initialX + dx;
    currentY = initialY + dy;
    card.style.transform = `translate(${currentX}px, ${currentY}px)`;
  });

  function finishDrag() {
    if (!dragging) return;
    dragging = false;
    card.classList.remove("dragging");

    if (!moved) openProofPreview(card);
  }

  card.addEventListener("pointerup", finishDrag);
  card.addEventListener("pointercancel", () => {
    dragging = false;
    card.classList.remove("dragging");
  });

  card.addEventListener("lostpointercapture", () => {
    dragging = false;
    card.classList.remove("dragging");
  });

  card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProofPreview(card);
    }
  });
});

/* 8. IMAGE PREVIEW / LIGHTBOX */

const lightbox = $("proofLightbox");
const lightboxImage = $("lightboxImage");
const lightboxTitle = $("lightboxTitle");

function openProofPreview(card) {
  const item = proofItems[Number(card.dataset.index)];
  if (!item) return;

  lightboxImage.src = safeURL(item.image);
  lightboxImage.alt = item.title;
  lightboxTitle.textContent = item.title;
  lightbox.classList.add("active");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
}

function closeProofPreview() {
  lightbox.classList.remove("active");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
  document.body.classList.remove("lightbox-open");
}

$("closeProofLightbox").addEventListener("click", closeProofPreview);
lightbox.addEventListener("click", event => {
  if (event.target === lightbox) closeProofPreview();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeProofPreview();
});

/* 9. REPEATING SCROLL ANIMATIONS */

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    entry.target.classList.toggle("visible", entry.isIntersecting);
  });
}, {
  threshold: 0.12,
  rootMargin: "0px 0px -30px 0px"
});

document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));

document.querySelectorAll(
  ".info-card, .timeline-card, .skill-card, .proof-card"
).forEach(element => revealObserver.observe(element));

/* 10. DRAGGABLE 3D PROFILE IMAGE */

const dragContainer = $("dragContainer");

if (dragContainer) {
  let dragging = false;
  let startX = 0, startY = 0;
  let currentX = 0, currentY = 0;

  dragContainer.style.touchAction = "none";
  dragContainer.style.transition = "transform .7s cubic-bezier(.2,.8,.2,1)";

  dragContainer.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragging = true;
    startX = event.clientX - currentX;
    startY = event.clientY - currentY;
    dragContainer.classList.add("dragging");
    dragContainer.style.transition = "none";
    dragContainer.setPointerCapture(event.pointerId);
  });

  dragContainer.addEventListener("pointermove", event => {
    if (!dragging) return;

    currentX = Math.max(-100, Math.min(100, event.clientX - startX));
    currentY = Math.max(-70, Math.min(70, event.clientY - startY));

    dragContainer.style.transform = `
      translate(${currentX}px, ${currentY}px)
      rotateX(${-currentY * 0.12}deg)
      rotateY(${currentX * 0.12}deg)
      scale(1.06)
    `;
  });

  function releaseImage() {
    if (!dragging) return;
    dragging = false;
    currentX = 0;
    currentY = 0;
    dragContainer.classList.remove("dragging");
    dragContainer.style.transition = "transform .8s cubic-bezier(.2,.8,.2,1)";
    dragContainer.style.transform = "";
  }

  dragContainer.addEventListener("pointerup", releaseImage);
  dragContainer.addEventListener("pointercancel", releaseImage);
  dragContainer.addEventListener("lostpointercapture", releaseImage);
}

/* 11. CARD HOVER LIGHTING */

document.querySelectorAll(
  ".info-card, .skill-card, .proof-card, .timeline-card"
).forEach(card => {
  card.addEventListener("mousemove", event => {
    if (card.classList.contains("dragging")) return;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    card.style.backgroundImage = `
      radial-gradient(circle at ${x}px ${y}px,
      rgba(227,38,67,.12), transparent 60%)
    `;
  });

  card.addEventListener("mouseleave", () => {
    card.style.backgroundImage = "";
  });
});

/* 12. NAVIGATION ACTIVE SECTION */

const sections = document.querySelectorAll("main section[id]");

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    document.querySelectorAll(".nav-links a").forEach(link => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === "#" + entry.target.id
      );
    });
  });
}, { threshold: 0.3 });

sections.forEach(section => navObserver.observe(section));

/* 13. LOADING SCREEN
   Progress reaches 100% after 5 seconds, then fades away.
*/

function startPortfolioLoader() {
  const loader = $("loader");
  const percentage = $("loaderPercentage");
  const progressBar = $("loaderProgress");
  const message = $("loaderMessage");

  if (!loader) return;

  const duration = 5000;
  const startTime = performance.now();

  const messages = [
    { progress: 0, text: "INITIALIZING PORTFOLIO..." },
    { progress: 25, text: "LOADING COMPONENTS..." },
    { progress: 50, text: "PREPARING VISUALS..." },
    { progress: 75, text: "ADDING FINAL TOUCHES..." },
    { progress: 100, text: "WELCOME TO MY PORTFOLIO." }
  ];

  document.body.classList.add("loading");

  function updateLoader(now) {
    const progress = Math.min(((now - startTime) / duration) * 100, 100);
    const currentProgress = Math.floor(progress);

    percentage.textContent = currentProgress + "%";
    progressBar.style.width = progress + "%";

    const currentMessage = [...messages].reverse()
      .find(item => currentProgress >= item.progress);

    if (currentMessage) message.textContent = currentMessage.text;

    if (progress < 100) {
      requestAnimationFrame(updateLoader);
    } else {
      loader.classList.add("hide");
      setTimeout(() => {
        loader.remove();
        document.body.classList.remove("loading");
      }, 700);
    }
  }

  requestAnimationFrame(updateLoader);
}

if (document.readyState === "complete") {
  startPortfolioLoader();
} else {
  window.addEventListener("load", startPortfolioLoader, { once: true });
}

console.log("Crimson Neon Portfolio successfully initialized.");
