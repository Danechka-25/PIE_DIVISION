const fillings = [
  {
    id: "lemon-blueberry",
    name: "Лимон — черника",
    description: "Ванильный бисквит, лимонный курд, черничная начинка, кремчиз",
    image: "lemon-blueberry.png"
  },
  {
    id: "peach-strawberry",
    name: "Персик — клубника",
    description: "Ванильный бисквит, клубничный конфитюр, персиковая начинка, кремчиз",
    image: "peach-strawberry.png"
  },
  {
    id: "drunken-cherry",
    name: "Пьяная вишня",
    description: "Шоколадный бисквит, вишнёвая начинка на коньяке, кремчиз",
    image: "drunken-cherry.png"
  },
  {
    id: "snickers",
    name: "Сникерс",
    description: "Шоколадный бисквит, солёная карамель, арахис, кремчиз",
    image: "snickers.png"
  },
  {
    id: "chocolate-berries",
    name: "Шоколад — ягоды",
    description: "Шоколадный бисквит, начинка из клубники и чёрной смородины, кремчиз",
    image: "chocolate-berries.png"
  },
  {
    id: "chocolate-banana",
    name: "Шоколад — бананы",
    description: "Шоколадный бисквит, бананы в карамели, кремчиз",
    image: "chocolate-banana.png"
  },
  {
    id: "carrot-pear",
    name: "Морковь с грушей",
    description: "Морковный бисквит с грецким орехом, груша в карамели, кремчиз",
    image: "carrot-pear.png"
  },
  {
    id: "red-velvet-strawberry",
    name: "Красный бархат с клубникой",
    description: "Бисквит «красный бархат», клубничный конфитюр, кремчиз",
    image: "red-velvet-strawberry.png"
  }
];

const weights = Array.from({ length: 18 }, (_, index) => 1.5 + index * 0.5);

const form = document.querySelector("#order");
const weightOptions = document.querySelector("#weightOptions");
const fillingGrid = document.querySelector("#fillingGrid");
const dropzone = document.querySelector("#dropzone");
const fileInput = document.querySelector("#referenceImage");
const cameraInput = document.querySelector("#cameraImage");
const chooseFileButton = document.querySelector("#chooseFileButton");
const takePhotoButton = document.querySelector("#takePhotoButton");
const replaceFromFiles = document.querySelector("#replaceFromFiles");
const replaceFromCamera = document.querySelector("#replaceFromCamera");
const previewWrap = document.querySelector("#previewWrap");
const uploadPrompt = document.querySelector("#uploadPrompt");
const imagePreview = document.querySelector("#imagePreview");
const imageName = document.querySelector("#imageName");
const removeImage = document.querySelector("#removeImage");
const statusNode = document.querySelector("#formStatus");
const toast = document.querySelector("#toast");
let selectedFile = null;

const byId = (id) => document.getElementById(id);
const formatWeight = (value) => String(value).replace(".", ",") + " кг";

weights.forEach((weight, index) => {
  const label = document.createElement("label");
  label.className = "choice-pill";
  label.innerHTML = `
    <input type="radio" name="weight" value="${weight}" ${index === 0 ? "checked" : ""}>
    <span>${formatWeight(weight)}</span>
  `;
  weightOptions.append(label);
});

fillings.forEach((filling) => {
  const label = document.createElement("label");
  label.className = "filling-card";
  label.innerHTML = `
    <input type="radio" name="filling" value="${filling.id}">
    <span class="filling-content">
      <span class="filling-photo">
        <img src="${filling.image}" alt="${filling.name}" loading="lazy">
      </span>
      <span class="filling-text">
        <h3>${filling.name}</h3>
        <p>${filling.description}</p>
      </span>
    </span>
  `;
  fillingGrid.append(label);
});

const summaryFields = [...document.querySelectorAll("#orderSummary dd")];

function getSelectedFilling() {
  const selected = form.querySelector('input[name="filling"]:checked');
  return fillings.find((item) => item.id === selected?.value);
}

function getFormData() {
  const weight = form.querySelector('input[name="weight"]:checked')?.value || "1.5";
  return {
    name: byId("customerName").value.trim(),
    contact: byId("contact").value.trim(),
    weight: formatWeight(weight),
    filling: getSelectedFilling(),
    beerBiscuit: byId("beerBiscuit").checked,
    occasion: byId("occasion").value.trim(),
    date: byId("eventDate").value,
    notes: byId("designNotes").value.trim(),
    reference: selectedFile
  };
}

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function updateSummary() {
  const data = getFormData();
  const values = [
    data.name || "не указано",
    data.contact || "не указан",
    data.weight,
    data.filling?.name || "не выбрана",
    data.beerBiscuit ? "да" : "нет",
    data.occasion || "не указан",
    formatDate(data.date) || "не выбрана",
    data.reference?.name || "не загружен"
  ];
  summaryFields.forEach((node, index) => node.textContent = values[index]);
}

