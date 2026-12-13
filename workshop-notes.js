// Shared by the public event and the member RSVP view. All strings are static.
(function(){
 "use strict";
 const copy={
  en:{
   challenge:"Can you build your own game in 4 hours?",
   contest:"Learn in the morning. Compete that afternoon!",
   awards:"Saturday and Sunday each have their own competition. Finish 1st, 2nd or 3rd on your day and take home a trophy!",
   caption:"Trophy design preview",
   alt:"Pixel-style AI Generation trophies for second, first and third place in silver, gold and bronze.",
   parents:"Parent checklist",required:"Both items required",
   laptop:"Bring your own laptop to the workshop.",
   before:"Before the workshop, use your own email to sign up for ",or:" or ",after:". Make sure you can sign in on that laptop.",
   guide:"Parents, please operate your own AI account while your child builds the game."
  },
  zh:{
   challenge:"4 小时，你能做出自己的游戏吗？",
   contest:"上午学，下午就上场！",
   awards:"周六、周日各有一场比赛。当天拿下第一、第二或第三名，就能把奖杯带回家！",
   caption:"奖杯设计示意图",
   alt:"AI Generation 像素风奖杯，从左到右依次为银色亚军、金色冠军和铜色季军奖杯。",
   parents:"家长课前准备",required:"两项缺一不可",
   laptop:"请自备笔记本电脑，并带到工作坊现场。",
   before:"请家长用自己的邮箱提前注册 ",or:" 或 ",after:"（任选其一），并确认能在这台电脑上登录。",
   guide:"上课时请家长本人操作 AI 账号，让孩子动手制作游戏。"
  },
  ms:{
   challenge:"Boleh cipta permainan sendiri dalam 4 jam?",
   contest:"Belajar waktu pagi, bertanding petang itu juga!",
   awards:"Pertandingan diadakan secara berasingan pada hari Sabtu dan Ahad. Pemenang tempat pertama, kedua dan ketiga setiap hari masing-masing membawa pulang sebuah trofi!",
   caption:"Ilustrasi reka bentuk trofi",
   alt:"Trofi AI Generation bergaya piksel untuk tempat kedua, pertama dan ketiga dalam warna perak, emas dan gangsa.",
   parents:"Senarai semak ibu bapa",required:"Kedua-duanya wajib",
   laptop:"Bawa komputer riba sendiri ke bengkel.",
   before:"Sebelum bengkel, gunakan e-mel anda sendiri untuk mendaftar akaun ",or:" atau ",after:". Pastikan anda boleh log masuk pada komputer riba tersebut.",
   guide:"Ibu bapa diminta mengendalikan akaun AI sendiri semasa anak membina permainan."
  }
 };
 window.gameWorkshopNotes=function(lang){
  const t=copy[lang]||copy.en;
  const prizes=`<figure class="workshop-prizes">
   <img src="/workshop-trophies-2026.webp" width="1672" height="941" loading="lazy" decoding="async" alt="${t.alt}">
   <figcaption><small>${t.caption}</small><strong>${t.contest}</strong>${t.awards}</figcaption>
  </figure>`;
  const checklist=`<section id="workshop-checklist" class="workshop-kit" aria-labelledby="parent-checklist-title">
   <div class="kit-heading"><strong id="parent-checklist-title">${t.parents}</strong><span>${t.required}</span></div>
   <ol><li><strong>${t.laptop}</strong></li>
    <li>${t.before}<a href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Claude</a>${t.or}<a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT</a>${t.after}</li></ol>
   <div class="kit-guide">${t.guide}</div>
  </section>`;
  return {challenge:t.challenge,prizes,checklist};
 };
})();
