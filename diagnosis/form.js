"use strict";

const form = document.getElementById("diagnosis-form");
const steps = [...form.querySelectorAll("[data-step]")];
const back = document.getElementById("back");
const next = document.getElementById("next");
const summary = document.getElementById("summary");
const status = document.getElementById("answer-status");
const download = document.getElementById("download");
const services = document.getElementById("service-entries");
const addService = document.getElementById("add-service");
const template = document.getElementById("service-template");
const serviceCount = document.getElementById("service-count");
const limit = 3;
let currentStep = 0;

function updateServices() {
  const entries = [...services.children];
  entries.forEach((entry, index) => {
    const label = "Сервис " + (index + 1);
    entry.querySelector("legend").textContent = label;
    entry.querySelector("[data-remove-service]").setAttribute("aria-label", "Убрать сервис " + (index + 1));
  });
  addService.disabled = entries.length >= limit;
  serviceCount.textContent = entries.length === limit ? "Добавлено три сервиса." : "";
}

function appendService(focusField) {
  const entry = template.content.firstElementChild.cloneNode(true);
  entry.querySelector("[data-remove-service]").addEventListener("click", () => {
    const neighbor = entry.nextElementSibling || entry.previousElementSibling;
    entry.remove();
    updateServices();
    (neighbor ? neighbor.querySelector("input") : addService).focus();
  });
  services.appendChild(entry);
  updateServices();
  if (focusField) entry.querySelector("input").focus();
}

const clean = value => value.trim().replace(/\s+/g, " ");

function collectAnswers() {
  const answers = new FormData(form);
  const selected = name => answers.getAll(name).map(clean).filter(Boolean).join(", ");
  const line = (label, answer) => answer ? label + " — " + answer : "";
  const context = [
    line("Область разбора", selected("scope")),
    line("Повседневные сервисы", selected("services")),
    line("Устройства", selected("devices")),
    line("У кого ещё есть доступ", selected("people")),
    line("Повод для обращения", selected("reason"))
  ].filter(Boolean);

  const servicesText = [...services.children].map(entry => {
    const read = name => clean(entry.querySelector('[data-service-field="' + name + '"]').value);
    return [
      line("Сервис", read("name")),
      line("Вход и подтверждение", read("login")),
      line("Устройства и люди с доступом", read("access")),
      line("Восстановление доступа", read("recovery")),
      line("Запасной способ без телефона", read("backup"))
    ].filter(Boolean).join("\n");
  }).filter(Boolean);

  const scenarios = [
    line("Без телефона сложнее всего войти", selected("phoneLoss")),
    line("Запасной вход без телефона", selected("alternative")),
    line("Где останутся файлы", selected("backups")),
    line("Что важно сохранить", selected("priorities"))
  ].filter(Boolean);

  return [...context, ...servicesText, ...scenarios].length
    ? ["Персональная цифровая диагностика · Киберофис", context.join("\n"), servicesText.join("\n\n"), scenarios.join("\n")].filter(Boolean).join("\n\n")
    : "";
}

function showStep(index, focusHeading = true) {
  currentStep = index;
  steps.forEach((step, stepIndex) => { step.hidden = stepIndex !== index; });
  document.getElementById("progress").value = index + 1;
  document.getElementById("progress-label").textContent = "Шаг " + (index + 1) + " из " + steps.length;
  back.hidden = index === 0;
  next.hidden = index === steps.length - 1;
  next.textContent = index === steps.length - 2 ? "Проверить ответы" : "Далее";
  status.textContent = "";

  if (index === steps.length - 1) {
    const text = collectAnswers();
    summary.value = text;
    download.disabled = !text;
    if (!text) status.textContent = "Вернитесь назад и заполните хотя бы один ответ, чтобы скачать файл.";
  }
  if (focusHeading) {
    steps[index].querySelector("h2").focus();
    document.getElementById("progress-label").scrollIntoView({block: "start"});
  }
}

form.addEventListener("submit", event => event.preventDefault());
addService.addEventListener("click", () => appendService(true));
back.addEventListener("click", () => showStep(currentStep - 1));
next.addEventListener("click", () => showStep(currentStep + 1));
download.addEventListener("click", () => {
  const file = new Blob(["\ufeff", summary.value, "\n"], {type: "text/plain;charset=utf-8"});
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cyberoffice-diagnosis.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = "Файл подготовлен. Ответы в «Киберофис» не отправлялись.";
});

appendService(false);
form.hidden = false;
showStep(0, false);