function buildMessage() {
  const data = getFormData();
  return [
    "Здравствуйте! Хочу заказать торт в PIE DIVISION ❤️",
    "",
    `Имя: ${data.name || "не указано"}`,
    `Контакт: ${data.contact || "не указан"}`,
    `Вес: ${data.weight}`,
    `Начинка: ${data.filling ? `${data.filling.name} — ${data.filling.description}` : "не выбрана"}`,
    `Пивной бисквит: ${data.beerBiscuit ? "да" : "нет"}`,
    `Праздник: ${data.occasion || "не указан"}`,
    `Дата: ${formatDate(data.date) || "не выбрана"}`,
    `Пожелания: ${data.notes || "нет"}`,
    `Референс: ${data.reference ? "изображение выбрано и будет отправлено отдельным вложением" : "не приложен"}`,
    "",
    "Подскажите, пожалуйста, стоимость и возможность изготовления к выбранной дате."
  ].join("\n");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

async function copyMessage(message) {
  try {
    await navigator.clipboard.writeText(message);
    showToast("Текст заявки скопирован");
  } catch {
    const area = document.createElement("textarea");
    area.value = message;
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    showToast("Текст заявки скопирован");
  }
}

function validateForm() {
  const requiredIds = ["customerName", "contact", "occasion", "eventDate"];
  let valid = true;

  requiredIds.forEach((id) => {
    const input = byId(id);
    const field = input.closest(".field");
    const missing = !input.value.trim();
    field.classList.toggle("invalid", missing);
    if (missing) valid = false;
  });

  if (!getSelectedFilling()) {
    valid = false;
    fillingGrid.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast("Выберите начинку");
    return false;
  }

  if (!valid) {
    const firstInvalid = document.querySelector(".field.invalid input, .field.invalid textarea");
    firstInvalid?.focus();
    firstInvalid?.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast("Проверьте обязательные поля");
  }
  return valid;
}

function setFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    showToast("Пожалуйста, выберите изображение");
    return;
  }
  const maxSize = 12 * 1024 * 1024;
  if (file.size > maxSize) {
    showToast("Изображение должно быть не больше 12 МБ");
    return;
  }

  selectedFile = file;
  imagePreview.src = URL.createObjectURL(file);
  imageName.textContent = file.name;
  uploadPrompt.hidden = true;
  previewWrap.hidden = false;
  updateSummary();
}

chooseFileButton?.addEventListener("click", (event) => {
  event.stopPropagation();
  fileInput.click();
});

takePhotoButton?.addEventListener("click", (event) => {
  event.stopPropagation();
  cameraInput.click();
});

replaceFromFiles?.addEventListener("click", (event) => {
  event.stopPropagation();
  fileInput.click();
});

replaceFromCamera?.addEventListener("click", (event) => {
  event.stopPropagation();
  cameraInput.click();
});

dropzone.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && !previewWrap.hidden) {
    event.preventDefault();
    fileInput.click();
  }
});

fileInput.addEventListener("change", () => setFile(fileInput.files[0]));
cameraInput.addEventListener("change", () => setFile(cameraInput.files[0]));

["dragenter", "dragover"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add("dragover");
  });
});
["dragleave", "drop"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove("dragover");
  });
});
dropzone.addEventListener("drop", (event) => setFile(event.dataTransfer.files[0]));

document.addEventListener("paste", (event) => {
  const imageItem = [...event.clipboardData.items].find((item) => item.type.startsWith("image/"));
  if (imageItem) setFile(imageItem.getAsFile());
});

removeImage.addEventListener("click", (event) => {
  event.stopPropagation();
  selectedFile = null;
  fileInput.value = "";
  cameraInput.value = "";
  imagePreview.removeAttribute("src");
  previewWrap.hidden = true;
  uploadPrompt.hidden = false;
  updateSummary();
});

form.addEventListener("input", (event) => {
  event.target.closest(".field")?.classList.remove("invalid");
  updateSummary();
});
form.addEventListener("change", updateSummary);

