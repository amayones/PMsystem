Ext.define("TDK.MODQA.test_case.GRIDtest_case", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDtest_case",
  reference: "GRIDtest_case",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDtest_case",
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
          url: vconfig.service_api + "test_case/test_case",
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
                tooltip: "Edit Test Case",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    var GRIDtest_case = xgrid.up("GRIDtest_case");
                    GRIDtest_case.GRIDtest_case_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
          { header: "ID", dataIndex: "ID", hidden: true },
          { header: "TEST NO", dataIndex: "TESTNO", width: 110 },
          { header: "TEST NAME", dataIndex: "TESTNAME", width: 200 },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 180 },
          { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 150 },
          { header: "ACTIVITY", dataIndex: "ACTIVITY", width: 180 },
          { header: "TASK", dataIndex: "TASKNAME", width: 180 },
          { header: "PRIORITY", dataIndex: "NAMA_PRIORITY", width: 100 },
          { header: "STATUS", dataIndex: "NAMA_STATUS", width: 110 },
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
            var GRIDtest_case = xgrid.up("GRIDtest_case");
            GRIDtest_case.GRIDtest_case_itemclick(xgrid, null, null, null, null, rec);
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
      },
    },
  ],

  GRIDtest_case_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDtest_case = xgrid.up("GRIDtest_case");
      var test_case = GRIDtest_case.up("test_case");

      var popup = Ext.create("TDK.MODQA.test_case.FRMtest_case", {});
      popup.test_case = test_case;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({ method: "read_detail", ID: rec.get("ID") });
      var hasil = COMP.run.getservice(vconfig.service_api + "test_case/test_case", params, "POST", localStorage.getItem("TDK_JWT"));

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
