Ext.define("TDK.MODQA.test_case.Ctest_case", {
  extend: "Ext.app.ViewController",
  alias: "controller.Ctest_case",

  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },

  renderpage: function () {
    try {
      console.log("renderer controller test_case");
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
      var test_case     = btn.up("test_case");
      var GRIDtest_case = test_case.query("grid[pid=GRIDtest_case]")[0];
      GRIDtest_case.getStore().reload();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var test_case = btn.up("test_case");
      var popup = Ext.create("TDK.MODQA.test_case.FRMtest_case", {});
      popup.test_case = test_case;
      popup.isEdit = false;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
