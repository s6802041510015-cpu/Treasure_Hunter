/**
 * questions.js - HTML Question Database for Vocational Certificate Year 1 (ปวช.1)
 * Contains 16 HTML questions covering fundamentals, tags, structure, forms, and tables.
 */

export const QUESTION_DATABASE = [
  {
    id: 'q_html_intro',
    type: 'CHOICE', // CHOICE or TRUE_FALSE
    category: 'HTML คืออะไร',
    difficulty: 'EASY',
    score: 10,
    illustration: '🌐',
    question: 'คำว่า HTML ย่อมาจากคำว่าอะไร?',
    choices: [
      'Hyper Text Markup Language',
      'High Technical Modern Language',
      'Hyper Transfer Medium Line',
      'Home Tool Markup Language'
    ],
    correctIndex: 0,
    explanation: 'HTML ย่อมาจาก Hyper Text Markup Language เป็นภาษามาตรฐานที่ใช้ในการสร้างและจัดโครงสร้างเว็บเพจ'
  },
  {
    id: 'q_doctype',
    type: 'CHOICE',
    category: '<!DOCTYPE html>',
    difficulty: 'EASY',
    score: 10,
    illustration: '📜',
    question: 'แท็ก <!DOCTYPE html> ทำหน้าที่อะไรในไฟล์ HTML5?',
    choices: [
      'ประกาศว่าไฟล์นี้เป็นเอกสาร HTML5',
      'สร้างส่วนหัวข้อของเอกสาร',
      'เชื่อมโยงไฟล์สไตล์ชีท CSS',
      'กำหนดรหัสภาษาภาษาไทย'
    ],
    correctIndex: 0,
    explanation: '<!DOCTYPE html> เป็นคำสั่งประกาศประเภทเอกสาร (Document Type Declaration) เพื่อแจ้งเบราว์เซอร์ให้ประมวลผลตามมาตรฐาน HTML5'
  },
  {
    id: 'q_structure_tf',
    type: 'TRUE_FALSE',
    category: 'โครงสร้าง HTML',
    difficulty: 'EASY',
    score: 10,
    illustration: '🏗️',
    question: 'ข้อความที่ต้องการให้แสดงผลบนหน้าจอเว็บเพจหลัก ต้องเขียนอยู่ภายในแท็ก <body>...</body> ใช่หรือไม่?',
    choices: [
      'ใช่ (True)',
      'ไม่ใช่ (False)'
    ],
    correctIndex: 0,
    explanation: 'ถูกต้อง! ส่วนเนื้อหาทั้งหมดที่ต้องการให้ผู้ใช้มองเห็นบนหน้าเว็บ เช่น ข้อความ รูปภาพ ตาราง ต้องใส่ไว้ในแท็ก <body>'
  },
  {
    id: 'q_head_tag',
    type: 'CHOICE',
    category: '<head>',
    difficulty: 'EASY',
    score: 10,
    illustration: '🧠',
    question: 'แท็กใดต่อไปนี้มักถูกจัดเก็บไว้ภายในส่วน <head> ของเอกสาร HTML?',
    choices: [
      '<title> และ <meta>',
      '<h1> และ <p>',
      '<img> และ <a>',
      '<table> และ <tr>'
    ],
    correctIndex: 0,
    explanation: 'ส่วน <head> ใช้เก็บข้อมูลเมตาข้อมูลเกี่ยวกับเว็บเพจ เช่น <title> (ชื่อหัวข้อบนแท็บเบราว์เซอร์) และ <meta> (การกำหนดภาษาและการแสดงผล)'
  },
  {
    id: 'q_heading',
    type: 'CHOICE',
    category: 'Heading',
    difficulty: 'EASY',
    score: 10,
    illustration: '🏷️',
    question: 'แท็ก Heading ใดที่แสดงขนาดหัวข้อใหญ่ที่สุดและสำคัญที่สุด?',
    choices: [
      '<h1>',
      '<h6>',
      '<head>',
      '<header>'
    ],
    correctIndex: 0,
    explanation: 'แท็กหัวข้อ Heading มีตั้งแต่ <h1> ถึง <h6> โดย <h1> จะมีขนาดใหญ่ที่สุดและสำคัญที่สุดในเชิง SEO'
  },
  {
    id: 'q_paragraph',
    type: 'CHOICE',
    category: 'Paragraph',
    difficulty: 'EASY',
    score: 10,
    illustration: '📄',
    question: 'หากต้องการสร้างย่อหน้าใหม่สำหรับข้อความในเว็บเพจ ควรใช้แท็กใด?',
    choices: [
      '<p>',
      '<para>',
      '<text>',
      '<span>'
    ],
    correctIndex: 0,
    explanation: 'แท็ก <p> ย่อมาจาก Paragraph ใช้สำหรับการแบ่งวรรคหรือสร้างย่อหน้าใหม่ในภาษา HTML'
  },
  {
    id: 'q_anchor',
    type: 'CHOICE',
    category: 'Hyperlink',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '🔗',
    question: 'แอตทริบิวต์ใดในแท็ก <a> ที่ใช้ระบุที่อยู่ URL เป้าหมายในการเชื่อมโยง?',
    choices: [
      'href',
      'src',
      'link',
      'target'
    ],
    correctIndex: 0,
    explanation: 'href (Hypertext Reference) เป็นแอตทริบิวต์หลักของแท็ก <a> เช่น <a href="https://example.com">ลิงก์</a>'
  },
  {
    id: 'q_image',
    type: 'CHOICE',
    category: 'Image',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '🖼️',
    question: 'แท็ก <img> จำเป็นต้องมีแอตทริบิวต์ใดเพื่อกำหนดตำแหน่งไฟล์รูปภาพ?',
    choices: [
      'src',
      'href',
      'alt',
      'path'
    ],
    correctIndex: 0,
    explanation: 'src (Source) คือแอตทริบิวต์ที่บอกตำแหน่งไฟล์รูปภาพ เช่น <img src="pic.jpg" alt="รูปภาพ">'
  },
  {
    id: 'q_img_alt_tf',
    type: 'TRUE_FALSE',
    category: 'Image',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '👁️',
    question: 'แอตทริบิวต์ alt ในแท็ก <img> มีไว้แสดงข้อความทดแทนเมื่อรูปภาพไม่สามารถโหลดได้ ใช่หรือไม่?',
    choices: [
      'ใช่ (True)',
      'ไม่ใช่ (False)'
    ],
    correctIndex: 0,
    explanation: 'ถูกต้อง! alt (Alternative Text) ช่วยแสดงข้อความอธิบายรูปภาพแก่ผู้ใช้และโปรแกรมช่วยอ่านหน้าจอ (Screen Reader)'
  },
  {
    id: 'q_list_ul_ol',
    type: 'CHOICE',
    category: 'List',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '🔢',
    question: 'หากต้องการสร้างรายการแบบมีลำดับตัวเลข (1, 2, 3...) ต้องใช้แท็กใด?',
    choices: [
      '<ol>',
      '<ul>',
      '<li>',
      '<list>'
    ],
    correctIndex: 0,
    explanation: '<ol> ย่อมาจาก Ordered List ใช้สร้างรายการแบบลำดับตัวเลข ส่วน <ul> คือ Unordered List สำหรับรายการจุดกลม (Bullet)'
  },
  {
    id: 'q_list_item',
    type: 'CHOICE',
    category: 'List',
    difficulty: 'EASY',
    score: 10,
    illustration: '📌',
    question: 'แท็กใดใช้แสดงแต่ละหัวข้อรายการย่อยภายใน <ol> หรือ <ul>?',
    choices: [
      '<li>',
      '<item>',
      '<point>',
      '<dt>'
    ],
    correctIndex: 0,
    explanation: '<li> ย่อมาจาก List Item ใช้ระบุหัวข้อรายการภายในแท็ก <ol> และ <ul>'
  },
  {
    id: 'q_table_row',
    type: 'CHOICE',
    category: 'Table',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '📊',
    question: 'ในโครงสร้างตาราง HTML แท็ก <tr> มีหน้าที่อะไร?',
    choices: [
      'สร้างแถวของตาราง (Table Row)',
      'สร้างคอลัมน์ข้อมูล (Table Data)',
      'สร้างหัวข้อตาราง (Table Header)',
      'กำหนดขอบตาราง (Table Border)'
    ],
    correctIndex: 0,
    explanation: '<tr> ย่อมาจาก Table Row ใช้กำหนดแถวในตาราง โดยมี <td> (Table Data) หรือ <th> (Table Header) อยู่ภายใน'
  },
  {
    id: 'q_form_action',
    type: 'CHOICE',
    category: 'Form',
    difficulty: 'HARD',
    score: 30,
    illustration: '📝',
    question: 'แอตทริบิวต์ action ในแท็ก <form> มีไว้ใช้ทำอะไร?',
    choices: [
      'ระบุปลายทางไฟล์เซิร์ฟเวอร์ที่จะรับข้อมูลแบบฟอร์มไปประมวลผล',
      'กำหนดวิธีการส่งข้อมูลแบบ GET หรือ POST',
      'สร้างปุ่มกดส่งข้อมูล',
      'รีเซ็ตค่าทั้งหมดในฟอร์ม'
    ],
    correctIndex: 0,
    explanation: 'action="process.php" เป็นตัวระบุที่อยู่เว็บหรือไฟล์บนเซิร์ฟเวอร์ที่จะประมวลผลข้อมูลที่ผู้ใช้ส่งมาจาก <form>'
  },
  {
    id: 'q_input_types',
    type: 'CHOICE',
    category: 'Input',
    difficulty: 'HARD',
    score: 30,
    illustration: '⌨️',
    question: 'หากต้องการช่องรับรหัสผ่านที่ซ่อนตัวอักษรเป็นจุดดำ ต้องกำหนด type ของแท็ก <input> เป็นอะไร?',
    choices: [
      'type="password"',
      'type="hidden"',
      'type="secret"',
      'type="text"'
    ],
    correctIndex: 0,
    explanation: '<input type="password"> จะช่วยปิดบังตัวอักษรที่พิมพ์เป็นจุดดำหรือดาวเพื่อความปลอดภัย'
  },
  {
    id: 'q_button_submit',
    type: 'CHOICE',
    category: 'Button',
    difficulty: 'HARD',
    score: 30,
    illustration: '🔘',
    question: 'ปุ่มชนิดใดใน <form> ที่เมื่อกดแล้วจะส่งข้อมูลทั้งหมดในแบบฟอร์มไปยังเซิร์ฟเวอร์?',
    choices: [
      '<button type="submit">',
      '<button type="reset">',
      '<button type="cancel">',
      '<button type="clear">'
    ],
    correctIndex: 0,
    explanation: 'type="submit" เป็นประเภทปุ่มสำหรับยืนยันและส่งข้อมูลฟอร์มไปยัง URL ที่กำหนดไว้ในแอตทริบิวต์ action'
  },
  {
    id: 'q_html_closing_tf',
    type: 'TRUE_FALSE',
    category: 'โครงสร้าง HTML',
    difficulty: 'EASY',
    score: 10,
    illustration: '✂️',
    question: 'แท็กปิดใน HTML มักจะมีเครื่องหมายสแลช ( Slash: / ) นำหน้าชื่อแท็ก เช่น </h1> หรือ </p> ใช่หรือไม่?',
    choices: [
      'ใช่ (True)',
      'ไม่ใช่ (False)'
    ],
    correctIndex: 0,
    explanation: 'ถูกต้อง! ในสากล HTML แท็กเปิดจะเป็น <tag> และแท็กปิดจะเป็น </tag> เสมอ'
  },
  {
    id: 'q_br_tag',
    type: 'CHOICE',
    category: 'Line Break',
    difficulty: 'EASY',
    score: 10,
    illustration: '↵',
    question: 'แท็กใดใน HTML ที่ใช้ขึ้นบรรทัดใหม่โดยไม่ต้องเปิดย่อหน้าใหม่?',
    choices: [
      '<br>',
      '<hr>',
      '<lb>',
      '<break>'
    ],
    correctIndex: 0,
    explanation: '<br> ย่อมาจาก Line Break ใช้ขึ้นบรรทัดใหม่ในข้อความ และเป็น Void Element (ไม่ต้องมีแท็กปิด)'
  },
  {
    id: 'q_hr_tag',
    type: 'CHOICE',
    category: 'Horizontal Rule',
    difficulty: 'EASY',
    score: 10,
    illustration: '➖',
    question: 'หากต้องการวาดเส้นแนวนอนเพื่อคั่นเนื้อหาบนเว็บเพจ ต้องใช้แท็กใด?',
    choices: [
      '<hr>',
      '<line>',
      '<border>',
      '<rule>'
    ],
    correctIndex: 0,
    explanation: '<hr> ย่อมาจาก Horizontal Rule ใช้สร้างเส้นแนวนอนแบ่งส่วนเนื้อหา'
  },
  {
    id: 'q_table_data',
    type: 'CHOICE',
    category: 'Table Data',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '📋',
    question: 'แท็กใดใช้สร้างช่องเก็บข้อมูลทั่วไปภายในแถวของตาราง HTML?',
    choices: [
      '<td>',
      '<th>',
      '<trd>',
      '<cell>'
    ],
    correctIndex: 0,
    explanation: '<td> (Table Data) ใช้สร้างช่องข้อมูลทั่วไป ส่วน <th> (Table Header) ใช้สร้างช่องหัวข้อตาราง'
  },
  {
    id: 'q_table_header',
    type: 'CHOICE',
    category: 'Table Header',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '🔤',
    question: 'แท็ก <th> ในตาราง HTML มีคุณสมบัติพิเศษการแสดงผลอย่างไรเป็นค่าเริ่มต้น?',
    choices: [
      'แสดงตัวหนาและจัดระเบียบอยู่ตรงกลางช่อง',
      'แสดงตัวเอียงและขีดเส้นใต้',
      'แสดงตัวอักษรสีแดง',
      'แสดงตัวอักษรขนาดเล็กพิเศษ'
    ],
    correctIndex: 0,
    explanation: '<th> ย่อมาจาก Table Header ตัวอักษรจะเป็นตัวหนา (Bold) และจัดกึ่งกลาง (Center) โดยอัตโนมัติ'
  },
  {
    id: 'q_form_method',
    type: 'CHOICE',
    category: 'Form Method',
    difficulty: 'HARD',
    score: 30,
    illustration: '📨',
    question: 'การส่งข้อมูลแบบฟอร์มด้วย method="POST" มีข้อดีกว่า GET ในเรื่องใด?',
    choices: [
      'ปลอดภัยกว่า และไม่แสดงข้อมูลต่อท้าย URL',
      'ส่งข้อมูลได้เร็วกว่า 10 เท่า',
      'ไม่ต้องใช้ไฟล์เซิร์ฟเวอร์ในการรับข้อมูล',
      'แสดงผลข้อมูลบนหน้าจอทันที'
    ],
    correctIndex: 0,
    explanation: 'POST ส่งข้อมูลใน Body ของ HTTP request ไม่แสดงใน URL Bar เหมาะสำหรับข้อมูลลับ เช่น รหัสผ่าน'
  },
  {
    id: 'q_semantic_header',
    type: 'CHOICE',
    category: 'Semantic HTML',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '🧱',
    question: 'แท็ก Semantic Element ใดใช้สำหรับจัดกลุ่มส่วนหัวของเว็บไซต์หรือส่วนบทความ?',
    choices: [
      '<header>',
      '<head>',
      '<heading>',
      '<top>'
    ],
    correctIndex: 0,
    explanation: '<header> เป็น Semantic Tag ใน HTML5 สำหรับจัดส่วนหัวเว็บไซต์ โลโก้ และเมนูนำทาง'
  },
  {
    id: 'q_semantic_footer',
    type: 'CHOICE',
    category: 'Semantic HTML',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '🦶',
    question: 'ส่วนท้ายของเว็บไซต์ที่เก็บข้อมูลลิขสิทธิ์และที่อยู่ติดต่อ ควรใช้แท็กใด?',
    choices: [
      '<footer>',
      '<bottom>',
      '<end>',
      '<copyright>'
    ],
    correctIndex: 0,
    explanation: '<footer> เป็น Semantic Tag สำหรับกำหนดส่วนท้ายของหน้าเว็บหรือส่วนท้ายบทความ'
  },
  {
    id: 'q_semantic_nav',
    type: 'CHOICE',
    category: 'Semantic HTML',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '🧭',
    question: 'แท็ก <nav> มีไว้สำหรับจัดเก็บสิ่งใดในโครงสร้าง HTML5?',
    choices: [
      'ลิงก์เมนูการนำทางหลักของเว็บไซต์',
      'เนิ้อหาข่าวสารแถบข้าง',
      'รูปภาพแบนเนอร์โฆษณา',
      'ตารางแสดงข้อมูลสรุป'
    ],
    correctIndex: 0,
    explanation: '<nav> ย่อมาจาก Navigation ใช้รวบรวมกลุ่มลิงก์เชื่อมโยงหลักของหน้าเว็บ'
  },
  {
    id: 'q_strong_b',
    type: 'CHOICE',
    category: 'Formatting',
    difficulty: 'EASY',
    score: 10,
    illustration: '<b>',
    question: 'หากต้องการเน้นข้อความให้มีความสำคัญและแสดงผลเป็นตัวหนา ควรใช้แท็กใด?',
    choices: [
      '<strong>',
      '<italic>',
      '<mark>',
      '<underline>'
    ],
    correctIndex: 0,
    explanation: '<strong> ใช้เน้นข้อความสำคัญ โดยแสดงผลเป็นตัวหนาและส่งผลต่อโปรแกรม Screen Reader'
  },
  {
    id: 'q_em_i',
    type: 'CHOICE',
    category: 'Formatting',
    difficulty: 'EASY',
    score: 10,
    illustration: '<i>',
    question: 'แท็ก <em> ใน HTML มีไว้เพื่อวัตถุประสงค์ใด?',
    choices: [
      'เน้นข้อความด้วยตัวเอียง (Emphasized text)',
      'เน้นข้อความตัวหนา (Bold text)',
      'ขีดเส้นใต้ข้อความ (Underline)',
      'สร้างตัวอักษรวิ่ง'
    ],
    correctIndex: 0,
    explanation: '<em> (Emphasized) ใช้เน้นน้ำเสียงคำพูดหรือข้อความ โดยแสดงผลเป็นตัวเอียง'
  },
  {
    id: 'q_meta_charset',
    type: 'CHOICE',
    category: '<meta>',
    difficulty: 'HARD',
    score: 30,
    illustration: '🇹🇭',
    question: 'การระบุ <meta charset="UTF-8"> มีความสำคัญอย่างไรต่อเว็บเพจภาษาไทย?',
    choices: [
      'ช่วยให้เบราว์เซอร์แสดงผลภาษาไทยและภาษาทั่วโลกได้อย่างถูกต้องไม่เป็นต่างดาว',
      'ช่วยเพิ่มความเร็วในการดาวน์โหลดรูปภาพ',
      'ช่วยเปลี่ยนสีฟอนต์เป็นสีดำอัตโนมัติ',
      'ช่วยล็อกหน้าจอไม่ให้หมุน'
    ],
    correctIndex: 0,
    explanation: 'UTF-8 เป็นมาตรฐานรหัสอักขระสากลที่ครอบคลุมภาษาไทยและภาษาทั่วโลก ทำให้ข้อความไม่แสดงผลผิดเพี้ยน'
  },
  {
    id: 'q_input_checkbox',
    type: 'CHOICE',
    category: 'Input',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '☑️',
    question: 'หากต้องการสร้างช่องติ๊กเลือกที่สามารถเลือกได้หลายตัวเลือกพร้อมกัน ต้องใช้ input ชนิดใด?',
    choices: [
      'type="checkbox"',
      'type="radio"',
      'type="select"',
      'type="option"'
    ],
    correctIndex: 0,
    explanation: 'type="checkbox" ใช้สำหรับตัวเลือกที่สามารถเลือกได้มากกว่า 1 ข้อ ส่วน radio เลือกได้เพียง 1 ข้อในกลุ่มเดียวกัน'
  },
  {
    id: 'q_input_radio',
    type: 'CHOICE',
    category: 'Input',
    difficulty: 'MEDIUM',
    score: 20,
    illustration: '🔘',
    question: 'ปุ่มเลือกคำตอบชนิดใดที่บังคับให้ผู้ใช้เลือกได้เพียง 1 ตัวเลือกเท่านั้นในกลุ่มชื่อ (name) เดียวกัน?',
    choices: [
      'type="radio"',
      'type="checkbox"',
      'type="text"',
      'type="button"'
    ],
    correctIndex: 0,
    explanation: 'type="radio" เหมาะสำหรับการเลือกคำตอบเดี่ยว เช่น เพศ (ชาย/หญิง) หรือ ตัวเลือกแบบสอบถาม'
  },
  {
    id: 'q_anchor_target_blank',
    type: 'CHOICE',
    category: 'Hyperlink',
    difficulty: 'HARD',
    score: 30,
    illustration: '↗️',
    question: 'หากต้องการให้การคลิกลิงก์เปิดหน้าเว็บใหม่ในแท็บใหม่ของเบราว์เซอร์ ต้องระบุแอตทริบิวต์ใด?',
    choices: [
      'target="_blank"',
      'target="_self"',
      'target="_parent"',
      'target="_top"'
    ],
    correctIndex: 0,
    explanation: 'target="_blank" จะสั่งให้เบราว์เซอร์เปิดลิงก์เป้าหมายในแท็บใหม่ (New Tab) หรือหน้าต่างใหม่'
  },
  {
    id: 'q_comment_html',
    type: 'CHOICE',
    category: 'Comment',
    difficulty: 'EASY',
    score: 10,
    illustration: '💬',
    question: 'การเขียนหมายเหตุ (Comment) ในภาษา HTML ที่ไม่แสดงผลบนหน้าเว็บ ต้องใช้รูปแบบใด?',
    choices: [
      '<!-- ข้อความหมายเหตุ -->',
      '// ข้อความหมายเหตุ',
      '/* ข้อความหมายเหตุ */',
      '# ข้อความหมายเหตุ'
    ],
    correctIndex: 0,
    explanation: '<!-- ... --> เป็นรูปแบบคอมเมนต์สากลของ HTML ซึ่งเบราว์เซอร์จะข้ามการแสดงผลบนหน้าจอ'
  },
  {
    id: 'q_favicon',
    type: 'CHOICE',
    category: 'Favicon',
    difficulty: 'HARD',
    score: 30,
    illustration: '🌟',
    question: 'แท็กใดใช้เชื่อมโยงไอคอนขนาดเล็ก (Favicon) เพื่อแสดงบนแท็บของเบราว์เซอร์?',
    choices: [
      '<link rel="icon" href="favicon.ico">',
      '<img src="favicon.ico">',
      '<meta icon="favicon.ico">',
      '<title icon="favicon.ico">'
    ],
    correctIndex: 0,
    explanation: 'แท็ก <link rel="icon" ...> อยู่ในส่วน <head> ใช้กำหนดไอคอนประจำเว็บเพจ'
  }
];

