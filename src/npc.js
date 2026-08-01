/**
 * npc.js - Non-Player Character (NPC) System
 * Manages NPC instances, positioning, visual rendering, and interaction radiuses.
 */

import { CONFIG } from './config.js';

export class NPC {
  constructor({ id, name, title, tileX, tileY, role = 'elder', color = '#3b82f6', icon = '🧙‍♂️', dialogues = [] }) {
    this.id = id;
    this.name = name;
    this.title = title;
    this.tileX = tileX;
    this.tileY = tileY;
    this.x = tileX * CONFIG.TILE_SIZE;
    this.y = tileY * CONFIG.TILE_SIZE;
    this.role = role;
    this.color = color;
    this.icon = icon;
    this.dialogues = dialogues;
    this.interactionRadius = 48; // Pixels
    this.animTime = Math.random() * 10;
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: CONFIG.TILE_SIZE,
      height: CONFIG.TILE_SIZE
    };
  }

  getCenter() {
    return {
      x: this.x + CONFIG.TILE_SIZE / 2,
      y: this.y + CONFIG.TILE_SIZE / 2
    };
  }

  isPlayerInRadius(playerBox) {
    const center = this.getCenter();
    const playerCenter = {
      x: playerBox.x + playerBox.width / 2,
      y: playerBox.y + playerBox.height / 2
    };
    const dist = Math.hypot(center.x - playerCenter.x, center.y - playerCenter.y);
    return dist <= this.interactionRadius;
  }

  update(dt) {
    this.animTime += dt * 3;
  }

  render(ctx, camera) {
    const ts = CONFIG.TILE_SIZE;
    const screenX = Math.round(this.x - camera.x);
    const screenY = Math.round(this.y - camera.y);

    ctx.save();

    // Shadow at feet
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(screenX + ts / 2, screenY + ts - 2, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle bobbing idle movement
    const bobY = Math.sin(this.animTime) * 2;

    // NPC Body Circle / Base
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(screenX + ts / 2, screenY + ts / 2 - 2 + bobY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // NPC Icon / Avatar
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.icon, screenX + ts / 2, screenY + ts / 2 - 2 + bobY);

    // Floating NPC Name Tag above head
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(screenX + ts / 2 - 45, screenY - 22 + bobY, 90, 18);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1;
    ctx.strokeRect(screenX + ts / 2 - 45, screenY - 22 + bobY, 90, 18);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 10px "Sarabun", sans-serif';
    ctx.fillText(this.name, screenX + ts / 2, screenY - 10 + bobY);

    ctx.restore();
  }
}

export class NPCManager {
  constructor() {
    this.npcs = [];
    this.initDefaultNPCs();
  }

