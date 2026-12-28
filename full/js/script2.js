$(function () {
  var modal = $("#modal");
  var modalPhoto = $("#modal-photo").find("img");
  var modalMain = $("#modal-main");
  var items = $("#content").find("li");
  var currentIndex = -1;

  $("#content").find("a").on("click", function (event) {
    event.preventDefault();
    currentIndex = items.index($(this).closest("li"));
    updateModalContent();
    modalPhoto.imagesLoaded(function () {
      $("body").addClass("modal-open");
      modal.addClass("open").removeClass("close");
    });
  });

  function updateModalContent() {
    if (currentIndex >= 0 && currentIndex < items.length) {
      var clickedItem = $(items[currentIndex]);
      var imgSrc = clickedItem.find("a").attr("href");
      var textContent = clickedItem.find(".modal-text-content").html(); // 获取复杂的 HTML 内容
  
      // 更新模态框图片
      modalPhoto.attr("src", imgSrc);
  
      // 删除旧文字
      modalMain.find(".modal-text").remove();
  
      // 添加新文字
      if (textContent) {
        var textElement = $("<div>")
          .addClass("modal-text")
          .html(textContent); // 设置复杂的 HTML 内容
        $("#modal-photo").append(textElement);
      }
    }
  }

  function closeModal() {
    $("body").removeClass("modal-open");
    modal.removeClass("open").addClass("close");
  }

  function showNext() {
    if (currentIndex < items.length - 1) {
      currentIndex++;
      updateModalContent();
    }
  }

  function showPrev() {
    if (currentIndex > 0) {
      currentIndex--;
      updateModalContent();
    }
  }

  $(document).on("keydown", function (event) {
    if (modal.hasClass("open")) {
      if (event.key === "ArrowRight") {
        showNext();
      } else if (event.key === "ArrowLeft") {
        showPrev();
      } else if (event.key === "Escape") {
        closeModal();
      }
    }
  });

  $("#modal-next").on("click", showNext);
  $("#modal-prev").on("click", showPrev);
  $("#modal-close").on("click", closeModal);

  $("#modal").on("click", function (event) {
    if (!event.target.closest("#modal-main")) {
      closeModal();
    }
  });
});