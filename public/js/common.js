AOS.init({startEvent: 'load'});
window.addEventListener('load', AOS.refresh);

resize();
$(window).on("resize scroll",function(){
    resize();
})

function resize() {
    // header
    if($(window).scrollTop()>0){
        $(".header").addClass("scrolldown");
    }else {
        $(".header").removeClass("scrolldown");
    }

    // lang
    if($(window).width() >= 992) {
        $(".header__lang").removeClass("active");
    }

}

$(".header__menu").click(function() {
    if($(this).hasClass("active")) {
        $(this).removeClass("active");
        $(".header__nav").removeClass("active");
        if ($(this).parents(".header").hasClass("navshow")) {
            $(this).parents(".header").removeClass("navshow");
        }
    }else {
        $(this).addClass("active");
        $(".header__nav").addClass("active");
        if (!$(this).parents(".header").hasClass("navshow")) {
            $(this).parents(".header").addClass("navshow");
        }
    }
})

$(".header__lang-active").on("click", function() {
    if ($(".header__menu").hasClass("active")) {
        $(".header__menu").removeClass("active");
        $(".header__nav").removeClass("active");
        if ($(this).parents(".header").hasClass("navshow")) {
            $(this).parents(".header").removeClass("navshow");
        }
    }
    var $wrap = $(this).parents(".header__lang");
    var opening = !$wrap.hasClass("active");
    $wrap.toggleClass("active");
    $(this).attr("aria-expanded", opening ? "true" : "false");
    if (opening) {
        $wrap.find(".header__lang-list a").first().focus();
    }
});

$(document).on("click", function (event) {
    var $lang = $(".header__lang");
    if (!$lang.is(event.target) && $lang.has(event.target).length === 0) {
        $lang.removeClass("active");
        $(".header__lang-active").attr("aria-expanded", "false");
    }
});

$(".header__nav-lang-active").on("click", function() {
    var $wrap = $(this).parents(".header__nav-lang");
    var $list = $wrap.find(".header__nav-lang-list");
    var opening = !$wrap.hasClass("active");
    $wrap.toggleClass("active");
    $(this).attr("aria-expanded", opening ? "true" : "false");
    $list.slideToggle(300, function() {
        if (opening) {
            $wrap.find(".header__nav-lang-list a").first().focus();
        }
    });
});

$(document).on("keydown", function(e) {
    if (e.key === "Escape") {
        var $navLangBtn = $(".header__nav-lang.active .header__nav-lang-active");
        var $langBtn = $(".header__lang.active .header__lang-active");
        if ($navLangBtn.length) {
            $(".header__nav-lang").removeClass("active");
            $(".header__nav-lang-list").slideUp(200);
            $navLangBtn.attr("aria-expanded", "false").focus();
        }
        if ($langBtn.length) {
            $(".header__lang").removeClass("active");
            $langBtn.attr("aria-expanded", "false").focus();
        }
    }
});

$(".sidebtn__item--btn-top").on("click", function (e) {
  e.preventDefault();
  $("html, body").animate({ scrollTop: 0 }, 300);
});

$(".header__nav a[href^='#']").click(function () {
  $(".header__menu").removeClass("active");
  $(".header__nav").removeClass("active");
  $(".header").removeClass("navshow");
});



