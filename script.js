const currentYear = document.querySelector("[data-current-year]");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

const homeRevealTargets = document.querySelectorAll(
  ".home-page .gallery-heading, .home-page .product-card, .home-page .gallery-more, .home-page .content > .section, .home-page .social-section, .home-page .site-footer"
);

if (homeRevealTargets.length && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.body.classList.add("has-scroll-reveal");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -24px 0px" });

  homeRevealTargets.forEach((element, index) => {
    element.classList.add("scroll-reveal");
    const delay = element.classList.contains("product-card") ? index % 4 * 85 : index % 3 * 55;
    element.style.setProperty("--reveal-delay", `${delay}ms`);
    revealObserver.observe(element);
  });
}

const productDialog = document.querySelector(".product-dialog");
const dialogProductImage = document.querySelector(".dialog-product-image");
const dialogProductTitle = document.querySelector("#product-dialog-title");
const dialogProductCounter = document.querySelector(".dialog-counter");
const dialogCloseButton = document.querySelector(".dialog-close");
const dialogViewer = document.querySelector(".dialog-viewer");
const previousProductButton = document.querySelector(".dialog-previous");
const nextProductButton = document.querySelector(".dialog-next");
const productCards = Array.from(document.querySelectorAll(".product-card"));

if (
  productDialog &&
  dialogProductImage &&
  dialogProductTitle &&
  dialogProductCounter &&
  dialogCloseButton &&
  dialogViewer &&
  previousProductButton &&
  nextProductButton &&
  productCards.length
) {
  let activeProductIndex = 0;
  let wheelNavigationBlocked = false;
  let pointerStart;

  const showProduct = (index) => {
    activeProductIndex = (index + productCards.length) % productCards.length;
    const product = productCards[activeProductIndex];

    dialogProductImage.src = product.dataset.productImage;
    dialogProductImage.alt = product.dataset.productTitle;
    dialogProductTitle.textContent = product.dataset.productTitle;
    dialogProductCounter.textContent = `${String(activeProductIndex + 1).padStart(2, "0")} / ${String(productCards.length).padStart(2, "0")}`;
  };

  productCards.forEach((card, index) => {
    card.addEventListener("click", () => {
      showProduct(index);
      productDialog.showModal();
    });
  });

  previousProductButton.addEventListener("click", () => {
    showProduct(activeProductIndex - 1);
  });

  nextProductButton.addEventListener("click", () => {
    showProduct(activeProductIndex + 1);
  });

  productDialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showProduct(activeProductIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showProduct(activeProductIndex + 1);
    }
  });

  dialogViewer.addEventListener("wheel", (event) => {
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(delta) < 8) {
      return;
    }

    event.preventDefault();
    if (wheelNavigationBlocked) {
      return;
    }

    showProduct(activeProductIndex + (delta > 0 ? 1 : -1));
    wheelNavigationBlocked = true;
    window.setTimeout(() => {
      wheelNavigationBlocked = false;
    }, 450);
  }, { passive: false });

  dialogViewer.addEventListener("pointerdown", (event) => {
    if (event.target instanceof Element && event.target.closest("button")) {
      return;
    }

    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    dialogViewer.classList.add("is-dragging");
    dialogViewer.setPointerCapture(event.pointerId);
  });

  dialogViewer.addEventListener("pointerup", (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) {
      return;
    }

    const distanceX = event.clientX - pointerStart.x;
    const distanceY = event.clientY - pointerStart.y;
    pointerStart = null;
    dialogViewer.classList.remove("is-dragging");

    if (Math.abs(distanceX) >= 45 && Math.abs(distanceX) > Math.abs(distanceY) * 1.25) {
      showProduct(activeProductIndex + (distanceX < 0 ? 1 : -1));
    }
  });

  dialogViewer.addEventListener("pointercancel", () => {
    pointerStart = null;
    dialogViewer.classList.remove("is-dragging");
  });

  dialogCloseButton.addEventListener("click", () => {
    productDialog.close();
  });

  productDialog.addEventListener("click", (event) => {
    if (event.target === productDialog) {
      productDialog.close();
    }
  });
}

const copyStatus = document.querySelector(".copy-status");
let statusTimeout;

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      copyStatus.textContent = `${button.dataset.label} copied`;
      copyStatus.classList.add("is-visible");
      window.clearTimeout(statusTimeout);
      statusTimeout = window.setTimeout(() => {
        copyStatus.classList.remove("is-visible");
      }, 2200);
    } catch {
      copyStatus.textContent = "Copy unavailable. Please select and copy the value.";
      copyStatus.classList.add("is-visible");
      window.clearTimeout(statusTimeout);
      statusTimeout = window.setTimeout(() => {
        copyStatus.classList.remove("is-visible");
      }, 4000);
    }
  });
});
