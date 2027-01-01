import { Toast } from "bootstrap";

const POSITION_CLASSES = {
  "top-left": "top-0 start-0",
  "top-center": "top-0 start-50 translate-middle-x",
  "top-right": "top-0 end-0",
  "bottom-left": "bottom-0 start-0",
  "bottom-center": "bottom-0 start-50 translate-middle-x",
  "bottom-right": "bottom-0 end-0",
};

const TYPE_CONFIG = {
  default: { bg: "bg-body text-body border", closeWhite: false, icon: "bi-bell text-primary" },
  primary: { bg: "text-bg-primary border-0", closeWhite: true, icon: "bi-info-circle" },
  secondary: { bg: "text-bg-secondary border-0", closeWhite: true, icon: "bi-bell" },
  success: { bg: "text-bg-success border-0", closeWhite: true, icon: "bi-check-circle" },
  info: { bg: "text-bg-info border-0", closeWhite: false, icon: "bi-info-circle" },
  warning: { bg: "text-bg-warning border-0", closeWhite: false, icon: "bi-exclamation-triangle" },
  danger: { bg: "text-bg-danger border-0", closeWhite: true, icon: "bi-exclamation-octagon" },
};

function getOrCreateContainer(positionY, positionX) {
  const key = `${positionY}-${positionX}`;
  const posClass = POSITION_CLASSES[key] || POSITION_CLASSES["bottom-right"];
  const id = `piru-toast-container-${key}`;

  let container = document.getElementById(id);
  if (!container) {
    container = document.createElement("div");
    container.id = id;
    container.className = `toast-container position-fixed p-3 ${posClass}`;
    container.style.zIndex = "1090";
    document.body.appendChild(container);
  }
  return container;
}

/**
 * Show a Bootstrap 5 Toast notification.
 * @param {Object|string} options
 * @param {string} [options.message]
 * @param {'default'|'primary'|'secondary'|'success'|'info'|'warning'|'danger'} [options.type='primary']
 * @param {number} [options.duration=3000]
 * @param {boolean} [options.dismissible=true]
 * @param {'left'|'center'|'right'} [options.positionX='right']
 * @param {'top'|'bottom'} [options.positionY='bottom']
 */
export function showToast(options = {}) {
  const config =
    typeof options === "string" ? { message: options } : options || {};

  const {
    message = "Notification message",
    type = "primary",
    duration = 3000,
    dismissible = true,
    positionX = "right",
    positionY = "bottom",
  } = config;

  const style = TYPE_CONFIG[type] || TYPE_CONFIG.primary;
  const container = getOrCreateContainer(positionY, positionX);

  const toastEl = document.createElement("div");
  toastEl.className = `toast align-items-center shadow-none ${style.bg}`;
  toastEl.setAttribute("role", "alert");
  toastEl.setAttribute("aria-live", "assertive");
  toastEl.setAttribute("aria-atomic", "true");

  const bodyRow = document.createElement("div");
  bodyRow.className = "d-flex align-items-center";

  const body = document.createElement("div");
  body.className = "toast-body d-flex align-items-center gap-2";

  const icon = document.createElement("i");
  icon.className = `bi ${style.icon} flex-shrink-0`;

  const text = document.createElement("span");
  text.textContent = message;

  body.append(icon, text);
  bodyRow.appendChild(body);

  if (dismissible) {
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = `btn-close ${style.closeWhite ? "btn-close-white" : ""} me-2 m-auto`;
    closeBtn.setAttribute("data-bs-dismiss", "toast");
    closeBtn.setAttribute("aria-label", "Close");
    bodyRow.appendChild(closeBtn);
  }

  toastEl.appendChild(bodyRow);
  container.appendChild(toastEl);

  const delay = Number(duration);
  const instance = new Toast(toastEl, {
    autohide: delay > 0,
    delay: delay > 0 ? delay : 3000,
  });

  toastEl.addEventListener("hidden.bs.toast", () => {
    toastEl.remove();
  });

  instance.show();
  return instance;
}

window.showToast = showToast;
