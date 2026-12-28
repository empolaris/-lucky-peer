$(function () {
  //
  //各項目をクリックしたら、モーダルウィンドウを表示する
  //
  //jQuery
  $("#content")
    .find("a")
    .on("click", function (event) {
      event.preventDefault();
      $("body").addClass("modal-open");
      $("#modal").addClass("open").removeClass("close");
    });

  //
  //モーダルウィンドウの×（閉じる）ボタンを押したらモーダルウィンドウを閉じる
  //
  //jQuery
  $("#modal-close").on("click", function () {
    $("body").removeClass("modal-open");
    $("#modal").removeClass("open").addClass("close");
  });

  //
  //オーバーレイを押しても閉じる
  //
  //jQuery
  $("#modal").on("click", function (event) {
    if (!event.target.closest("#modal-main")) {
      $("body").removeClass("modal-open");
      $("#modal").removeClass("open").addClass("close");
    }
  });
});
