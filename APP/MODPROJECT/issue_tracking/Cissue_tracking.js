Ext.define("TDK.MODPROJECT.issue_tracking.Cissue_tracking", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cissue_tracking",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller issue_tracking");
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
      var issue_tracking     = btn.up("issue_tracking");
      var GRIDissue_tracking = issue_tracking.query("grid[pid=GRIDissue_tracking]")[0];
      GRIDissue_tracking.getStore().reload();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var issue_tracking = btn.up("issue_tracking");
      var popup = Ext.create("TDK.MODPROJECT.issue_tracking.FRMissue_tracking", {});
      popup.issue_tracking = issue_tracking;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
