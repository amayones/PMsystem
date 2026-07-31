Ext.define("TDK.MODREPORT.payment_report.Cpayment_report", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cpayment_report",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller payment_report");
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

  cbtahun_select: function (combo, record) {
    var tahun = combo.getValue();
    this.applyFilter(combo);

    var payment_report = combo.up("payment_report");
    var btdownload = payment_report.query("button[pid=btdownload]")[0];
    if (btdownload) {
      btdownload.nvdata.TAHUN = tahun;
    }
  },

  applyFilter: function (combo) {
    try {
      var payment_report = combo.up("payment_report");
      var tahun = combo.getValue();

      var GRIDpayment_report = payment_report.query("grid[pid=GRIDpayment_report]")[0];
      var store = GRIDpayment_report.getStore();
      store.getProxy().setExtraParam("TAHUN", tahun || "");
      store.loadPage(1);

      var CHARTpayment_report = payment_report.query("cartesian[pid=CHARTpayment_report]")[0];
      if (CHARTpayment_report) {
        var chartStore = CHARTpayment_report.getStore();
        chartStore.getProxy().setExtraParam("TAHUN", tahun || "");
        chartStore.load();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btrefresh_click: function (btn) {
    try {
      var payment_report = btn.up("payment_report");
      var GRIDpayment_report = payment_report.query("grid[pid=GRIDpayment_report]")[0];
      GRIDpayment_report.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  filter_project: function (PROJECTID) {
    try {
      var payment_report = this.getView();
      var GRIDpayment_report = payment_report.query("grid[pid=GRIDpayment_report]")[0];
      var store = GRIDpayment_report.getStore();
      store.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
      store.loadPage(1);

      var CHARTpayment_report = payment_report.query("cartesian[pid=CHARTpayment_report]")[0];
      if (CHARTpayment_report) {
        var chartStore = CHARTpayment_report.getStore();
        chartStore.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
        chartStore.load();
      }

      var btdownload = payment_report.query("button[pid=btdownload]")[0];
      if (btdownload) {
        btdownload.nvdata.PROJECTID = PROJECTID || "";
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
