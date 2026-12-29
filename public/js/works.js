resizeWorks();
$(window).on("resize scroll", function () {
  resizeWorks();
});

function resizeWorks() {
  var worksTabTop =
    $(".page-head").height() +
    parseInt($(".page-head").css("padding-top")) +
    parseInt($(".page-head").css("padding-bottom")) +
    parseInt($(".page-head").css("margin-bottom")) -
    $(".header").height();

  if ($(window).scrollTop() >= worksTabTop) {
    $(".works__tab").addClass("scrolldown");
    $(".header").addClass("worksscrolldown").addClass("header--scroll-hidden");
  } else {
    $(".works__tab").removeClass("scrolldown");
    $(".header").removeClass("worksscrolldown").removeClass("header--scroll-hidden");
  }
}

// ── Overlay helpers ───────────────────────────────────────────────────────
var $overlay = $("#filter-overlay");

function isMobile() {
  return $(window).width() <= 767;
}

function openDropdown($wrap) {
  var $other = $wrap.is($typeWrap) ? $industryWrap : $typeWrap;
  $other.removeClass("open");
  $wrap.addClass("open");
  if (isMobile()) {
    var btnBottom = $wrap.find(".works__filter-multi-btn")[0].getBoundingClientRect().bottom;
    $wrap.find(".works__filter-multi-dropdown").css("top", (btnBottom + 6) + "px");
  }
}

function closeAllDropdowns() {
  $typeWrap.removeClass("open");
  $industryWrap.removeClass("open");
  $overlay.removeClass("visible");
  $("body").removeClass("filter-open");
}

// ── Type dropdown (single-select / radio) ─────────────────────────────────
var $typeWrap = $("#type-dropdown");
var $typeBtn = $("#filter-type-btn");
var $typeRadios = $typeWrap.find('input[type="radio"]');

$typeBtn.on("click", function (e) {
  e.stopPropagation();
  $typeWrap.hasClass("open") ? closeAllDropdowns() : openDropdown($typeWrap);
});

$typeRadios.on("change", function () {
  $typeBtn.find(".works__filter-multi-text").text($(this).siblings("span").text());
  closeAllDropdowns();
  filterWorks();
});

// ── Industry dropdown (multi-select / checkbox) ───────────────────────────
var $industryWrap = $("#industry-dropdown");
var $industryBtn = $("#filter-industry-btn");
var $selectAll = $("#industry-select-all");
var $industryCheckboxes = $industryWrap.find('input[type="checkbox"]').not($selectAll);
var INDUSTRY_TOTAL = $industryCheckboxes.length;

$industryBtn.on("click", function (e) {
  e.stopPropagation();
  $industryWrap.hasClass("open") ? closeAllDropdowns() : openDropdown($industryWrap);
});

// Select All / Clear All toggle
$selectAll.on("change", function () {
  if ($(this).is(":checked")) {
    $industryCheckboxes.prop("checked", true);
    $selectAll.siblings("span").text("Clear All");
  } else {
    $industryCheckboxes.prop("checked", false);
    $selectAll.siblings("span").text("Select All");
    $selectAll.removeClass("is-indeterminate");
  }
  updateIndustryLabel();
  filterWorks();
});

// Individual checkboxes → sync Select All state
$industryCheckboxes.on("change", function () {
  var checkedCount = $industryCheckboxes.filter(":checked").length;
  if (checkedCount === 0) {
    $selectAll.prop("checked", false).removeClass("is-indeterminate");
    $selectAll.siblings("span").text("Select All");
  } else if (checkedCount === INDUSTRY_TOTAL) {
    $selectAll.prop("checked", true).removeClass("is-indeterminate");
    $selectAll.siblings("span").text("Clear All");
  } else {
    $selectAll.prop("checked", false).addClass("is-indeterminate");
    $selectAll.siblings("span").text("Select All");
  }
  updateIndustryLabel();
  filterWorks();
});

function updateIndustryLabel() {
  var checked = $industryCheckboxes.filter(":checked");
  var text;
  if (checked.length === 0) {
    text = "0 selected";
  } else if (checked.length === INDUSTRY_TOTAL) {
    text = "All Industries";
  } else if (checked.length <= 2) {
    text = checked
      .map(function () { return $(this).siblings("span").text(); })
      .get()
      .join(", ");
  } else {
    text = checked.length + " selected";
  }
  $industryBtn.find(".works__filter-multi-text").text(text);
}

// ── Close on overlay click / outside click ────────────────────────────────
$overlay.on("click", closeAllDropdowns);

$(document).on("click", function (e) {
  if (!isMobile() &&
      !$typeWrap.is(e.target) && $typeWrap.has(e.target).length === 0 &&
      !$industryWrap.is(e.target) && $industryWrap.has(e.target).length === 0) {
    closeAllDropdowns();
  }
});

// ── Filter logic ──────────────────────────────────────────────────────────
function filterWorks() {
  var type = $typeRadios.filter(":checked").val() || "all";
  var selectedIndustries = $industryCheckboxes
    .filter(":checked")
    .map(function () { return $(this).val(); })
    .get();

  var $items = $(".works__item-wrap");
  var $empty = $("#works-empty");

  if (selectedIndustries.length === 0) {
    $items.stop(true).fadeOut(150);
    $empty.addClass("visible");
    return;
  }

  $empty.removeClass("visible");

  $items.stop(true).fadeOut(150).promise().done(function () {
    var $target = $items;
    if (type !== "all") {
      $target = $target.filter(".works__item-wrap--" + type);
    }
    $target = $target.filter(function () {
      return selectedIndustries.indexOf($(this).data("industry")) !== -1;
    });
    $target.fadeIn(200);
  });
}

// ── Init: check all industries on load ───────────────────────────────────
$industryCheckboxes.prop("checked", true);
$selectAll.prop("checked", true);
$selectAll.siblings("span").text("Clear All");