async function convertImageToPngBlob(file) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);

    return await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error("Не удалось подготовить изображение")),
        "image/png"
      );
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function copyReferenceImage(file) {
  if (!file || !navigator.clipboard?.write || !window.ClipboardItem) return false;

  try {
    const pngBlob = file.type === "image/png" ? file : await convertImageToPngBlob(file);
    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": pngBlob })
    ]);
    return true;
  } catch (error) {
    console.warn("Копирование изображения не поддерживается:", error);
    return false;
  }
}

function openMessenger(url) {
  const opened = window.open(url, "_blank", "noopener");
  if (!opened) window.location.href = url;
}

document.querySelectorAll("[data-send]").forEach((button) => {
  button.addEventListener("click", async () => {
    if (!validateForm()) return;

    const message = buildMessage();
    const encodedMessage = encodeURIComponent(message);
    const data = getFormData();

    // Текст передаётся прямо в поле сообщения выбранного чата.
    // Если есть референс, на поддерживаемом компьютере он копируется в буфер,
    // чтобы его можно было сразу вставить в чат сочетанием Ctrl/⌘ + V.
    let imageCopied = false;
    if (data.reference) {
      imageCopied = await copyReferenceImage(data.reference);
    }

    if (button.dataset.send === "telegram") {
      const url = `https://t.me/pie_division?text=${encodedMessage}`;
      openMessenger(url);

      statusNode.textContent = data.reference
        ? (imageCopied
            ? "Открыт диалог @pie_division. Референс скопирован — вставьте его в чат сочетанием Ctrl/⌘ + V."
            : "Открыт диалог @pie_division. Прикрепите выбранный референс через значок скрепки.")
        : "Открыт диалог @pie_division с готовым текстом заявки.";
    } else {
      const url = `https://wa.me/79052298908?text=${encodedMessage}`;
      openMessenger(url);

      statusNode.textContent = data.reference
        ? (imageCopied
            ? "Открыт WhatsApp +7 905 229-89-08. Референс скопирован — вставьте его сочетанием Ctrl/⌘ + V."
            : "Открыт WhatsApp +7 905 229-89-08. Прикрепите выбранный референс через значок скрепки.")
        : "Открыт WhatsApp +7 905 229-89-08 с готовым текстом заявки.";
    }
  });
});

const today = new Date();
today.setDate(today.getDate() + 1);
byId("eventDate").min = today.toISOString().split("T")[0];
updateSummary();


// ===== Анимации страницы =====
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progressBar = document.querySelector("#pageProgressBar");

  const updateProgress = () => {
    if (!progressBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  };

  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  if (!reduceMotion) {
    document.documentElement.classList.add("motion-ready");

    const revealNodes = document.querySelectorAll(
      ".intro, .step-heading, .fields-grid, .choice-pills, .filling-card, " +
      ".beer-option, .dropzone, .summary-copy, .summary-card, .social-grid a, .taplink-cta-inner"
    );

    revealNodes.forEach((node, index) => {
      node.classList.add("reveal-item");
      if (node.classList.contains("filling-card") || node.closest(".social-grid")) {
        node.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
      }
    });

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px"
    });

    revealNodes.forEach((node) => observer.observe(node));
  }

  document.querySelectorAll(".button, .taplink-button").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      button.append(ripple);
      ripple.addEventListener("animationend", () => ripple.remove());
    });
  });
})();


// ===== Анимация для "Пивного бисквита" =====
(() => {
  const beerCheckbox = document.getElementById("beerBiscuit");
  const beerOption = beerCheckbox?.closest(".beer-option");

  if (!beerCheckbox || !beerOption) return;

  const triggerCheers = () => {
    beerOption.classList.remove("cheers");
    // reflow для перезапуска анимации
    void beerOption.offsetWidth;
    beerOption.classList.add("cheers");
    clearTimeout(triggerCheers._timer);
    triggerCheers._timer = setTimeout(() => {
      beerOption.classList.remove("cheers");
    }, 1050);
  };

  beerCheckbox.addEventListener("change", () => {
    if (beerCheckbox.checked) {
      triggerCheers();
    }
  });

  // Также запускаем при клике по уже выбранному блоку, если пользователь снимает/ставит галочку снова
  beerOption.addEventListener("click", (event) => {
    const interactive = event.target.closest("input, .custom-check, .beer-icon, b, small, span");
    if (!interactive) return;
    // Если кликнули, а после него чекбокс станет активным — запускаем анимацию с небольшим таймаутом
    setTimeout(() => {
      if (beerCheckbox.checked) {
        triggerCheers();
      }
    }, 10);
  });
})();
