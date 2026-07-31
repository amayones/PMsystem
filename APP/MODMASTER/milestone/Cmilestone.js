Ext.define("TDK.MODMASTER.milestone.Cmilestone", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cmilestone",
  init: function (view) {
    this.control({});
    this.listen({
      store: {},
    });
    this.var_definition = {};
    this.renderpage();
  },

  renderpage: function () {
    try {
      console.log("renderer controller");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  formatDate: function (value) {
    var text = value === null ? "" : moment(value).format("YYYY-MM-DD HH:mm:ss");
    return text;
  },

  btrefresh_click: function (btn) {
    try {
      var milestone = btn.up("milestone");
      var GRIDmilestone = milestone.query("grid[pid=GRIDmilestone]")[0];
      var store = GRIDmilestone.getStore();
      store.loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var milestone = btn.up("milestone");
      var popup = Ext.create("TDK.MODMASTER.milestone.FRMmilestone", {});
      popup.milestone = milestone;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
