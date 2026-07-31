Ext.define("TDK.MODADMIN.priority.Cpriority", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cpriority",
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
      var priority = btn.up("priority");
      var GRIDpriority = priority.query("grid[pid=GRIDpriority]")[0];
      var store = GRIDpriority.getStore();

      store.loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var priority = btn.up("priority");
      var popup = Ext.create("TDK.MODADMIN.priority.FRMpriority", {});
      popup.priority = priority;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
