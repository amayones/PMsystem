Ext.define("TDK.MODFINANCE.invoice.GRIDinvoice", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDinvoice",
  reference: "GRIDinvoice",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDinvoice",
      emptyText: "No Matching Records",
      plugins: ["filterfield"],
      autoScroll: true,
      flex: 1,
      store: {
        autoLoad: true,
        remoteSort: true,
        remoteFilter: true,
        pageSize: 20,
        proxy: {
          type: "ajax",
          disableCaching: false,
          noCache: false,
          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
          actionMethods: { read: "POST" },
          url: vconfig.service_api + "invoice/invoice",
          extraParams: { method: "read_data" },
          reader: { type: "json", rootProperty: "Rows", totalProperty: "TotalRows", successProperty: "success" },
        },
      },
      viewConfig: { enableTextSelection: true },
      columns: {
        defaults: { sortable: true, filter: { xtype: "textfield" } },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          {
            xtype: "actioncolumn",
            width: 35,
            align: "center",
            menuDisabled: true,
            stopSelection: false,
            sortable: false,
            filter: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/grid.png",
                tooltip: "Edit Invoice",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    var GRIDinvoice = xgrid.up("GRIDinvoice");
                    GRIDinvoice.GRIDinvoice_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
          { header: "ID",           dataIndex: "ID",            hidden: true },
          { header: "INVOICE NO",   dataIndex: "INVOICE_NO",    width: 140 },
          { header: "PROJECT",      dataIndex: "NAMA_PROJECT",  width: 220 },
          { header: "INVOICE DATE", dataIndex: "INVOICE_DATE",  width: 120, renderer: "formatDate" },
          { header: "DUE DATE",     dataIndex: "DUE_DATE",      width: 120, renderer: "formatDate" },
          { header: "AMOUNT",       dataIndex: "AMOUNT",        width: 150, align: "right", renderer: "formatNumber" },
          { header: "PAID",         dataIndex: "PAID_AMOUNT",   width: 150, align: "right", renderer: "formatNumber" },
          { header: "OUTSTANDING",  dataIndex: "OUTSTANDING",   width: 150, align: "right", renderer: "formatNumber" },
          { header: "STATUS",       dataIndex: "NAMA_STATUS",   width: 110 },
          { header: "DESCRIPTION",  dataIndex: "DESCRIPTION",   flex: 1 },
          { header: "CREATE USER",  dataIndex: "CREATEUSER",    width: 110 },
          { header: "CREATE DATE",  dataIndex: "CREATEDATE",    width: 150, renderer: "formatDate" },
        ],
      },
      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Displaying topics {0} - {1} of {2}",
        emptyMsg: "No topics to display",
      },
      listeners: {
        itemdblclick: function (xgrid, rec) {
          try {
            var GRIDinvoice = xgrid.up("GRIDinvoice");
            GRIDinvoice.GRIDinvoice_itemclick(xgrid, null, null, null, null, rec);
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
      },
    },
  ],

  GRIDinvoice_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDinvoice = xgrid.up("GRIDinvoice");
      var invoice     = GRIDinvoice.up("invoice");

      var popup = Ext.create("TDK.MODFINANCE.invoice.FRMinvoice", {});
      popup.invoice = invoice;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({
        method: "read_detail",
        ID: rec.get("ID"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "invoice/invoice", params, "POST", localStorage.getItem("TDK_JWT"));

      hasil.then(function (content) {
        var val = Ext.decode(content, true);

        if (val.success === "true") {
          FRM.getForm().setValues(val.vheader);
          popup.show();
          popup.highlight_selected(val.vheader);
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      });
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
