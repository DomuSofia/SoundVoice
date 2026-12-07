/* script.js — интерактив сайта SoundVoice */
(function () {
  "use strict";
  
/* Адрес формы Formspree — замени XXXXXXXX на свой код формы */
var FORMSPREE_URL = "https://formspree.io/f/mdezorke";

/* Отправка данных формы на Formspree */
function sendToFormspree(form) {
  return fetch(FORMSPREE_URL, {
    method: "POST",
    body: new FormData(form),
    headers: { "Accept": "application/json" }
  }).then(function (res) {
    if (!res.ok) throw new Error("send error");
  });
}

  /* 1. Плавная прокрутка по ссылкам меню и футера */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (id === "#") return;
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

   /* 2. Кнопки «Записаться» и «Купить абонемент» открывают модальное окно */
  (function () {
    var overlay = document.createElement("div");
    overlay.className = "sv-modal";
    overlay.innerHTML =
      '<div class="sv-modal__card" role="dialog" aria-modal="true">' +
        '<button class="sv-modal__close" type="button" aria-label="Закрыть">&times;</button>' +
        '<h3 class="sv-modal__title">Записаться</h3>' +

        '<form class="sv-modal__form">' +
          '<label>Имя Фамилия<input type="text" name="name" required placeholder="Как тебя зовут?"></label>' +
          '<label>Сколько лет<input type="number" name="age" required min="3" max="99" placeholder="Например, 18"></label>' +
          '<label>E-mail<input type="email" name="email" required placeholder="you@mail.ru"></label>' +
          '<label>Сообщение<textarea name="message" rows="3" placeholder="Хочу научиться петь!"></textarea></label>' +
          '<button type="submit" class="sv-btn">Отправить</button>' +
        '</form>' +

        '<form class="sv-modal__form sv-modal__form--plan" hidden>' +
          '<div class="sv-plan">' +
            '<label class="sv-plan__item"><input type="radio" name="plan" value="4 занятия — 5 500 ₽" required><span><b>4 занятия</b> — 5 500 ₽</span></label>' +
            '<label class="sv-plan__item"><input type="radio" name="plan" value="8 занятий — 10 000 ₽"><span><b>8 занятий</b> — 10 000 ₽</span></label>' +
            '<label class="sv-plan__item"><input type="radio" name="plan" value="10 занятий — 12 000 ₽"><span><b>10 занятий</b> — 12 000 ₽</span></label>' +
          '</div>' +
          '<label>Имя Фамилия<input type="text" name="name" required placeholder="Как тебя зовут?"></label>' +
          '<label>Сколько лет<input type="number" name="age" required min="3" max="99" placeholder="Например, 18"></label>' +
          '<label>E-mail<input type="email" name="email" required placeholder="you@mail.ru"></label>' +
          '<label>Телефон<input type="tel" name="phone" required placeholder="+7 (999) 999-99-99"></label>' +
          '<button type="submit" class="sv-btn">Оформить абонемент</button>' +
        '</form>' +

        '<p class="sv-modal__done" hidden>Спасибо! Мы свяжемся с тобой в ближайшее время.</p>' +
      '</div>';
    document.body.appendChild(overlay);

    var formLesson = overlay.querySelector(".sv-modal__form");
    var formPlan = overlay.querySelector(".sv-modal__form--plan");
    var done = overlay.querySelector(".sv-modal__done");
    var activeForm = formLesson;

    function openModal(title, isPlan) {
      overlay.querySelector(".sv-modal__title").textContent = title;
      formLesson.hidden = isPlan;
      formPlan.hidden = !isPlan;
      activeForm = isPlan ? formPlan : formLesson;
      overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
      done.hidden = true;
      setTimeout(function () { activeForm.querySelector("input, textarea").focus(); }, 50);
    }
    function closeModal() {
      overlay.classList.remove("is-open");
      document.body.style.overflow = "";
      formLesson.reset();
      formPlan.reset();
    }

    document.querySelectorAll(".sv-btn").forEach(function (btn) {
      if (overlay.contains(btn)) return;   /* кнопки внутри модалки не открывают её заново */
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (btn.textContent.trim() === "Купить абонемент") {
          openModal("Купить абонемент", true);
        } else {
          openModal("Записаться на бесплатный урок", false);
        }
      });
    });

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay || e.target === overlay.querySelector(".sv-modal__close")) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("is-open")) closeModal();
    });

     function showError(field, text) {
      field.classList.add("is-invalid");
      var msg = document.createElement("p");
      msg.className = "sv-field-error";
      msg.textContent = text;
      field.parentNode.appendChild(msg);
    }
    function clearError(field) {
      field.classList.remove("is-invalid");
      var old = field.parentNode.querySelector(".sv-field-error");
      if (old) old.remove();
    }

    /* пока человек печатает — убираем ошибку с поля */
    formLesson.addEventListener("input", function (e) {
      if (e.target.matches("input, textarea")) clearError(e.target);
    });
    formPlan.addEventListener("input", function (e) {
      if (e.target.matches("input, textarea")) clearError(e.target);
      if (e.target.name === "plan") {
        var box = e.target.closest(".sv-plan");
        box.classList.remove("is-invalid");
        var m = box.querySelector(".sv-field-error");
        if (m) m.remove();
      }
    });

    function handleSubmit(form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();

        var ok = true;
        form.querySelectorAll("input, textarea").forEach(function (field) {
          clearError(field);
          if (field.type === "radio") return;

          var value = field.value.trim();
          var msg = "";
          if (field.required && !value) {
            msg = "Заполните это поле";
          } else if (field.name === "name" && value.length < 2) {
            msg = "Введите имя и фамилию";
          } else if (field.name === "email" && !/^\S+@\S+\.\S+$/.test(value)) {
            msg = "E-mail должен быть вида имя@домен";
          } else if (field.name === "age") {
            var age = Number(value);
            if (!value || age < Number(field.min) || age > Number(field.max)) {
              msg = "Возраст — от " + field.min + " до " + field.max + " лет";
            }
          } else if (field.name === "phone" && value.replace(/\D/g, "").length < 10) {
            msg = "В телефоне должно быть не меньше 10 цифр";
          }
          if (msg) { showError(field, msg); ok = false; }
        });

        /* в форме абонемента проверяем, выбран ли тариф */
        if (form === formPlan && !form.querySelector('input[name="plan"]:checked')) {
          var planBox = form.querySelector(".sv-plan");
          planBox.classList.add("is-invalid");
          if (!planBox.querySelector(".sv-field-error")) {
            var err = document.createElement("p");
            err.className = "sv-field-error";
            err.textContent = "Выберите абонемент";
            planBox.appendChild(err);
          }
          ok = false;
        }

        if (!ok) return; /* отправка блокируется, пока есть ошибки */

        /* блокируем кнопку на время отправки */
        var btn = form.querySelector("button[type=submit]");
        var oldText = btn.textContent;
        btn.disabled = true;
        btn.textContent = "Отправляем...";

        sendToFormspree(form)
          .then(function () {
            formLesson.hidden = true;
            formPlan.hidden = true;
            done.hidden = false;
            setTimeout(closeModal, 2500);
          })
          .catch(function () {
            btn.disabled = false;
            btn.textContent = oldText;
            var err = document.createElement("p");
            err.className = "sv-field-error";
            err.textContent = "Не удалось отправить. Попробуйте ещё раз.";
            form.appendChild(err);
            setTimeout(function () { if (err.parentNode) err.remove(); }, 4000);
          });
      });
    }
    handleSubmit(formLesson);
    handleSubmit(formPlan);
  })();

  /* 3. Плавное появление секций */
  var revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("sv-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 })
    : null;
  var revealTargets = document.querySelectorAll(".sv section, .sv footer");
  revealTargets.forEach(function (el) { el.classList.add("sv-reveal"); });
  if (revealObserver) {
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("sv-visible"); });
  }

  /* 4. Видео: если файла нет рядом с index.html — подсказка */
   /* 4. Видео: подсказка, если файла нет, + воспроизведение при наведении мыши */
  document.querySelectorAll(".sv-video__player").forEach(function (video) {
    function showHint() {
      var box = video.closest(".sv-video");
      if (!box) return;
      var hint = box.querySelector(".sv-video__hint");
      if (!hint) {
        hint = document.createElement("p");
        hint.className = "sv-video__hint";
        hint.textContent = "Видео не найдено: положите " + (video.getAttribute("src") || "видеофайл") +
                           " в папку рядом с index.html.";
        box.appendChild(hint);
      }
      hint.classList.add("is-visible");
    }
    video.addEventListener("error", showHint);
    if (video.error) showHint();

    /* навёл мышку — видео играет; убрал — пауза и отмотка к началу */
    video.muted = true;        /* без звука браузеры разрешают автозапуск при наведении */
    video.playsInline = true;  /* чтобы iOS не разворачивала видео на весь экран */

    video.addEventListener("mouseenter", function () {
      video.play().catch(function () {});
    });

    video.addEventListener("mouseleave", function () {
      video.pause();
      video.currentTime = 0;   /* возвращаемся к первому кадру — как будто и не играли */
      video.muted = true;      /* звук снова выключен до следующего наведения */
    });

    /* клик по видео включает и выключает звук, если хочется послушать */
    video.addEventListener("click", function () {
      video.muted = !video.muted;
    });
  });

  /* 5. Караоке без файлов: строки сменяют друг друга,
     плеер перемещается и встаёт под активной строкой. */
  document.querySelectorAll(".sv-adv").forEach(function (adv) {
    var box = adv.querySelector(".sv-adv__box");
    var pl = adv.querySelector(".sv-player");
    if (!box || !pl) return;

    var btn = pl.querySelector(".sv-player__btn");
    var wrap = pl.querySelector(".sv-player__bar-wrap");
    var fill = pl.querySelector(".sv-player__bar-fill");
    var knob = pl.querySelector(".sv-player__knob");

    /* строки и слова раскладываем по таймлайну */
    var lines = [], total = 0, GAP = 0.35;
    box.querySelectorAll(".sv-line").forEach(function (line) {
      var words = line.textContent.trim().split(/\s+/).filter(Boolean);
      line.textContent = "";
      var spans = [];
      words.forEach(function (w) {
        var s = document.createElement("span");
        s.className = "sv-w";
        s.textContent = w;
        line.appendChild(s);
        line.appendChild(document.createTextNode(" "));
        spans.push(s);
      });
      var dur = Math.max(1.4, words.length * 0.22);
      lines.push({ el: line, words: spans, start: total, dur: dur });
      total += dur + GAP;
    });

    var playing = false, tStart = 0, offset = 0, raf = 0;

    function curTime() {
      return playing ? offset + (performance.now() - tStart) / 1000 : offset;
    }

    function render() {
      var t = Math.min(Math.max(curTime(), 0), total);
      if (fill) fill.style.width = (t / total * 100) + "%";
      if (knob) knob.style.left = (t / total * 100) + "%";

      var active = lines.length - 1;
      for (var i = 0; i < lines.length; i++) {
        if (t < lines[i].start + lines[i].dur) { active = i; break; }
      }
      lines.forEach(function (L, j) {
        L.el.classList.toggle("is-active", j === active);
        L.el.classList.toggle("is-passed", j < active);
        L.el.classList.toggle("is-after", j > active);
      });

      var L = lines[active];
      var local = (t - L.start) / L.dur;
      var lit = Math.round(Math.min(1, Math.max(0, local)) * L.words.length);
      L.words.forEach(function (w, k) { w.classList.toggle("is-lit", k < lit); });

      box.style.setProperty("--pl-shift", (pl.offsetHeight + 22) + "px");
      pl.style.top = (L.el.offsetTop + L.el.offsetHeight + 24) + "px";
    }

    function tick() {
      if (playing && curTime() >= total) {
        playing = false;
        adv.classList.remove("is-playing");
        pl.classList.remove("is-playing");
        offset = 0;
        render();
        return;
      }
      render();
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (offset >= total) offset = 0;
      playing = true;
      tStart = performance.now();
      adv.classList.add("is-playing");
      pl.classList.add("is-playing");
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    }

    btn.addEventListener("click", function () {
      if (playing) {
        offset = Math.min(curTime(), total);
        playing = false;
        adv.classList.remove("is-playing");
        pl.classList.remove("is-playing");
        render();
      } else {
        play();
      }
    });

    /* перемотка: клик или перетаскивание по полоске */
    var dragging = false;
    function seek(clientX) {
      var rect = wrap.getBoundingClientRect();
      offset = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * total;
      if (playing) tStart = performance.now();
      render();
    }
    wrap.addEventListener("pointerdown", function (e) {
      dragging = true;
      wrap.setPointerCapture(e.pointerId);
      seek(e.clientX);
    });
    wrap.addEventListener("pointermove", function (e) { if (dragging) seek(e.clientX); });
    wrap.addEventListener("pointerup", function () { dragging = false; });
    wrap.addEventListener("pointercancel", function () { dragging = false; });

    window.addEventListener("resize", render);

    /* до старта: первая строка целиком белая, плеер под ней */
    if (lines.length) {
      lines[0].el.classList.add("is-active");
      lines[0].words.forEach(function (w) { w.classList.add("is-lit"); });
    }
    render();
  });
  /* 6. Кнопка «наверх» */
  var toTop = document.createElement("button");
  toTop.className = "sv-to-top";
  toTop.type = "button";
  toTop.setAttribute("aria-label", "Наверх");
  toTop.innerHTML = "&uarr;";
  document.body.appendChild(toTop);

  function toggleToTop() {
    toTop.classList.toggle("is-visible", window.scrollY > 600);
  }
  window.addEventListener("scroll", toggleToTop, { passive: true });
  toggleToTop();

  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

    /* 7. Бегущая строка */
  var ticker = document.querySelector(".sv-ticker");
  if (ticker) {
    var track = document.createElement("div");
    track.className = "sv-ticker__track";
    var items = Array.prototype.slice.call(ticker.children);
    items.forEach(function (el) { track.appendChild(el); });           // переносим фразы в трек
    items.forEach(function (el) { track.appendChild(el.cloneNode(true)); }); // дубль для бесшовности
    ticker.appendChild(track);
    var setW = track.scrollWidth;
    var copies = Math.max(1, Math.ceil(window.innerWidth / setW));
    for (var c = 0; c < copies * 2 - 1; c++) {
      items.forEach(function (el) { track.appendChild(el.cloneNode(true)); });
    }
    ticker.appendChild(track);
  }
})();

