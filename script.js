const currentYear = document.querySelector("[data-current-year]");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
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