  initDefaultNPCs() {
    // 1. ผู้เฒ่าประจำเกาะ (Village Elder on Island 1 Plaza)
    this.npcs.push(new NPC({
      id: 'elder',
      name: 'ผู้เฒ่าประจำเกาะ',
      title: 'ผู้นำหมู่บ้าน',
      tileX: 20,
      tileY: 48,
      role: 'elder',
      color: '#f59e0b',
      icon: '🧙‍♂️',
      dialogues: [
        'ยินดีต้อนรับนักผจญภัยผู้กล้าหาญ!',
        'เกาะแห่งนี้ซ่อนสมบัติโบราณอันประเมินค่าไม่ได้ไว้...',
        'แต่ก่อนจะค้นหาสมบัติ เจ้าต้องพิสูจน์ตนเองเสียก่อน',
        'ภารกิจแรกของเจ้าคือ: เดินสำรวจเกาะเริ่มต้น พูดคุยกับนักสำรวจ และตามหาหีบสมบัติใบแรก!'
      ]
    }));

    // 2. นักสำรวจ (Explorer on Island 1 East)
    this.npcs.push(new NPC({
      id: 'explorer',
      name: 'นักสำรวจผู้รอบรู้',
      title: 'ผู้เชี่ยวชาญเส้นทาง',
      tileX: 28,
      tileY: 50,
      role: 'explorer',
      color: '#10b981',
      icon: '🤠',
      dialogues: [
        'สวัสดียอดนักเดินทาง!',
        'ทางทิศเหนือของเกาะมีสะพานไม้เก่าเชื่อมไปยังเกาะถ้ำลับ',
        'หากต้องการเปิดสะพาน เจ้าต้องค้นหาหีบสมบัติโบราณรอบๆ บริเวณนี้ให้พบก่อน!'
      ]
    }));

    // 3. กัปตันเรือ (Boat Captain near Island 1 Dock)
    this.npcs.push(new NPC({
      id: 'captain',
      name: 'กัปตันสัตตบงกช',
      title: 'ผู้คุมสะพานและเรือข้ามฟาก',
      tileX: 32,
      tileY: 36,
      role: 'captain',
      color: '#0284c7',
      icon: '🧔‍♂️',
      dialogues: [
        'สะพานไม้แห่งนี้เปิดให้สัญจรไปยังเกาะถ้ำลับแล้ว!',
        'แต่จงระวัง... เกาะถ้ำลับมีประตูกลโบราณปิดล็อกอยู่ หากเจ้ายังไม่ออกสำรวจให้ทั่ว'
      ]
    }));

    // 4. นักโบราณคดี (Archaeologist on Island 5 Hidden Cave)
    this.npcs.push(new NPC({
      id: 'archaeologist',
      name: 'นักโบราณคดี ดร.วินิจ',
      title: 'ผู้ไขปริศนาถ้ำลับ',
      tileX: 46,
      tileY: 23,
      role: 'archaeologist',
      color: '#8b5cf6',
      icon: '🧐',
      dialogues: [
        'มหัศจรรย์มาก! คริสตัลในถ้ำนี้ส่องแสงลึกลับตลอดเวลา',
        'ข้าพบเบาะแสว่าหีบสมบัติถ้ำลับเปิดเส้นทางสู่เกาะป่าไม้และวิหารโบราณ!'
      ]
    }));

    // 5. ผู้พิทักษ์วิหาร (Temple Guardian on Island 4)
    this.npcs.push(new NPC({
      id: 'guardian',
      name: 'ผู้พิทักษ์วิหารโบราณ',
      title: 'อัศวินศิลา',
      tileX: 78,
      tileY: 74,
      role: 'guardian',
      color: '#dc2626',
      icon: '🛡️',
      dialogues: [
        'ข้าคือผู้พิทักษ์ซุ้มประตูวิหารศักดิ์สิทธิ์!',
        'เฉพาะผู้ผจญภัยที่ทำภารกิจสำรวจครบถ้วนเท่านั้น จึงจะคู่ควรได้รับความไว้วางใจ!'
      ]
    }));

    // 6. นายพรานแห่งป่าไม้ (Hunter on Forest Island)
    this.npcs.push(new NPC({
      id: 'hunter',
      name: 'นายพรานพงไพร',
      title: 'ผู้พิทักษ์ป่าดงดิบ',
      tileX: 72,
      tileY: 22,
      role: 'hunter',
      color: '#15803d',
      icon: '🏹',
      dialogues: [
        'ยินดีต้อนรับสู่เกาะป่าไม้!',
        'ที่นี่มีแท่นอธิษฐานศักดิ์สิทธิ์ตั้งอยู่ทางทิศตะวันออก',
        'หากเจ้าตอบคำถามความรู้ HTML ครบ 3 ข้อ เจ้าจะได้ม้วนคัมภีร์และเหรียญทองจำนวนมาก!'
      ]
    }));

    // 7. ช่างตีเหล็กภูเขาไฟ (Blacksmith on Volcano Island)
    this.npcs.push(new NPC({
      id: 'blacksmith',
      name: 'ช่างหลอมเพลิงภูเขาไฟ',
      title: 'ผู้คุมเตาหลอมโบราณ',
      tileX: 23,
      tileY: 80,
      role: 'blacksmith',
      color: '#b91c1c',
      icon: '⚒️',
      dialogues: [
        'ความร้อนจากลาวาใต้ดินส่องสว่างทั่วเกาะภูเขาไฟ!',
        'ข้าดูแลแท่นหลอมเพลิงโบราณ หากอยากทดสอบปัญญา มาตอบคำถาม HTML เพื่อหลอมไอเทมระดับสูงได้เลย!'
      ]
    }));
  }

  getNPC(id) {
    return this.npcs.find(n => n.id === id);
  }

  getNearbyNPC(playerBox) {
    return this.npcs.find(npc => npc.isPlayerInRadius(playerBox));
  }

  update(dt) {
    this.npcs.forEach(npc => npc.update(dt));
  }

  render(ctx, camera) {
    this.npcs.forEach(npc => npc.render(ctx, camera));
  }
}

export const npcManager = new NPCManager();