/* 9. Фильтр цен: «Все / До 6 000 ₽ / От 6 000 ₽» */
(function () {
  var section = document.querySelector(".sv-prices");
  var grid = section && section.querySelector(".sv-prices__grid");
  if (!grid) return;

  var rows = Array.prototype.slice.call(grid.querySelectorAll(".sv-price-row"));
  rows.forEach(function (row) {
    var m = row.textContent.match(/([\d\s\u00A0\u202F]+)\s*₽/);
    row.dataset.price = m ? parseInt(m[1].replace(/[\s\u00A0\u202F]/g, ""), 10) : 0;
  });

  var bar = document.createElement("div");
  bar.className = "sv-filter";
  [["all", "Все цены"], ["low", "До 6 000 ₽"], ["high", "От 6 000 ₽"]].forEach(function (f, i) {
    var chip = document.createElement("button");
    chip.type = "button";
    chip.className = "sv-filter__chip" + (i === 0 ? " is-active" : "");
    chip.textContent = f[1];
    chip.dataset.filter = f[0];
    bar.appendChild(chip);
  });
  grid.parentNode.insertBefore(bar, grid);

  function applyFilter(kind) {
    rows.forEach(function (row) {
      var price = Number(row.dataset.price);
      row.style.display = (kind === "all" || (kind === "low" ? price < 6000 : price >= 6000)) ? "" : "none";
    });
    /* прячем карточки, в которых не осталось ни одной строки */
    grid.querySelectorAll(".sv-price-card").forEach(function (card) {
      var visible = Array.prototype.filter.call(
        card.querySelectorAll(".sv-price-row"),
        function (r) { return r.style.display !== "none"; }
      );
      card.style.display = visible.length ? "" : "none";
    });
    bar.querySelectorAll(".sv-filter__chip").forEach(function (chip) {
      chip.classList.toggle("is-active", chip.dataset.filter === kind);
    });
  }
  bar.addEventListener("click", function (e) {
    var chip = e.target.closest(".sv-filter__chip");
    if (chip) applyFilter(chip.dataset.filter);
  });
})();

