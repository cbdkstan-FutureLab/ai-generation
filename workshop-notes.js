(() => {
 "use strict";
 // Shared event facts. Only editorial copy changes with the portal language.
 const copy={
  en:{
   headline:"Build & play your own game with AI!",
   intro:"You write the prompts. AI writes the code. Play your game together and see what happens when you change the rules.",
   trainer:"Lead trainer", role:"AI Game Coach",
   date:"19 & 20 Dec 2026", days:"Saturday or Sunday", when:"10:00 AM – 4:00 PM MYT",
   age:"Ages 10–15", team:"Parent & child team", cost:"RM30 per child", parents:"Parents attend free",
   waze:"Open in Waze", plan:"Workshop agenda", repeat:"Same schedule on both days",
   times:["10:00 AM – 12:30 PM","12:30 PM – 2:00 PM","2:00 PM – 4:00 PM","4:00 PM"],
   sessions:["Lesson · Levels 1–5","Lunch break","Practical session & competition","Prize ceremony"],
   prep:"What to bring", laptop:"A fully charged laptop", power:"Bring the charger. A mouse is recommended.",
   ai:"At least two AI accounts", tools:"Choose from ChatGPT, Claude and Gemini. Parents should operate the accounts.",
   host:"A free Vercel account", setup:"Set it up before the workshop at",
   learn:"What you’ll learn & build",
   skills:["Write AI prompts","Design rules & build five levels","Add sound & background music","Publish online with Vercel"]
  },
  zh:{
   headline:"用 AI 做一款自己的游戏，和家人一起玩！",
   intro:"你写提示词，AI 写代码。和家人一起试玩，改一改规则，看看游戏会有什么变化。",
   trainer:"主讲导师", role:"AI 游戏教练",
   date:"2026 年 12 月 19、20 日", days:"周六或周日，任选一天", when:"上午 10 点至下午 4 点（马来西亚时间）",
   age:"10 至 15 岁", team:"家长与孩子组队参加", cost:"每名孩子 RM30", parents:"家长免费",
   waze:"用 Waze 导航", plan:"工作坊流程", repeat:"两天流程相同",
   times:["10:00 – 12:30","12:30 – 14:00","14:00 – 16:00","16:00"],
   sessions:["第 1 至 5 关教学","午餐休息","实作与比赛","颁奖仪式"],
   prep:"参加前请准备", laptop:"充满电的笔记本电脑", power:"请带上充电器，建议携带鼠标。",
   ai:"至少两个 AI 账号", tools:"可选用 ChatGPT、Claude 或 Gemini。活动期间请由家长操作账号。",
   host:"一个免费的 Vercel 账号", setup:"请在活动前到以下网址开通账号",
   learn:"你会学到什么？",
   skills:["编写 AI 提示词","设计游戏规则和五个关卡","加入音效和背景音乐","用 Vercel 发布游戏"]
  },
  ms:{
   headline:"Bina dan main permainan sendiri dengan AI!",
   intro:"Anda beri arahan, AI tulis kod. Cuba permainan bersama keluarga dan lihat apa yang berubah apabila anda menukar peraturannya.",
   trainer:"Jurulatih utama", role:"Jurulatih Permainan AI",
   date:"19 & 20 Dis 2026", days:"Pilih Sabtu atau Ahad", when:"10:00 pagi – 4:00 petang MYT",
   age:"Umur 10–15 tahun", team:"Anak dan ibu bapa dalam satu pasukan", cost:"RM30 setiap anak", parents:"Percuma untuk ibu bapa",
   waze:"Buka dalam Waze", plan:"Atur cara bengkel", repeat:"Jadual sama pada kedua-dua hari",
   times:["10:00 pagi – 12:30 tgh.","12:30 tgh. – 2:00 ptg.","2:00 ptg. – 4:00 ptg.","4:00 ptg."],
   sessions:["Pelajaran tahap 1–5","Rehat makan tengah hari","Latihan amali dan pertandingan","Penyampaian hadiah"],
   prep:"Persediaan bengkel", laptop:"Komputer riba yang dicas penuh", power:"Bawa pengecas. Tetikus juga disyorkan.",
   ai:"Sekurang-kurangnya dua akaun AI", tools:"Pilih antara ChatGPT, Claude dan Gemini. Ibu bapa perlu mengendalikan akaun.",
   host:"Akaun Vercel percuma", setup:"Sediakan akaun sebelum bengkel di",
   learn:"Apa yang akan anda pelajari dan bina",
   skills:["Tulis arahan untuk AI","Reka peraturan dan bina lima tahap","Tambah bunyi dan muzik latar","Terbitkan permainan melalui Vercel"]
  }
 };
 const paths={
  mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 14h1m4 0h1m4 0h.1M7 17h1m4 0h1"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  team:'<circle cx="8" cy="7" r="4"/><circle cx="18" cy="10" r="3"/><path d="M1 21v-2a7 7 0 0 1 14 0v2m0-5a5 5 0 0 1 8 4v1"/>',
  ticket:'<path d="M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6Z M15 5v2m0 4v2m0 4v2"/>',
  prompt:'<path d="M5 3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9l-5 4v-4a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z M7 8l3 3-3 3m6 0h4"/>',
  game:'<path d="M8 6h8q4 0 5 6l1 6q-1 4-6-2H8q-5 6-6 2l1-6q1-6 5-6ZM6 11h4m-2-2v4m7-1h.2m2-2h.2"/>',
  sound:'<path d="M9 18V5l12-3v13M9 9l12-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="15" rx="3" ry="2.5"/>',
  world:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>'
 };
 const icon=key=>`<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
 window.gameWorkshopNotes=(lang,waze)=>{
  const t=copy[lang]||copy.en;
  return `<article id="ai-game-creator-workshop" class="game-event" aria-labelledby="workshop-title">
   <header class="game-hero">
    <div class="game-copy">
     <div class="game-venue">Gamuda Gardens <span aria-hidden="true"></span> Gamuda Land</div>
     <h3 id="workshop-title"><span>AI Game</span> Creator Workshop</h3>
     <p class="game-tagline">${t.headline}</p>
     <p class="game-intro">${t.intro}</p>
     <p class="game-coach">${icon("mic")}<span>${t.trainer} <strong>Desmond Tay</strong> <span>· ${t.role}</span></span></p>
    </div>
    <img src="/game-workshop-family.webp" alt="" width="1344" height="896" decoding="async">
   </header>
   <div class="game-info">
    <ul class="game-facts">
     <li>${icon("calendar")}<div><strong>${t.date}</strong>${t.days}<br>${t.when}</div></li>
     <li>${icon("pin")}<div><strong>Gamuda Gardens <br>Experience Gallery</strong><a class="workshop-map" href="${waze}" target="_blank" rel="noopener noreferrer">${t.waze} <span aria-hidden="true">↗</span></a></div></li>
     <li>${icon("team")}<div><strong>${t.age}</strong>${t.team}</div></li>
     <li>${icon("ticket")}<div><strong>${t.cost}</strong>${t.parents}</div></li>
    </ul>
    <div class="game-details">
     <section class="game-agenda">
      <h4>${t.plan}</h4><p>${t.repeat}</p>
      <dl>${t.times.map((time,i)=>`<div><dt>${time}</dt><dd>${t.sessions[i]}</dd></div>`).join("")}</dl>
     </section>
     <section class="game-prep" id="workshop-checklist">
      <h4>${t.prep}</h4>
      <ul>
       <li><strong>${t.laptop}</strong>${t.power}</li>
       <li><strong>${t.ai}</strong>${t.tools}</li>
       <li><strong>${t.host}</strong>${t.setup} <bdi>vercel.com/signup</bdi></li>
      </ul>
     </section>
    </div>
    <section class="game-learn">
     <h4>${t.learn}</h4>
     <ol>${t.skills.map((text,i)=>`<li>${icon(["prompt","game","sound","world"][i])}<span>${text}</span></li>`).join("")}</ol>
    </section>
   </div>
  </article>`;
 };
})();
