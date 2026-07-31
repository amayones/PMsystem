Ext.define("TDK.MODFINANCE.invoice.Cinvoice", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cinvoice",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller invoice");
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
      var invoice     = btn.up("invoice");
      var GRIDinvoice = invoice.query("grid[pid=GRIDinvoice]")[0];
      GRIDinvoice.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var invoice = btn.up("invoice");
      var popup = Ext.create("TDK.MODFINANCE.invoice.FRMinvoice", {});
      popup.invoice = invoice;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
