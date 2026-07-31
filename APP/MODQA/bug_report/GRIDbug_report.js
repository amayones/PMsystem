Ext.define("TDK.MODQA.bug_report.GRIDbug_report", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDbug_report",
  reference: "GRIDbug_report",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDbug_report",
      emptyText: "No Matching Records",
      plugins: ["filterfield"],
      autoScroll: true,
      flex: 1,
      store: {
        autoLoad: true,
        proxy: {
          type: "ajax",
          disableCaching: false,
          noCache: false,
          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
          actionMethods: { read: "POST" },
          url: vconfig.service_api + "bug_report/bug_report",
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
                tooltip: "Edit Bug Report",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    var GRIDbug_report = xgrid.up("GRIDbug_report");
                    GRIDbug_report.GRIDbug_report_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
          { header: "ID", dataIndex: "ID", hidden: true },
          { header: "BUG NO", dataIndex: "BUGNO", width: 110 },
          { header: "BUG DATE", dataIndex: "BUGDATE", width: 110, renderer: "formatDate" },
          { header: "TITLE", dataIndex: "TITLE", width: 220 },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 180 },
          { header: "TASK NO", dataIndex: "TASKNO", width: 110 },
          { header: "PRIORITY", dataIndex: "NAMA_PRIORITY", width: 100 },
          { header: "SEVERITY", dataIndex: "SEVERITY", width: 90 },
          { header: "STATUS", dataIndex: "NAMA_STATUS", width: 110 },
          { header: "REPORTER", dataIndex: "NAMA_REPORTER", width: 150 },
          { header: "TARGET DATE", dataIndex: "TARGETDATE", width: 110, renderer: "formatDate" },
          { header: "ACTUAL DATE", dataIndex: "ACTUALDATE", width: 110, renderer: "formatDate" },
          { header: "CREATE USER", dataIndex: "CREATEUSER", width: 110 },
          { header: "CREATE DATE", dataIndex: "CREATEDATE", width: 150, renderer: "formatDate" },
          { header: "UPDATE USER", dataIndex: "UPDATEUSER", width: 110 },
          { header: "UPDATE DATE", dataIndex: "UPDATEDATE", width: 150, renderer: "formatDate" },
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
            var GRIDbug_report = xgrid.up("GRIDbug_report");
            GRIDbug_report.GRIDbug_report_itemclick(xgrid, null, null, null, null, rec);
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
      },
    },
  ],

  GRIDbug_report_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDbug_report = xgrid.up("GRIDbug_report");
      var bug_report = GRIDbug_report.up("bug_report");

      var popup = Ext.create("TDK.MODQA.bug_report.FRMbug_report", {});
      popup.bug_report = bug_report;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({ method: "read_detail", ID: rec.get("ID") });
      var hasil = COMP.run.getservice(vconfig.service_api + "bug_report/bug_report", params, "POST", localStorage.getItem("TDK_JWT"));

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
