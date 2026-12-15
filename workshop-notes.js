(() => {
 "use strict";
 // The original EDM stays in English. Provide the same information in selectable, reflowable text.
 const copy={
  en:{
   read:"Read event details as text", headline:"Build & Play Your Own Game with AI!",
   intro:"You write the prompts, the AI writes the code • Build It & Play It",
   date:"19 & 20 Dec 2026 · Saturday & Sunday", when:"10:00 AM – 4:00 PM",
   age:"Ages 10 to 15 Years Old (with Parents) · Parent & Child Team Workshop", fee:"RM30 per child (Parents FOC)",
   prep:"Requirements", laptop:"Bring Own LAPTOP", power:"Fully charged + charger, mouse recommended",
   ai:"Minimum Two AI Accounts", tools:"On ChatGPT, Claude, or Gemini",
   host:"Register a free Vercel Account", waze:"Open in Waze",
   plan:"Workshop Agenda", trainer:"Lead Trainer", role:"AI Game Coach",
   times:["10:00 AM – 12:30 PM","12:30 PM – 2:00 PM","2:00 PM – 4:00 PM","4:00 PM"],
   sessions:["Level 1 to 5 Lesson","Lunch Break","Practical & Competition","Prize Ceremony"],
   learn:"What You’ll Learn & Build",skills:["AI Prompting","Game Rules & Levels","Sound & BGM","Publish Online"],
   outcome:"Build Levels 1–5 · Add Background Music · Publish Online via Vercel"
  },
  zh:{
   read:"查看中文活动详情",headline:"用 AI 制作并试玩自己的游戏！",
   intro:"你写提示词，AI 写代码。亲手制作，亲自试玩。",
   date:"2026 年 12 月 19 日（星期六）及 20 日（星期日）",when:"上午 10 点至下午 4 点",
   age:"10 至 15 岁，由家长陪同，亲子组队参加",fee:"每名孩子 RM30（家长免费）",
   prep:"参加前请准备",laptop:"自带笔记本电脑",power:"请充满电并带上充电器，建议携带鼠标。",
   ai:"至少两个 AI 账号",tools:"可选用 ChatGPT、Claude 或 Gemini。",
   host:"开通免费 Vercel 账号",waze:"用 Waze 导航",
   plan:"工作坊流程",trainer:"主讲导师",role:"AI 游戏教练",
   times:["10:00 – 12:30","12:30 – 14:00","14:00 – 16:00","16:00"],sessions:["第 1 至 5 关教学","午餐休息","实作与比赛","颁奖仪式"],
   learn:"学习内容与作品",skills:["AI 提示词","游戏规则与关卡","音效与背景音乐","在线发布"],
   outcome:"制作第 1 至 5 关，加入背景音乐，并通过 Vercel 在线发布游戏。"
  },
  ms:{
   read:"Lihat butiran dalam Bahasa Melayu",headline:"Bina dan main permainan sendiri dengan AI!",
   intro:"Anda tulis arahan, AI tulis kod. Bina dan cuba permainan anda.",
   date:"19 & 20 Dis 2026 · Sabtu dan Ahad",when:"10:00 pagi – 4:00 petang",
   age:"Umur 10–15 tahun bersama ibu bapa · Bengkel berpasukan untuk ibu bapa dan anak",fee:"RM30 setiap anak (percuma untuk ibu bapa)",
   prep:"Keperluan",laptop:"Bawa komputer riba sendiri",power:"Cas sepenuhnya dan bawa pengecas. Tetikus disyorkan.",
   ai:"Sekurang-kurangnya dua akaun AI",tools:"Pilih antara ChatGPT, Claude atau Gemini.",
   host:"Daftar akaun Vercel percuma",waze:"Buka dalam Waze",
   plan:"Atur cara bengkel",trainer:"Jurulatih utama",role:"Jurulatih Permainan AI",
   times:["10:00 pagi – 12:30 tengah hari","12:30 tengah hari – 2:00 petang","2:00 petang – 4:00 petang","4:00 petang"],
   sessions:["Pelajaran tahap 1–5","Rehat makan tengah hari","Amali dan pertandingan","Penyampaian hadiah"],
   learn:"Apa yang akan anda pelajari dan bina",skills:["Arahan AI","Peraturan dan tahap permainan","Bunyi dan muzik latar","Penerbitan dalam talian"],
   outcome:"Bina tahap 1–5, tambah muzik latar dan terbitkan permainan dalam talian melalui Vercel."
  }
 };
 window.gameWorkshopNotes=(lang,waze)=>{
  const t=copy[lang]||copy.en;
  return `<article class="event-edm" id="ai-game-creator-workshop" aria-label="AI Game Creator Workshop">
   <div class="event-art">
    <img width="1391" height="1400" src="/workshop-edm-programme.webp" alt="Gamuda Gardens · Gamuda Land · AI Game Creator Workshop · Desmond Tay · ${t.date} · ${t.when} · Gamuda Gardens Experience Gallery · ${t.fee}">
    <div class="event-art-base"><img src="/workshop-edm-family.webp" alt="" width="841" height="200"></div>
   </div>
   <details class="event-transcript">
    <summary>${t.read}</summary>
    <div>
     <h3 id="workshop-title">AI Game Creator Workshop</h3>
     <p><strong>${t.headline}</strong><br>${t.intro}</p>
     <p>${t.date} · ${t.when}<br>Gamuda Gardens Experience Gallery · <a href="${waze}" target="_blank" rel="noopener noreferrer">${t.waze}</a></p>
     <p><strong>${t.fee}</strong><br>${t.age}</p>
     <h4 id="workshop-checklist">${t.prep}</h4>
     <ul><li><strong>${t.laptop}</strong> · ${t.power}</li><li><strong>${t.ai}</strong> · ${t.tools}</li><li>${t.host} (https://vercel.com/signup)</li></ul>
     <h4>${t.plan}</h4>
     <dl>${t.times.map((time,i)=>`<div><dt>${time}</dt><dd>${t.sessions[i]}</dd></div>`).join("")}</dl>
     <p>${t.trainer} <strong>Desmond Tay</strong> (${t.role})</p>
     <h4>${t.learn}</h4>
     <ol>${t.skills.map(skill=>`<li>${skill}</li>`).join("")}</ol>
     <p>${t.outcome}</p>
    </div>
   </details>
  </article>`;
 };
})();
