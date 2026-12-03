document.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("env-check-btn");
  const output = document.getElementById("env-status");

  if (!button || !output) return;

  button.addEventListener("click", () => {
    const { host, protocol } = window.location;
    const isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1");
    const envLabel = isLocal ? "Local Emulator / Dev" : "Hosted";
    output.textContent = `Environment: ${envLabel} (${protocol}//${host})`;
  });
});
