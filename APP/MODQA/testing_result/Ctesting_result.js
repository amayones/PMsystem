Ext.define("TDK.MODQA.testing_result.Ctesting_result", {
  extend: "Ext.app.ViewController",
  alias: "controller.Ctesting_result",

  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },

  renderpage: function () {
    try {
      console.log("renderer controller testing_result");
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
      var testing_result     = btn.up("testing_result");
      var GRIDtesting_result = testing_result.query("grid[pid=GRIDtesting_result]")[0];
      GRIDtesting_result.getStore().reload();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var testing_result = btn.up("testing_result");
      var popup = Ext.create("TDK.MODQA.testing_result.FRMtesting_result", {});
      popup.testing_result = testing_result;
      popup.isEdit = false;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
