$(function () {
  const $form = $("#regForm");
  const $steps = $form.find(".step");
  let current = 0;
  const value = name => $.trim($form.find(`[name="${name}"]`).val());

  // One list of checks for each step
  const checks = [
    () => [
      [/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(value("name")), "Enter a valid name."],
      [/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email")), "Enter a valid email."],
      [/^[6-9]\d{9}$/.test(value("phone")), "Enter a valid 10-digit mobile number."],
      [value("dob") !== "", "Select your date of birth."]
    ],
    () => [
      [/^[1-4][A-Za-z]{2}\d{2}[A-Za-z]{2}\d{3}$/.test(value("usn")), "Enter a valid USN."],
      [value("branch") !== "", "Select your branch."],
      [value("semester") !== "", "Select your semester."]
    ],
    () => [
      [value("address") !== "", "Enter your address."],
      [$form.find("[name=agree]").is(":checked"), "Please tick the confirmation box."]
    ]
  ];

  function showErrors(list) {
    $("#errors").empty();
    $.each(list, (i, msg) => $("<div>").text(msg).appendTo("#errors"));
  }
  const validate = step => checks[step]().filter(c => !c[0]).map(c => c[1]);

  function goTo(step) {
    current = step;
    $steps.prop("hidden", true).eq(step).prop("hidden", false);
    $(".steps li").removeClass("on").slice(0, step + 1).addClass("on");
    $("#back").prop("hidden", step === 0);
    $("#next").prop("hidden", step === 2);
    $("#send").prop("hidden", step !== 2);
    showErrors([]);
  }

  $("#next").on("click", function () {
    const errors = validate(current);
    if (errors.length) return showErrors(errors);
    goTo(current + 1);
  });
  $("#back").on("click", () => goTo(current - 1));

  $form.on("submit", function (e) {
    e.preventDefault();
    // Enter key on an earlier step moves forward instead of submitting
    if (current < 2) return $("#next").trigger("click");
    const errors = validate(2);
    showErrors(errors);
    if (errors.length) return;
    $("#send").prop("disabled", true);
    $.ajax({ url: $form.attr("action"), method: "POST", data: $form.serialize(), dataType: "json" })
      .done(function (res) {
        $("#details").empty();
        $.each(res.data, function (label, val) {
          $("<tr>").append($("<th scope='row'>").text(label), $("<td>").text(val)).appendTo("#details");
        });
        $("#regInfo").text(`No. ${res.id} | ${res.time}`);
        $("#formCard").hide();
        $("#result").prop("hidden", false).hide().fadeIn();
      })
      .fail(function (xhr) {
        showErrors(xhr.responseJSON?.errors || ["Could not reach the server. Please try again."]);
      })
      .always(() => $("#send").prop("disabled", false));
  });

  // Hide old error messages once the user starts correcting them
  $form.on("input change", () => showErrors([]));

  $("#print").on("click", () => window.print());
  $("#again").on("click", function () {
    $form[0].reset();
    goTo(0);
    $("#result").prop("hidden", true);
    $("#formCard").show();
  });
});
