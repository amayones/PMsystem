Ext.define("TDK.MODQA.testing_result.GRIDtesting_result", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDtesting_result",
  reference: "GRIDtesting_result",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDtesting_result",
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
          url: vconfig.service_api + "testing_result/testing_result",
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
                tooltip: "Edit Testing Result",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    var GRIDtesting_result = xgrid.up("GRIDtesting_result");
                    GRIDtesting_result.GRIDtesting_result_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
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
          { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 140 },
          { header: "TASK NO", dataIndex: "TASKNO", width: 110 },
          { header: "TEST DATE", dataIndex: "TESTDATE", width: 110, renderer: "formatDate" },
          { header: "TESTER", dataIndex: "NAMA_TESTER", width: 160 },
          { header: "RESULT", dataIndex: "RESULT", width: 80 },
          { header: "ACTUAL RESULT", dataIndex: "ACTUALRESULT", flex: 1 },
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
            var GRIDtesting_result = xgrid.up("GRIDtesting_result");
            GRIDtesting_result.GRIDtesting_result_itemclick(xgrid, null, null, null, null, rec);
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
      },
    },
  ],

  GRIDtesting_result_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDtesting_result = xgrid.up("GRIDtesting_result");
      var testing_result = GRIDtesting_result.up("testing_result");

      var popup = Ext.create("TDK.MODQA.testing_result.FRMtesting_result", {});
      popup.testing_result = testing_result;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({ method: "read_detail", ID: rec.get("ID") });
      var hasil = COMP.run.getservice(vconfig.service_api + "testing_result/testing_result", params, "POST", localStorage.getItem("TDK_JWT"));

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
