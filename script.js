const fillings = [
  {
    id: "lemon-blueberry",
    name: "Лимон — черника",
    description: "Ванильный бисквит, лимонный курд, черничная начинка, кремчиз",
    image: "assets/flavors/lemon-blueberry.png"
  },
  {
    id: "peach-strawberry",
    name: "Персик — клубника",
    description: "Ванильный бисквит, клубничный конфитюр, персиковая начинка, кремчиз",
    image: "assets/flavors/peach-strawberry.png"
  },
  {
    id: "drunken-cherry",
    name: "Пьяная вишня",
    description: "Шоколадный бисквит, вишнёвая начинка на коньяке, кремчиз",
    image: "assets/flavors/drunken-cherry.png"
  },
  {
    id: "snickers",
    name: "Сникерс",
    description: "Шоколадный бисквит, солёная карамель, арахис, кремчиз",
    image: "assets/flavors/snickers.png"
  },
  {
    id: "chocolate-berries",
    name: "Шоколад — ягоды",
    description: "Шоколадный бисквит, начинка из клубники и чёрной смородины, кремчиз",
    image: "assets/flavors/chocolate-berries.png"
  },
  {
    id: "chocolate-banana",
    name: "Шоколад — бананы",
    description: "Шоколадный бисквит, бананы в карамели, кремчиз",
    image: "assets/flavors/chocolate-banana.png"
  },
  {
    id: "carrot-pear",
    name: "Морковь с грушей",
    description: "Морковный бисквит с грецким орехом, груша в карамели, кремчиз",
    image: "assets/flavors/carrot-pear.png"
  },
  {
    id: "red-velvet-strawberry",
    name: "Красный бархат с клубникой",
    description: "Бисквит «красный бархат», клубничный конфитюр, кремчиз",
    image: "assets/flavors/red-velvet-strawberry.png"
  }
];

const weights = Array.from({ length: 18 }, (_, index) => 1.5 + index * 0.5);

const form = document.querySelector("#order");
const weightOptions = document.querySelector("#weightOptions");
const fillingGrid = document.querySelector("#fillingGrid");
const dropzone = document.querySelector("#dropzone");
const fileInput = document.querySelector("#referenceImage");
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
    `Референс: ${data.reference ? `прикреплю изображение «${data.reference.name}»` : "не приложен"}`,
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

dropzone.addEventListener("click", (event) => {
  if (!event.target.closest("#removeImage")) fileInput.click();
});
dropzone.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    fileInput.click();
  }
});
fileInput.addEventListener("change", () => setFile(fileInput.files[0]));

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

document.querySelectorAll("[data-send]").forEach((button) => {
  button.addEventListener("click", async () => {
    if (!validateForm()) return;
    const message = buildMessage();
    await copyMessage(message);

    if (button.dataset.send === "telegram") {
      const url = `https://t.me/share/url?url=${encodeURIComponent("https://taplink.cc/pie_division")}&text=${encodeURIComponent(message)}`;
      window.open(url, "_blank", "noopener");
      statusNode.textContent = "Telegram открыт. Выберите чат PIE DIVISION и вставьте референс, если он загружен.";
    } else {
      const url = `https://wa.me/79052285908?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank", "noopener");
      statusNode.textContent = "WhatsApp открыт с готовым текстом заявки.";
    }
  });
});

byId("shareOrder").addEventListener("click", async () => {
  if (!validateForm()) return;
  const message = buildMessage();
  const shareData = {
    title: "Заявка на торт PIE DIVISION",
    text: message
  };

  if (selectedFile && navigator.canShare?.({ files: [selectedFile] })) {
    shareData.files = [selectedFile];
  }

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      statusNode.textContent = "Заявка передана в выбранное приложение.";
    } catch (error) {
      if (error.name !== "AbortError") {
        await copyMessage(message);
        statusNode.textContent = "Текст заявки скопирован.";
      }
    }
  } else {
    await copyMessage(message);
    statusNode.textContent = "Текст заявки скопирован. Вставьте его в удобный мессенджер.";
  }
});

const today = new Date();
today.setDate(today.getDate() + 1);
byId("eventDate").min = today.toISOString().split("T")[0];
updateSummary();
