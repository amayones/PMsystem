Ext.define("TDK.MODQA.bug_report.Cbug_report", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cbug_report",

  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },

  renderpage: function () {
    try {
      console.log("renderer controller bug_report");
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
      var bug_report     = btn.up("bug_report");
      var GRIDbug_report = bug_report.query("grid[pid=GRIDbug_report]")[0];
      GRIDbug_report.getStore().reload();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var bug_report = btn.up("bug_report");
      var popup = Ext.create("TDK.MODQA.bug_report.FRMbug_report", {});
      popup.bug_report = bug_report;
      popup.isEdit = false;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
