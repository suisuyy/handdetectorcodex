export async function registerServiceWorker({ toast }) {
  if (!("serviceWorker" in navigator)) return null;

  try {
    const reg = await navigator.serviceWorker.register("./sw.js", { scope: "./" });

    navigator.serviceWorker.addEventListener("message", (event) => {
      const data = event.data;
      if (data && data.type === "sw-error" && toast) toast.show(data);
    });

    const onReady = async () => {
      const readyReg = await navigator.serviceWorker.ready;
      window.setTimeout(() => {
        try {
          readyReg.active?.postMessage({ type: "refresh-cache" });
          readyReg.update();
        } catch {}
      }, 10_000);
    };

    onReady();
    return reg;
  } catch (error) {
    if (toast) toast.showError(error, { title: "Service Worker" });
    return null;
  }
}

