function fnv1a32(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0").toUpperCase();
}

export function createToastManager(hostEl) {
  if (!hostEl) {
    throw new Error("createToastManager: missing host element");
  }

  const show = ({ title, message, code, ttlMs = 10_000 }) => {
    const toastEl = document.createElement("div");
    toastEl.className = "toast";
    toastEl.tabIndex = 0;
    toastEl.setAttribute("role", "status");

    const computedCode = code || fnv1a32(`${title}\n${message}\n${Date.now()}`);

    toastEl.innerHTML = `
      <div class="toast__title">
        <span>${escapeHtml(title)}</span>
        <span class="toast__code">${computedCode}</span>
      </div>
      <div class="toast__body">${escapeHtml(message)}</div>
      <div class="toast__hint">Click to copy error code</div>
    `;

    const hintEl = toastEl.querySelector(".toast__hint");

    const onCopy = async () => {
      try {
        await navigator.clipboard.writeText(computedCode);
        if (hintEl) hintEl.textContent = "Copied";
      } catch {
        if (hintEl) hintEl.textContent = "Copy failed";
      }
    };

    toastEl.addEventListener("click", onCopy);
    toastEl.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") onCopy();
    });

    hostEl.prepend(toastEl);
    const timer = window.setTimeout(() => toastEl.remove(), ttlMs);
    toastEl.addEventListener("blur", () => {
      if (!toastEl.contains(document.activeElement)) return;
      window.clearTimeout(timer);
    });

    return computedCode;
  };

  const showError = (error, { title = "Error", hint = "" } = {}) => {
    const message = normalizeErrorMessage(error, hint);
    const code = fnv1a32(normalizeErrorForHash(error));
    show({ title, message, code });
    return code;
  };

  return { show, showError };
}

function normalizeErrorMessage(error, hint) {
  const base =
    error instanceof Error
      ? error.message || String(error)
      : typeof error === "string"
        ? error
        : JSON.stringify(error);
  return hint ? `${base}\n${hint}` : base;
}

function normalizeErrorForHash(error) {
  if (error instanceof Error) {
    return `${error.name}\n${error.message}\n${error.stack || ""}`.trim();
  }
  if (typeof error === "string") return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

