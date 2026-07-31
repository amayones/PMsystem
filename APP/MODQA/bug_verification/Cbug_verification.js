Ext.define("TDK.MODQA.bug_verification.Cbug_verification", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cbug_verification",

  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },

  renderpage: function () {
    try {
      console.log("renderer controller bug_verification");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  formatDate: function (value) {
    var text = value === null ? "" : moment(value).format("YYYY-MM-DD");
    return text;
  },

  btrefresh_click: function (btn) {
    try {
      var bug_verification = btn.up("bug_verification");
      var GRIDbug_verification = bug_verification.query("grid[pid=GRIDbug_verification]")[0];
      GRIDbug_verification.getStore().reload();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var bug_verification = btn.up("bug_verification");
      var popup = Ext.create("TDK.MODQA.bug_verification.FRMbug_verification", {});
      popup.bug_verification = bug_verification;
      popup.isEdit = false;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
