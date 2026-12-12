// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import {
  listAvailable,
  addItem,
  borrowItem,
  returnItem,
  removeItem,
} from "../domain/borrowRules";
import { loadItems, saveItems } from "../data/store";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");
if (!(form instanceof HTMLFormElement)) throw new Error("ไม่พบ <form id=\"add-form\">");
if (!(input instanceof HTMLInputElement)) throw new Error("ไม่พบ <input id=\"new-name\">");
// CP6: หา #add-form (HTMLFormElement) และ #new-name (HTMLInputElement) แบบเดียวกัน

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ฟังก์ชันที่ใช้ element ข้างบน เขียนเป็น arrow function (const ... = () => {})
// ถ้าเขียน function render() {...} TS จะฟ้อง 'list' is possibly 'null' ทั้งที่เช็คแล้ว
// เพราะ function ถูกยกขึ้นไปไว้บนสุดของไฟล์ ก่อนบรรทัดที่เช็ค

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};


// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  // นับจำนวนอุปกรณ์ที่ว่าง
const availableItems = listAvailable(current);

  // แสดงจำนวนอุปกรณ์ทั้งหมดและจำนวนที่ว่าง
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableItems.length}`;

  // ล้างรายการเก่าก่อนวาดใหม่
  list.replaceChildren();

  // วาดรายการอุปกรณ์ทีละชิ้น
  for (const item of current) {
    // สร้าง li
    const li = document.createElement("li");

    // สร้าง span สำหรับแสดงชื่อและสถานะ
    const span = document.createElement("span");

    if (item.status === "available") {
      span.textContent = `${item.name} · ว่าง`;
    } else {
      span.textContent = `${item.name} · ${item.borrowedBy} ยืม`;
    }

    // สร้างปุ่มยืมหรือคืน
    const actionButton = document.createElement("button");

    if (item.status === "available") {
      actionButton.textContent = "ยืม";
      actionButton.dataset.action = "borrow";
    } else {
      actionButton.textContent = "คืน";
      actionButton.dataset.action = "return";
    }

    actionButton.dataset.id = String(item.id);

    // สร้างปุ่มลบ
    const removeButton = document.createElement("button");
    removeButton.textContent = "ลบ";
    removeButton.dataset.action = "remove";
    removeButton.dataset.id = String(item.id);

    // นำ element ทั้งหมดใส่ใน li
    li.append(span, actionButton, removeButton);

    // เพิ่ม li เข้าไปในรายการ
    list.append(li);
  }
};

// ---------- CP6 event ----------
// ฟอร์มเพิ่ม:
// ฟอร์มเพิ่ม
form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);

    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ปุ่มในรายการ: ผูก click ที่ list ครั้งเดียว (event delegation)
list.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  const id = Number(target.dataset.id);
  const action = target.dataset.action;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
