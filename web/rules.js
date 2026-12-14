// rules.js — Rule Engine ของระบบเช็กสิทธิ์สวัสดิการ เทศบาลตำบลสำเภาล่ม
// ใช้ได้ทั้งในหน้าเว็บ (<script src="rules.js">) และใน Node.js (require) สำหรับชุดทดสอบ
// เงื่อนไขเก็บเป็นข้อมูล: [ฟิลด์, ตัวดำเนินการ, ค่า] — ต่อยอดได้โดยย้ายไปเก็บในฐานข้อมูลให้เจ้าหน้าที่แก้เอง
// ข้อมูลอ้างอิง ณ ธ.ค. 2569 จากเว็บไซต์และคู่มือประชาชนของ ทต.สำเภาล่ม — ต้องให้กองสวัสดิการและสังคมตรวจทานก่อนใช้จริง
(function (root) {
const PLACE="กองสวัสดิการและสังคม เทศบาลตำบลสำเภาล่ม หมู่ 3 · จ.–ศ. 08:30–16:30 น. · โทร 035-950975 · ไม่มีค่าธรรมเนียม";
const RULES=[
 {id:"elderly",name:"เบี้ยยังชีพผู้สูงอายุ",tag:"อายุ 60 ปีขึ้นไป",icon:"elderlyW",color:"linear-gradient(135deg,#173f82,#2f74cf)",bg:"#dceafd",
  conditions:[["age",">=",60],["receiving_elderly","!=",true]],
  amounts:[[["age",">=",90],1000],[["age",">=",80],800],[["age",">=",70],700],[null,600]],
  notes:["ต้องไม่มีรายได้ หรือรายได้ไม่พอแก่การยังชีพ เจ้าหน้าที่จะตรวจสอบอีกครั้ง","ให้คนอื่นยื่นแทนได้ ต้องมีหนังสือมอบอำนาจ และสมุดบัญชีของผู้รับมอบอำนาจพร้อมสำเนา"],
  documents:["บัตรประชาชน","ทะเบียนบ้าน พร้อมสำเนา","สมุดบัญชีเงินฝาก พร้อมสำเนา"],place:PLACE,upcoming:60,range:"600–1,000"},
 {id:"disability",name:"เบี้ยความพิการ",tag:"มีบัตรคนพิการ",icon:"accessW",color:"linear-gradient(135deg,#0b5f7a,#1795b5)",bg:"#d4f0f6",
  conditions:[["has_disability_card","=",true]],
  amounts:[[["age","<",18],1000],[null,800]],
  bonus:[[["has_state_welfare_card","=",true],["age",">=",18]],200,"รวมเงินเพิ่มผู้มีบัตรสวัสดิการแห่งรัฐ 200 บาท"],
  notes:["ต้องไม่ได้อยู่ในความอุปการะของสถานสงเคราะห์ของรัฐ","ผู้ดูแลยื่นแทนได้ ใช้สมุดบัญชีของผู้ดูแลพร้อมสำเนา และหลักฐานการเป็นผู้ดูแล","ได้รับอยู่แล้วไม่ต้องลงทะเบียนใหม่ทุกปี ยกเว้นย้ายที่อยู่ไปอยู่ที่อื่น"],
  documents:["บัตรประชาชน","บัตรประจำตัวคนพิการ พร้อมสำเนา","ทะเบียนบ้าน พร้อมสำเนา","สมุดบัญชีเงินฝาก พร้อมสำเนา"],place:PLACE,range:"800–1,200"},
 {id:"newborn",name:"เงินอุดหนุนเลี้ยงดูเด็กแรกเกิด",tag:"เด็กอายุไม่ถึง 6 ปี",icon:"babyW",color:"linear-gradient(135deg,#a8305a,#e0628d)",bg:"#fbe0ea",
  conditions:[["age","<",6],["low_household_income","=",true]],
  amounts:[[null,600]],
  notes:["รายได้เฉลี่ยของคนในบ้านต้องไม่เกิน 100,000 บาท/คน/ปี","จ่ายจนเด็กอายุครบ 6 ปี"],
  documents:["บัตรประชาชนผู้ปกครอง","สูติบัตรเด็ก","สมุดบัญชีเงินฝาก"],
  place:"สมัครผ่านแอป \"เงินเด็ก\" หรือที่เทศบาล · ตรวจสถานะที่ csgcheck.dcy.go.th",range:"600"}
];
const chk=([f,op,v],p)=>{const x=p[f];if(x===undefined)return null;
  return op==="="?x===v:op==="!="?x!==v:op===">="?x>=v:op==="<"?x<v:op==="<="?x<=v:x>v};
function evaluate(p){const ok=[],need=[],soon=[];
  for(const r of RULES){const rs=r.conditions.map(c=>chk(c,p));
    if(rs.every(x=>x===true)){let amt=r.amounts.find(([w])=>w===null||chk(w,p))[1];const ex=[];
      if(r.bonus&&r.bonus[0].every(c=>chk(c,p))){amt+=r.bonus[1];ex.push(r.bonus[2])}
      ok.push({...r,amount:amt,extras:ex});continue}
    if(r.upcoming&&p.age<r.upcoming&&r.upcoming-p.age<=1)soon.push(r);
    if(!rs.includes(false)&&rs.includes(null))need.push(r)}
  return{ok,need,soon}}
  const api={PLACE,RULES,check:chk,evaluate};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.WelfareRules=api;
})(typeof window!=="undefined"?window:globalThis);
