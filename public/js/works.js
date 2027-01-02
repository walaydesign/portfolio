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
  $other.removeClass("open").find(".works__filter-multi-btn").attr("aria-expanded", "false");
  if ($other.is($typeWrap)) $typeRadios.attr("tabindex", "-1");

  $wrap.addClass("open").find(".works__filter-multi-btn").attr("aria-expanded", "true");

  if ($wrap.is($typeWrap)) {
    $typeRadios.attr("tabindex", "0");
    var $checked = $typeRadios.filter(":checked");
    ($checked.length ? $checked : $typeRadios.first()).focus();
  }

  if (isMobile()) {
    var btnBottom = $wrap.find(".works__filter-multi-btn")[0].getBoundingClientRect().bottom;
    $wrap.find(".works__filter-multi-dropdown").css("top", (btnBottom + 6) + "px");
  }
}

function closeAllDropdowns() {
  $typeWrap.removeClass("open").find(".works__filter-multi-btn").attr("aria-expanded", "false");
  $typeRadios.attr("tabindex", "-1");
  $industryWrap.removeClass("open").find(".works__filter-multi-btn").attr("aria-expanded", "false");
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
  $typeBtn.focus();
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

// ── Close on overlay click / outside click / Escape ──────────────────────
$overlay.on("click", closeAllDropdowns);

$(document).on("click", function (e) {
  if (!isMobile() &&
      !$typeWrap.is(e.target) && $typeWrap.has(e.target).length === 0 &&
      !$industryWrap.is(e.target) && $industryWrap.has(e.target).length === 0) {
    closeAllDropdowns();
  }
});

$(document).on("keydown", function (e) {
  if (e.key !== "Escape") return;
  if ($typeWrap.hasClass("open")) {
    closeAllDropdowns();
    $typeBtn.focus();
  } else if ($industryWrap.hasClass("open")) {
    closeAllDropdowns();
    $industryBtn.focus();
  }
});

// ── Filter logic ──────────────────────────────────────────────────────────
var $filterStatus = $("#filter-status");
var isZH = document.documentElement.lang.startsWith("zh");

function announceFilterResult(count) {
  var msg = isZH ? "顯示 " + count + " 個結果" : "Showing " + count + " results";
  $filterStatus.text("");
  setTimeout(function () { $filterStatus.text(msg); }, 100);
}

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
    if ($empty.length) $empty.addClass("visible");
    announceFilterResult(0);
    return;
  }

  if ($empty.length) $empty.removeClass("visible");

  $items.stop(true).fadeOut(150).promise().done(function () {
    var $target = $items;
    if (type !== "all") {
      $target = $target.filter(".works__item-wrap--" + type);
    }
    $target = $target.filter(function () {
      return selectedIndustries.indexOf($(this).data("industry")) !== -1;
    });
    $target.fadeIn(200);
    announceFilterResult($target.length);
  });
}

// ── Keyboard: Enter / Escape / Tab (with manual focus for radio group) ───
$typeWrap.find(".works__filter-multi-dropdown").on("keydown", "input[type='radio']", function (e) {
  var $radios = $typeWrap.find("input[type='radio']");
  var idx = $radios.index(this);

  if (e.key === "Enter") {
    e.preventDefault();
    $(this).prop("checked", true).trigger("change");
    return;
  }

  if (e.key === "Escape") {
    e.preventDefault();
    closeAllDropdowns();
    $typeBtn.focus();
    return;
  }

  if (e.key === "Tab") {
    if (!e.shiftKey) {
      if (idx < $radios.length - 1) {
        e.preventDefault();
        $radios.eq(idx + 1).focus();
      } else {
        closeAllDropdowns(); // last → natural Tab moves to Industry btn
      }
    } else {
      if (idx > 0) {
        e.preventDefault();
        $radios.eq(idx - 1).focus();
      } else {
        closeAllDropdowns(); // first → natural Shift+Tab moves to Type btn
      }
    }
  }
});

$industryWrap.find(".works__filter-multi-dropdown").on("keydown", "input[type='checkbox']", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    $(this).prop("checked", !$(this).prop("checked")).trigger("change");
    return;
  }

  if (e.key === "Escape") {
    e.preventDefault();
    closeAllDropdowns();
    $industryBtn.focus();
    return;
  }

  if (e.key !== "Tab") return;
  var $inputs = $industryWrap.find("input");
  var atEnd   = !e.shiftKey && $(this).is($inputs.last());
  var atStart = e.shiftKey  && $(this).is($inputs.first());
  if (atEnd || atStart) closeAllDropdowns();
});

// ── Init: check all industries on load ───────────────────────────────────
$typeRadios.attr("tabindex", "-1");
$industryCheckboxes.prop("checked", true);
$selectAll.prop("checked", true);
$selectAll.siblings("span").text(isZH ? "取消全選" : "Clear All");
