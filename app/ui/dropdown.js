export function attachDropdownMenu({ button, panel }) {
  if (!button) {
    throw new Error("attachDropdownMenu: missing button");
  }
  if (!panel) {
    throw new Error("attachDropdownMenu: missing panel");
  }

  let isOpen = false;

  const syncA11y = () => {
    button.setAttribute("aria-expanded", isOpen ? "true" : "false");
    panel.hidden = !isOpen;
  };

  const open = () => {
    isOpen = true;
    syncA11y();
    queueMicrotask(() => {
      const firstItem = panel.querySelector(
        "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
      );
      if (firstItem instanceof HTMLElement) firstItem.focus();
    });
  };

  const close = () => {
    isOpen = false;
    syncA11y();
  };

  const toggle = () => (isOpen ? close() : open());

  const onDocumentPointerDown = (event) => {
    if (!isOpen) return;
    if (event.target instanceof Node) {
      const clickedInside = panel.contains(event.target) || button.contains(event.target);
      if (!clickedInside) close();
    }
  };

  const onDocumentKeyDown = (event) => {
    if (!isOpen) return;
    if (event.key === "Escape") {
      close();
      button.focus();
    }
  };

  button.addEventListener("click", (event) => {
    event.preventDefault();
    toggle();
  });

  document.addEventListener("pointerdown", onDocumentPointerDown);
  document.addEventListener("keydown", onDocumentKeyDown);

  syncA11y();

  return { open, close, toggle, get isOpen() { return isOpen; } };
}

