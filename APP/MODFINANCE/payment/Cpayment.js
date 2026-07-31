Ext.define("TDK.MODFINANCE.payment.Cpayment", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cpayment",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller payment");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  formatDate: function (value) {
    var text = value === null ? "" : moment(value).format("YYYY-MM-DD");
    return text;
  },

  formatNumber: function (value) {
    return value ? Ext.util.Format.number(value, "0,000") : "0";
  },

  btrefresh_click: function (btn) {
    try {
      var payment     = btn.up("payment");
      var GRIDpayment = payment.query("grid[pid=GRIDpayment]")[0];
      GRIDpayment.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var payment = btn.up("payment");
      var popup = Ext.create("TDK.MODFINANCE.payment.FRMpayment", {});
      popup.payment = payment;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
