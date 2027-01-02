resizeHome();
$(window).on("resize scroll", function () {
  resizeHome();
});
function resizeHome() {
  let serviceTop = $("#service").offset().top - $(".header").height();
  let aboutTop = $("#about").offset().top - $(".header").height();
  let contactTop = $("#contact").offset().top - $(".header").height();

  // navbar active state
  var $navLinks = $(".header__nav a[href^='#']");
  if ($(window).scrollTop() >= serviceTop && $(window).scrollTop() < aboutTop) {
    $navLinks.removeClass("active").filter("[href='#service']").addClass("active");
  } else if ($(window).scrollTop() >= aboutTop && $(window).scrollTop() < contactTop) {
    $navLinks.removeClass("active").filter("[href='#about']").addClass("active");
  } else if ($(window).scrollTop() >= contactTop) {
    $navLinks.removeClass("active").filter("[href='#contact']").addClass("active");
  } else {
    $navLinks.removeClass("active");
  }

  let contactBottom = $("#contact").offset().top - $(window).height();
  // sidebtn
  if ($(window).scrollTop() >= contactBottom) {
    $(".sidebtn").addClass("bluebg");
  } else {
    $(".sidebtn").removeClass("bluebg");
  }
}

$(".header__nav a[href^='#']").on("click", function (e) {
  var target = $(this).attr("href");
  if (target === "#") return;
  var $section = $(target);
  if (!$section.length) return;
  e.preventDefault();
  var top = $section.offset().top - 80;
  $("html, body").animate({ scrollTop: top }, 400);

  $(".header__menu").removeClass("active");
  $(".header__nav").removeClass("active");
  $(".header").removeClass("navshow");
});

var reviewers = document.querySelectorAll(".reviewer");
var swiperEl = document.querySelector(".testimonials__carousel");
if (swiperEl && window.Swiper) {
  var testiSwiper = new Swiper(swiperEl, {
    loop: true,
    speed: 800,
    autoHeight: true,
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
    on: {
      slideChange: function () {
        var i = this.realIndex;
        reviewers.forEach(function (p, k) {
          p.classList.toggle("reviewer--active", k === i);
        });
      },
    },
  });
  reviewers.forEach(function (p) {
    p.addEventListener("click", function () {
      testiSwiper.slideToLoop(parseInt(p.getAttribute("data-testi-i"), 10));
    });
  });

  function equalizeQuoteHeights() {
    var contents = document.querySelectorAll(".testimonials__inner");
    contents.forEach(function (el) {
      el.style.height = "";
    });
    if (window.innerWidth < 991) {
      var maxH = 0;
      contents.forEach(function (el) {
        maxH = Math.max(maxH, el.offsetHeight);
      });
      contents.forEach(function (el) {
        el.style.height = maxH + "px";
      });
      testiSwiper.updateAutoHeight(0);
    }
  }

  equalizeQuoteHeights();
  window.addEventListener("resize", equalizeQuoteHeights);
}

var articlesEl = document.querySelector(".articles__carousel");
if (articlesEl && window.Swiper) {
  new Swiper(articlesEl, {
    slidesPerView: 3,
    spaceBetween: 40,
    breakpoints: {
      0: {
        slidesPerView: 1.2,
        spaceBetween: 24,
      },
      575: {
        slidesPerView: 2.2,
        spaceBetween: 24,
      },
      767: {
        slidesPerView: 3,
        spaceBetween: 40,
      },
    },
  });
}

// ── Hero Stats Carousel ───────────────────────────────────────────────────
var statSlides  = document.querySelectorAll(".hero__stats-slide");
var statNumBtns = document.querySelectorAll(".hero__stats-num");
var statConfig  = [
  { id: "stat-num-0", target: 1000, duration: 1 },
  { id: "stat-num-1", target: 80,   duration: 1 },
  { id: "stat-num-2", target: 29,   duration: 1 },
];
var currentStat = 0;

function animateStatNumber(index) {
  var cfg = statConfig[index];
  new countUp.CountUp(cfg.id, cfg.target, {
    startVal: 0,
    duration: cfg.duration,
    smartEasingAmount: 0,
  }).start();
}

function goToStat(index) {
  statSlides[currentStat].classList.remove("active");
  statNumBtns[currentStat].classList.remove("active");
  currentStat = (index + statSlides.length) % statSlides.length;
  statSlides[currentStat].classList.add("active");
  statNumBtns[currentStat].classList.add("active");
  animateStatNumber(currentStat);
}

statNumBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    goToStat(parseInt(btn.getAttribute("data-slide")));
  });
});

new Waypoint({
  element: document.querySelector(".hero__stats"),
  handler: function () {
    animateStatNumber(0);
    this.destroy();
  },
  offset: "80%",
});

// ── Service works tabs: override Bootstrap's roving tabindex ─────────────
(function () {
  var $tabBtns = $(".service-works__tab-btn");
  if (!$tabBtns.length) return;

  function resetTabindex() {
    $tabBtns.attr("tabindex", "0");
  }

  // Watch each button: if Bootstrap sets tabindex="-1", reset it immediately
  var observer = new MutationObserver(function (mutations) {
    var changed = false;
    mutations.forEach(function (m) {
      if (m.attributeName === "tabindex" &&
          m.target.getAttribute("tabindex") === "-1") {
        changed = true;
      }
    });
    if (changed) resetTabindex();
  });

  $tabBtns.each(function () {
    observer.observe(this, { attributes: true, attributeFilter: ["tabindex"] });
  });

  $("#serviceWorksTab").on("shown.bs.tab", resetTabindex);
}());