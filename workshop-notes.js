(() => {
  "use strict";

  const photos = [
    ["workshop-01-opening.webp", "Welcome to the workshop"],
    ["workshop-02-briefing.webp", "A room full of ideas"],
    ["workshop-03-ideas.webp", "Turning ideas into games"],
    ["workshop-04-code.webp", "Learning by trying"],
    ["workshop-05-teamwork.webp", "Build it together"],
    ["workshop-06-room.webp", "A room full of creators"],
    ["workshop-07-coach.webp", "A little help from the coach"],
    ["workshop-08-build.webp", "Made at the workshop"],
    ["workshop-09-family.webp", "Families learning side by side"],
    ["workshop-10-support.webp", "Try, adjust, try again"],
    ["workshop-11-demo.webp", "The games come alive"],
    ["workshop-12-game.webp", "A game made by the group"],
    ["workshop-13-creator.webp", "A closer look at the build"],
    ["workshop-14-screen.webp", "One last play-through"],
    ["workshop-15-winner.webp", "A winner celebrates the moment"],
    ["workshop-16-awards-group.webp", "Creators together"],
    ["workshop-17-community.webp", "A moment after the workshop"]
  ];
  const copy = {
    en: {
      date: "20 December 2026 · Gamuda Gardens",
      album: "View full album",
      gallery: "Workshop photos",
      viewer: "Workshop photo viewer",
      close: "Close photo viewer",
      previous: "Previous photo",
      next: "Next photo"
    },
    zh: {
      date: "2026 年 12 月 20 日 · Gamuda Gardens",
      album: "查看完整相册",
      gallery: "工作坊照片",
      viewer: "工作坊照片浏览器",
      close: "关闭照片",
      previous: "上一张照片",
      next: "下一张照片"
    },
    ms: {
      date: "20 Disember 2026 · Gamuda Gardens",
      album: "Lihat album penuh",
      gallery: "Foto bengkel",
      viewer: "Paparan foto bengkel",
      close: "Tutup foto",
      previous: "Foto sebelumnya",
      next: "Foto seterusnya"
    }
  };
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  window.gameWorkshopNotes = language => {
    const t = copy[language] || copy.en;
    const thumbnails = photos.map((photo, index) =>
      '<button class="past-workshop__photo" type="button" data-workshop-photo="' + index +
      '" data-src="/events/game-creator-2026/' + photo[0] + '" data-title="' + escapeHtml(photo[1]) +
      '" aria-label="' + escapeHtml(photo[1]) + '">' +
      '<img src="/events/game-creator-2026/' + photo[0] + '" alt="' + escapeHtml(photo[1]) +
      '" width="640" height="480" loading="lazy" decoding="async">' +
      '</button>'
    ).join("");

    return '<article id="ai-game-creator-workshop" class="past-workshop" lang="' + language +
      '" aria-labelledby="workshop-title">' +
      '<div class="past-workshop__heading"><div>' +
      '<h3 id="workshop-title" lang="en">AI Game Creator Workshop</h3>' +
      '<p>' + escapeHtml(t.date) + '</p></div>' +
      '<a class="past-workshop__album" href="/events/game-creator-2026/album.html">' +
      escapeHtml(t.album) + ' <span aria-hidden="true">↗</span></a></div>' +
      '<div class="past-workshop__strip" aria-label="' + escapeHtml(t.gallery) + '">' +
      thumbnails + '</div>' +
      '<dialog class="past-workshop__viewer" aria-label="' + escapeHtml(t.viewer) + '">' +
      '<div class="past-workshop__viewer-head"><strong data-workshop-view-title></strong>' +
      '<button class="past-workshop__close" type="button" data-workshop-close aria-label="' +
      escapeHtml(t.close) + '">×</button></div>' +
      '<div class="past-workshop__viewer-body">' +
      '<button class="past-workshop__step" type="button" data-workshop-step="-1" aria-label="' +
      escapeHtml(t.previous) + '">‹</button>' +
      '<img data-workshop-view-image alt="">' +
      '<button class="past-workshop__step" type="button" data-workshop-step="1" aria-label="' +
      escapeHtml(t.next) + '">›</button></div>' +
      '<div class="past-workshop__viewer-foot"><span data-workshop-view-index></span></div>' +
      '</dialog></article>';
  };

  function showPhoto(article, index) {
    const photosInArticle = [...article.querySelectorAll("[data-workshop-photo]")];
    if (!photosInArticle.length) return;
    const dialog = article.querySelector(".past-workshop__viewer");
    const activeIndex = (index + photosInArticle.length) % photosInArticle.length;
    const activePhoto = photosInArticle[activeIndex];
    dialog.dataset.index = String(activeIndex);
    dialog.querySelector("[data-workshop-view-title]").textContent = activePhoto.dataset.title;
    const image = dialog.querySelector("[data-workshop-view-image]");
    image.src = activePhoto.dataset.src;
    image.alt = activePhoto.querySelector("img").alt;
    dialog.querySelector("[data-workshop-view-index]").textContent =
      (activeIndex + 1) + " / " + photosInArticle.length;
    if (!dialog.open) dialog.showModal();
  }

  document.addEventListener("click", event => {
    const target = event.target.closest?.("button, dialog");
    if (!target) return;
    const article = target.closest(".past-workshop");
    if (!article) return;
    if (target.matches("[data-workshop-photo]")) {
      showPhoto(article, Number(target.dataset.workshopPhoto));
      return;
    }
    if (target.matches("[data-workshop-close]")) {
      target.closest("dialog").close();
      return;
    }
    if (target.matches("[data-workshop-step]")) {
      const dialog = target.closest("dialog");
      showPhoto(article, Number(dialog.dataset.index) + Number(target.dataset.workshopStep));
      return;
    }
    if (target.matches("dialog") && event.target === target) target.close();
  });

  document.addEventListener("keydown", event => {
    const dialog = document.querySelector(".past-workshop__viewer[open]");
    if (!dialog) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const article = dialog.closest(".past-workshop");
      showPhoto(article, Number(dialog.dataset.index) + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
})();