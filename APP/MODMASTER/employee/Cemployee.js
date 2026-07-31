Ext.define("TDK.MODMASTER.employee.Cemployee", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cemployee",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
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
      var employee = btn.up("employee");
      var GRIDemployee = employee.query("grid[pid=GRIDemployee]")[0];
      GRIDemployee.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var employee = btn.up("employee");
      var popup = Ext.create("TDK.MODMASTER.employee.FRMemployee", {});
      popup.employee = employee;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
