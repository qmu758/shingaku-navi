"use strict";

const today = new Date();
const yearSelect = document.querySelector("#input-year");
const monthSelect = document.querySelector("#input-month");
const daySelect = document.querySelector("#input-day");
const form = document.querySelector("#birthday-form");
const results = document.querySelector("#results");

const grades = [
  "小学1年", "小学2年", "小学3年", "小学4年", "小学5年", "小学6年",
  "中学1年", "中学2年", "中学3年", "高校1年", "高校2年", "高校3年",
  "大学1年", "大学2年", "大学3年", "大学4年"
];

const milestones = [
  ["中学校 卒業", 16, 3],
  ["高等学校 入学", 16, 4],
  ["高等学校 卒業", 19, 3],
  ["大学 入学", 19, 4],
  ["短期大学 卒業（2年制）", 21, 3],
  ["大学 卒業（4年制）", 23, 3]
];

function appendOptions(select, start, end, descending = false) {
  const values = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  if (descending) values.reverse();
  select.append(...values.map((value) => new Option(String(value), String(value))));
}

function selectedBirthday() {
  if (!yearSelect.value || !monthSelect.value || !daySelect.value) return null;
  return new Date(Number(yearSelect.value), Number(monthSelect.value) - 1, Number(daySelect.value));
}

function updateDays() {
  const previousDay = daySelect.value;
  daySelect.replaceChildren(new Option("選択", ""));
  if (!yearSelect.value || !monthSelect.value) return updateAge();
  const lastDay = new Date(Number(yearSelect.value), Number(monthSelect.value), 0).getDate();
  appendOptions(daySelect, 1, lastDay);
  if (Number(previousDay) <= lastDay) daySelect.value = previousDay;
  updateAge();
}

function getAge(birthday) {
  let age = today.getFullYear() - birthday.getFullYear();
  const birthdayThisYear = new Date(today.getFullYear(), birthday.getMonth(), birthday.getDate());
  if (today < birthdayThisYear) age -= 1;
  return age;
}

function updateAge() {
  const birthday = selectedBirthday();
  const age = birthday ? getAge(birthday) : null;
  document.querySelector("#age-label").textContent = age !== null && age >= 0 ? `年齢：${age}歳` : "年齢：―";
  document.querySelector("#error-message").textContent = "";
}

function schoolBaseYear(birthday) {
  const year = birthday.getFullYear();
  return birthday < new Date(year, 3, 2) ? year - 1 : year;
}

function renderTableBody(target, rows) {
  target.replaceChildren(...rows.map(([label, value]) => {
    const row = document.createElement("tr");
    const labelCell = document.createElement("th");
    const valueCell = document.createElement("td");
    labelCell.scope = "row";
    labelCell.textContent = label;
    valueCell.textContent = value;
    row.append(labelCell, valueCell);
    return row;
  }));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const birthday = selectedBirthday();
  if (!birthday) {
    document.querySelector("#error-message").textContent = "生年月日をすべて選択してください。";
    return;
  }
  if (birthday > today) {
    document.querySelector("#error-message").textContent = "今日以前の日付を選択してください。";
    return;
  }

  const baseYear = schoolBaseYear(birthday);
  renderTableBody(document.querySelector("#grade-body"), grades.map((grade, index) => [
    grade, `${baseYear + index + 7}年4月1日 〜 ${baseYear + index + 8}年3月31日`
  ]));
  renderTableBody(document.querySelector("#history-body"), milestones.map(([label, offset, month]) => [
    label, `${baseYear + offset}年${month}月`
  ]));

  document.querySelector("#birthday-summary").textContent = `${birthday.getFullYear()}年${birthday.getMonth() + 1}月${birthday.getDate()}日生まれ`;
  results.hidden = false;
  results.scrollIntoView({ behavior: "smooth", block: "start" });
});

form.addEventListener("reset", () => {
  requestAnimationFrame(() => {
    daySelect.replaceChildren(new Option("選択", ""));
    updateAge();
    results.hidden = true;
  });
});

yearSelect.addEventListener("change", updateDays);
monthSelect.addEventListener("change", updateDays);
daySelect.addEventListener("change", updateAge);

appendOptions(yearSelect, 1947, today.getFullYear(), true);
appendOptions(monthSelect, 1, 12);