/* 10. Подсчёт итоговой стоимости абонемента в модалке */
(function () {
  var planForm = document.querySelector(".sv-modal__form--plan");
  if (!planForm) return;
  var planBox = planForm.querySelector(".sv-plan");
  if (!planBox) return;

  var total = document.createElement("p");
  total.className = "sv-plan__total";
  total.hidden = true;
  planBox.parentNode.insertBefore(total, planBox.nextSibling);

  function update() {
    var picked = planForm.querySelector('input[name="plan"]:checked');
    if (!picked) { total.hidden = true; return; }
    var lessons = picked.value.match(/(\d+)\s*заня/);
    var money = picked.value.match(/([\d\s\u00A0\u202F]+)\s*₽/);
    var n = lessons ? Number(lessons[1]) : 0;
    var price = money ? parseInt(money[1].replace(/[\s\u00A0\u202F]/g, ""), 10) : 0;
    var per = n ? Math.round(price / n) : price;
    total.hidden = false;
    total.innerHTML = "Итого: <b>" + price.toLocaleString("ru-RU") + " ₽</b> — по " +
                      per.toLocaleString("ru-RU") + " ₽ за занятие";
  }
  planForm.querySelectorAll('input[name="plan"]').forEach(function (r) {
    r.addEventListener("change", update);
  });
})();

