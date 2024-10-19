var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.rpt_outstanding.FRMrpt_outstanding_history", {
  extend: "Ext.window.Window",
  alias: "widget.FRMrpt_outstanding_history",
  reference: "FRMrpt_outstanding_history",
  modal: true,
  title: "Document History",
  closeAction: "hide",
  centered: true,
  autoScroll: true,
  controller: "Crpt_outstanding",
  //y: -110,
  width: mainpanel.getWidth() * 0.95,
  height: mainpanel.getHeight() * 0.95,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      layout: { type: "hbox", pack: "start", align: "stretch" },
      border: false,
      frame: false,
      fieldDefaults: {
        labelAlign: "right",
        labelWidth: 100,
        margin: "5 10 0 0",
      },
      items: [
        //
      ],
    },
  ],
  dockedItems: [
    //
  ],
  listeners: {
    afterlayout: function (cmp) {
      try {
        //
      } catch (ex) {
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
  },
});
