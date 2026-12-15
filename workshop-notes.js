(() => {
 "use strict";
 const copy={
  en:{
   slogan:"Build & Play Your Own Game with AI!",
   intro:"You write the prompts, the AI writes the code",
   date:"19 & 20 Dec 2026", days:"Saturday & Sunday", hours:"10:00 AM – 4:00 PM",
   waze:"Open in Waze", fees:"Fees", cost:"RM30 per child", parents:"Parents FOC",
   age:"Age", ages:"10 to 15 years old (with parents)", team:"Parent & child team workshop",
   prep:"Requirements", laptop:"Bring your own laptop", power:"Fully charged, with charger. A mouse is recommended.",
   ai:"Minimum two AI accounts", tools:"On ChatGPT, Claude or Gemini",
   host:"Register a free Vercel account",
   plan:"Workshop Agenda", trainer:"Lead Trainer", role:"AI Game Coach",
   times:["10:00 AM – 12:30 PM","12:30 PM – 2:00 PM","2:00 PM – 4:00 PM","4:00 PM"],
   sessions:["Level 1 to 5 Lesson","Lunch Break","Practical & Competition","Prize Ceremony"],
   learn:"What You’ll Learn & Build",
   skills:["AI prompting","Game rules & levels 1–5","Sound & background music","Publish online via Vercel"]
  },
  zh:{
   slogan:"用 AI 制作并试玩自己的游戏！", intro:"你写提示词，AI 写代码",
   date:"2026 年 12 月 19、20 日",days:"星期六和星期日",hours:"上午 10 点至下午 4 点",
   waze:"用 Waze 导航", fees:"费用",cost:"每名孩子 RM30",parents:"家长免费",
   age:"年龄",ages:"10 至 15 岁（家长陪同）",team:"家长与孩子组队参加",
   prep:"参加前请准备",laptop:"自带笔记本电脑",power:"请充满电并带上充电器，建议携带鼠标。",
   ai:"至少两个 AI 账号",tools:"可选用 ChatGPT、Claude 或 Gemini。",
   host:"开通免费的 Vercel 账号",
   plan:"工作坊流程",trainer:"主讲导师",role:"AI 游戏教练",
   times:["10:00 – 12:30","12:30 – 14:00","14:00 – 16:00","16:00"],
   sessions:["第 1 至 5 关教学","午餐休息","实作与比赛","颁奖仪式"],
   learn:"学习内容与作品",
   skills:["编写 AI 提示词","设计游戏规则与五个关卡","加入音效与背景音乐","用 Vercel 在线发布游戏"]
  },
  ms:{
   slogan:"Bina dan main permainan sendiri dengan AI!", intro:"Anda tulis arahan, AI tulis kod",
   date:"19 & 20 Dis 2026",days:"Sabtu dan Ahad",hours:"10:00 pagi – 4:00 petang",
   waze:"Buka dalam Waze",fees:"Yuran",cost:"RM30 setiap anak",parents:"Percuma untuk ibu bapa",
   age:"Umur",ages:"10 hingga 15 tahun bersama ibu bapa",team:"Bengkel berpasukan untuk ibu bapa dan anak",
   prep:"Keperluan",laptop:"Bawa komputer riba sendiri",power:"Cas sepenuhnya dan bawa pengecas. Tetikus disyorkan.",
   ai:"Sekurang-kurangnya dua akaun AI",tools:"Pilih antara ChatGPT, Claude atau Gemini.",
   host:"Daftar akaun Vercel percuma",
   plan:"Atur cara bengkel",trainer:"Jurulatih utama",role:"Jurulatih Permainan AI",
   times:["10:00 pagi – 12:30 tengah hari","12:30 tengah hari – 2:00 petang","2:00 petang – 4:00 petang","4:00 petang"],
   sessions:["Pelajaran tahap 1–5","Rehat makan tengah hari","Amali dan pertandingan","Penyampaian hadiah"],
   learn:"Apa yang akan anda pelajari dan bina",
   skills:["Tulis arahan AI","Bina peraturan dan tahap 1–5","Tambah bunyi dan muzik latar","Terbitkan melalui Vercel"]
  }
 };
 const paths={
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 14h1m4 0h1m4 0h.1M7 17h1m4 0h1"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 5v7l5 3"/>',
  pin:'<path d="M19 9c0 4-7 11-7 11S5 13 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2.5"/><path d="M6 17c-6 1-5 5 6 5s12-4 6-5"/>',
  mic:'<circle cx="16" cy="8" r="6"/><path d="M10 8 2 19l3 3 11-8m-4-10 8 8"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
  bot:'<rect x="3" y="7" width="18" height="14" rx="5"/><path d="M12 7V4M1 12v4m22-4v4M8 12v2m8-2v2m-6 3q2 2 4 0"/><circle cx="12" cy="3" r="1.3"/>',
  levels:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  music:'<path d="M9 18V5l12-3v13M9 9l12-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="15" rx="3" ry="2.5"/>',
  web:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20M4 6.5q8 3 16 0M4 17.5q8-3 16 0"/>'
 };
 const icon=name=>`<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
 window.gameWorkshopNotes=(lang,waze)=>{
  const t=copy[lang]||copy.en;
  return `<article id="ai-game-creator-workshop" class="game-edm" lang="${lang}" aria-labelledby="workshop-title">
   <header class="edm-head">
    <h3 id="workshop-title" lang="en"><span>AI Game</span> <span>Creator Workshop</span></h3>
    <img class="edm-robot" width="462" height="398" src="/game-creator-coach.webp" alt="">
    <div class="edm-pitch"><p>${t.slogan}</p><p>${t.intro}</p></div>
   </header>
   <div class="edm-body">
    <div class="edm-facts">
     <div class="edm-box edm-date">${icon("calendar")}<div><strong>${t.date}</strong><span>${t.days}</span></div></div>
     <div class="edm-box edm-time">${icon("clock")}<strong>${t.hours}</strong></div>
     <a class="edm-box edm-place" href="${waze}" target="_blank" rel="noopener noreferrer">${icon("pin")}<div><strong>Gamuda Gardens Experience Gallery</strong><span>${t.waze}</span></div></a>
    </div>
    <div class="edm-admission">
     <div class="edm-box edm-fee"><b>${t.fees}</b><div><strong>${t.cost}</strong><span>${t.parents}</span></div></div>
     <div class="edm-box edm-age"><b>${t.age}</b><ul><li>${t.ages}</li><li>${t.team}</li></ul></div>
    </div>
    <div class="edm-program">
     <section class="edm-box edm-prep" id="workshop-checklist">
      <h4>${t.prep}</h4>
      <ul>
       <li>${icon("check")}<div><strong>${t.laptop}</strong><span>${t.power}</span></div></li>
       <li>${icon("check")}<div><strong>${t.ai}</strong><span>${t.tools}</span></div></li>
       <li>${icon("check")}<div><strong>${t.host}</strong><span>https://vercel.com/signup</span></div></li>
      </ul>
     </section>
     <section class="edm-box edm-schedule">
      <h4>${t.plan}</h4>
      <dl>${t.times.map((time,i)=>`<div><dt>${time}</dt><dd>${t.sessions[i]}</dd></div>`).join("")}</dl>
     </section>
     <p class="edm-box edm-trainer">${icon("mic")}<span>${t.trainer} <strong>Desmond Tay</strong> (${t.role})</span></p>
    </div>
    <section class="edm-learning">
     <div>
      <h4>${t.learn}</h4>
      <ol>${t.skills.map((skill,i)=>`<li>${icon(["bot","levels","music","web"][i])}<span>${skill}</span></li>`).join("")}</ol>
     </div>
     <div class="edm-family"><img width="725" height="466" src="/game-creator-team.webp" alt=""></div>
    </section>
   </div>
  </article>`;
 };
})();