/* 11. Мобильное меню: бургер на экранах до 800 px */
(function () {
  var nav = document.querySelector(".sv-nav");
  var links = nav && nav.querySelector(".sv-nav__links");
  if (!nav || !links) return;

  var btn = document.createElement("button");
  btn.className = "sv-burger";
  btn.type = "button";
  btn.setAttribute("aria-label", "Открыть меню");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = "<span></span><span></span><span></span>";
  nav.appendChild(btn);

  function closeMenu() {
    nav.classList.remove("sv-nav--open");
    btn.setAttribute("aria-expanded", "false");
  }
  btn.addEventListener("click", function () {
    var opened = nav.classList.toggle("sv-nav--open");
    btn.setAttribute("aria-expanded", opened ? "true" : "false");
  });
  /* выбрал пункт меню — меню закрывается и страница едет к разделу */
  links.addEventListener("click", function (e) {
    if (e.target.closest("a")) closeMenu();
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 800) closeMenu();
  });
})();

/* 12. Слайдер: точки-переключатели для карточек-целей и видео (мобильные) */
(function () {
  function buildDots(track, itemSelector) {
    var items = track.querySelectorAll(itemSelector);
    if (!items.length) return;

    var bar = document.createElement("div");
    bar.className = "sv-dots";
    var dots = [];

    Array.prototype.forEach.call(items, function (item, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "sv-dots__dot";
      dot.setAttribute("aria-label", "Слайд " + (i + 1));
      dot.addEventListener("click", function () {
        /* центрируем выбранный слайд в ленте */
        track.scrollTo({
          left: item.offsetLeft - (track.clientWidth - item.offsetWidth) / 2,
          behavior: "smooth"
        });
      });
      bar.appendChild(dot);
      dots.push(dot);
    });
    track.parentNode.insertBefore(bar, track.nextSibling);

    /* активная точка = слайд, который сейчас ближе к центру экрана */
    function sync() {
      var center = track.scrollLeft + track.clientWidth / 2;
      var best = 0;
      var bestDist = Infinity;
      Array.prototype.forEach.call(items, function (item, i) {
        var dist = Math.abs(item.offsetLeft + item.offsetWidth / 2 - center);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === best);
      });
    }
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  var cards = document.querySelector(".sv-cards");
  if (cards) buildDots(cards, ".sv-card");

  var videos = document.querySelector(".sv-videos__grid");
  if (videos) buildDots(videos, ".sv-video");
})();

