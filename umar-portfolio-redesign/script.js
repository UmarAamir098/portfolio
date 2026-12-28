const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

// Mobile navigation
const menuToggle = $("#menuToggle");
const siteNav = $("#siteNav");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  siteNav.classList.toggle("open", !isOpen);
});
$$(".site-nav a").forEach(link => link.addEventListener("click", () => {
  menuToggle.setAttribute("aria-expanded", "false");
  siteNav.classList.remove("open");
}));

// Active navigation link as sections enter view
const navLinks = $$(".site-nav a[href^='#']");
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => link.classList.toggle("active", link.hash === `#${entry.target.id}`));
  });
}, { rootMargin: "-35% 0px -55% 0px" });
$$("main section[id]").forEach(section => sectionObserver.observe(section));

// Reveal content gently on scroll
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
$$(".reveal").forEach(item => revealObserver.observe(item));

// Project filters
const filterButtons = $$(".filter-button");
const projectCards = $$(".project-card");
const filterStatus = $("#filterStatus");
filterButtons.forEach(button => button.addEventListener("click", () => {
  const filter = button.dataset.filter;
  filterButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle("active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  let count = 0;
  projectCards.forEach(card => {
    const show = filter === "all" || card.dataset.category.split(" ").includes(filter);
    card.hidden = !show;
    if (show) count++;
  });
  filterStatus.textContent = `${count} ${count === 1 ? "project" : "projects"} shown`;
}));

// Expand project notes in a single tidy drawer
const projectDetails = {
  "case-tasks": {
    title: "Task manager",
    content: "<p><strong>Problem:</strong> Students can lose track of deadlines across different classes.</p><p><strong>Idea:</strong> A simple task list with add, complete, delete, due dates and status filters. Tasks will be saved locally in the browser — no account needed.</p><p><strong>Planned stack:</strong> HTML, CSS, JavaScript and localStorage. Testing will cover keyboard use, multiple screen sizes and different browsers.</p><p><strong>Status:</strong> Planned; not built yet.</p>"
  },
  "case-stock": {
    title: "Inventory dashboard",
    content: "<p><strong>Problem:</strong> Low-stock items are easy to miss in a long inventory list.</p><p><strong>Idea:</strong> A responsive dashboard with sample items, search, sorting and clear low-stock indicators.</p><p><strong>Planned stack:</strong> HTML, CSS and JavaScript. The design will focus on readable data and useful alerts.</p><p><strong>Status:</strong> Planned; not built yet.</p>"
  },
  "case-event": {
    title: "Accessible event page",
    content: "<p><strong>Problem:</strong> Event pages can be difficult to use on phones or with a keyboard.</p><p><strong>Idea:</strong> A mobile-first event page with a schedule, speaker grid and clearly labelled signup form.</p><p><strong>Planned stack:</strong> Semantic HTML and CSS Grid, with visible focus states and responsive layouts.</p><p><strong>Status:</strong> Planned; not built yet.</p>"
  }
};
const drawer = $("#caseDrawer");
$$("[data-open]").forEach(button => button.addEventListener("click", () => {
  const details = projectDetails[button.dataset.open];
  $("#drawerTitle").textContent = details.title;
  $("#drawerContent").innerHTML = details.content;
  drawer.hidden = false;
  drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
}));
$("#closeDrawer").addEventListener("click", () => { drawer.hidden = true; });

// Contact form: local validation only, no sending or storage
const form = $("#contactForm");
const result = $("#formResult");
form.addEventListener("submit", event => {
  event.preventDefault();
  let valid = true;
  const name = form.elements.name;
  const email = form.elements.email;
  const message = form.elements.message;
  const checks = [
    [name, name.value.trim().length > 0, "Please enter your name."],
    [email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()), "Enter a valid email address."],
    [message, message.value.trim().length >= 10, "Please write at least 10 characters."]
  ];
  checks.forEach(([field, passes, messageText]) => {
    const error = field.parentElement.querySelector(".field-error");
    field.classList.toggle("invalid", !passes);
    error.textContent = passes ? "" : messageText;
    if (!passes) valid = false;
  });
  result.textContent = valid
    ? "Looks good! This demo doesn't send messages. Add your email link above to let visitors contact you."
    : "A couple of things need your attention above.";
  result.style.color = valid ? "#c8aaff" : "#ff9eb5";
});

// Playful ripple effect on buttons
$$(".button, .filter-button, .icon-button, .project-link").forEach(button => {
  button.addEventListener("click", event => {
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    const size = Math.max(rect.width, rect.height) * 1.3;
    ripple.className = "ripple";
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
    button.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });
});

// Subtle magnetic pull on desktop primary actions
if (matchMedia("(pointer:fine) and (prefers-reduced-motion: no-preference)").matches) {
  $$(".magnetic").forEach(button => {
    button.addEventListener("pointermove", event => {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.10;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.16;
      button.style.transform = `translate(${x}px, ${y}px)`;
    });
    button.addEventListener("pointerleave", () => { button.style.transform = ""; });
  });
}

// Soft cursor glow on desktop
const glow = $(".pointer-glow");
if (glow && matchMedia("(pointer:fine) and (prefers-reduced-motion: no-preference)").matches) {
  window.addEventListener("pointermove", event => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });
}
