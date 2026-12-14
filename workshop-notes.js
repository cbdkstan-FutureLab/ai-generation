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
   laptop:"Bring one laptop for each child attending.",
   account:"Use your own email to set up an account for the workshop’s AI coding assistant. Before the workshop, check that you can sign in on each laptop.",
   guide:"Parents, please operate your own AI account while your child builds the game."
  },
  zh:{
   challenge:"4 小时，你能做出自己的游戏吗？",
   contest:"上午学，下午就上场！",
   awards:"周六、周日各有一场比赛。当天拿下第一、第二或第三名，就能把奖杯带回家！",
   caption:"奖杯设计示意图",
   alt:"AI Generation 像素风奖杯，从左到右依次为银色亚军、金色冠军和铜色季军奖杯。",
   parents:"家长课前准备",required:"两项缺一不可",
   laptop:"请为每位参加的孩子各带一台笔记本电脑。",
   account:"请家长用自己的邮箱注册工作坊所用的 AI 编程助手账号，并提前确认能在每台电脑上登录。",
   guide:"上课时请家长本人操作 AI 账号，让孩子动手制作游戏。"
  },
  ms:{
   challenge:"Boleh cipta permainan sendiri dalam 4 jam?",
   contest:"Belajar waktu pagi, bertanding petang itu juga!",
   awards:"Pertandingan diadakan secara berasingan pada hari Sabtu dan Ahad. Pemenang tempat pertama, kedua dan ketiga setiap hari masing-masing membawa pulang sebuah trofi!",
   caption:"Ilustrasi reka bentuk trofi",
   alt:"Trofi AI Generation bergaya piksel untuk tempat kedua, pertama dan ketiga dalam warna perak, emas dan gangsa.",
   parents:"Senarai semak ibu bapa",required:"Kedua-duanya wajib",
   laptop:"Bawa satu komputer riba untuk setiap anak yang hadir.",
   account:"Gunakan e-mel sendiri untuk mendaftar akaun pembantu pengekodan AI bagi bengkel ini. Sebelum bengkel, pastikan anda boleh log masuk pada setiap komputer riba.",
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
    <li>${t.account}</li></ol>
   <div class="kit-guide">${t.guide}</div>
  </section>`;
  return {challenge:t.challenge,prizes,checklist};
 };
})();