/* 13. Слайдеры для педагога, шагов первого занятия, отзывов и цен (мобильные) */
(function () {
  var rails = [
    [".sv-teacher__grid", ".sv-panel"],
    [".sv-first__grid", ".sv-step"],
    [".sv-reviews__grid", ".sv-review"],
    [".sv-prices__grid", ".sv-price-card"]
  ];

  function buildDots(track, itemSelector) {
    var items = Array.prototype.slice.call(track.querySelectorAll(itemSelector));
    if (items.length < 2) return;

    var bar = document.createElement("div");
    bar.className = "sv-dots";
    var dots = [];

    items.forEach(function (item, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "sv-dots__dot";
      dot.setAttribute("aria-label", "Слайд " + (i + 1));
      dot.addEventListener("click", function () {
        track.scrollTo({
          left: item.offsetLeft - (track.clientWidth - item.offsetWidth) / 2,
          behavior: "smooth"
        });
      });
      bar.appendChild(dot);
      dots.push(dot);
    });
    track.parentNode.insertBefore(bar, track.nextSibling);

    /* активная точка = слайд, который сейчас ближе к центру экрана */
    function sync() {
      var center = track.scrollLeft + track.clientWidth / 2;
      var best = 0;
      var bestDist = Infinity;
      items.forEach(function (item, i) {
        if (item.style.display === "none") return; /* скрытые фильтром не считаем */
        var dist = Math.abs(item.offsetLeft + item.offsetWidth / 2 - center);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === best);
      });
    }
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();

    /* для цен: если фильтр спрятал карточку — прячем и её точку */
    if (track.classList.contains("sv-prices__grid")) {
      var filter = document.querySelector(".sv-filter");
      if (filter) {
        filter.addEventListener("click", function () {
          setTimeout(function () {
            items.forEach(function (item, i) {
              dots[i].style.display = item.style.display === "none" ? "none" : "";
            });
            sync();
          }, 0);
        });
      }
    }
  }

  rails.forEach(function (r) {
    var el = document.querySelector(r[0]);
    if (el) buildDots(el, r[1]);
  });
})();


 
