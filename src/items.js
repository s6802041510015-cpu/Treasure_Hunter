/**
 * items.js - Item Catalog & Item Definitions
 * Defines item metadata, prices, descriptions, and icons for Shop & Inventory.
 */

export const ITEM_CATALOG = {
  COMPASS: {
    id: 'compass',
    name: 'เข็มทิศทัศนา',
    price: 100,
    icon: '🧩',
    description: 'แสดงตำแหน่งหีบสมบัติทั้งหมดบน Mini Map ให้คุณมองเห็นได้ชัดเจน',
    usable: true
  },
  HINT_SCROLL: {
    id: 'hint_scroll',
    name: 'ม้วนคัมภีร์คำใบ้',
    price: 80,
    icon: '📜',
    description: 'ใช้เพื่อตัดตัวเลือกที่ไม่ถูกต้องออก 1 ตัวเลือกเมื่อทำแบบทดสอบ',
    usable: true
  },
  TREASURE_KEY: {
    id: 'treasure_key',
    name: 'กุญแจสมบัติโบราณ',
    price: 150,
    icon: '🔑',
    description: 'ใช้ไขเปิดหีบสมบัติพิเศษได้ทันที 1 ครั้งโดยไม่ต้องตอบคำถาม',
    usable: true
  },
  EXTRA_HEART: {
    id: 'extra_heart',
    name: 'หัวใจชีวิตเพิ่ม',
    price: 120,
    icon: '❤️',
    description: 'เพิ่มโอกาสการตอบผิดได้อีก 1 ครั้งในการไขปริศนาหีบสมบัติ',
    usable: true
  }
};
