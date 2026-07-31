Ext.define("TDK.MODQA.bug_verification.GRIDbug_verification", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDbug_verification",
  reference: "GRIDbug_verification",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDbug_verification",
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
          url: vconfig.service_api + "bug_verification/bug_verification",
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
                tooltip: "Edit Bug Verification",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    var GRIDbug_verification = xgrid.up("GRIDbug_verification");
                    GRIDbug_verification.GRIDbug_verification_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
          { header: "ID", dataIndex: "ID", hidden: true },
          { header: "BUG NO", dataIndex: "BUGNO", width: 110 },
          { header: "BUG TITLE", dataIndex: "BUG_TITLE", width: 220 },
          { header: "SEVERITY", dataIndex: "SEVERITY", width: 90 },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 180 },
          { header: "TASK NO", dataIndex: "TASKNO", width: 110 },
          { header: "VERIFY DATE", dataIndex: "VERIFYDATE", width: 110, renderer: "formatDate" },
          { header: "VERIFIER", dataIndex: "NAMA_VERIFIER", width: 160 },
          { header: "RESULT", dataIndex: "RESULT", width: 80 },
          { header: "STATUS", dataIndex: "NAMA_STATUS", width: 110 },
          { header: "NOTES", dataIndex: "NOTES", flex: 1 },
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
            var GRIDbug_verification = xgrid.up("GRIDbug_verification");
            GRIDbug_verification.GRIDbug_verification_itemclick(xgrid, null, null, null, null, rec);
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
      },
    },
  ],

  GRIDbug_verification_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDbug_verification = xgrid.up("GRIDbug_verification");
      var bug_verification = GRIDbug_verification.up("bug_verification");

      var popup = Ext.create("TDK.MODQA.bug_verification.FRMbug_verification", {});
      popup.bug_verification = bug_verification;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({ method: "read_detail", ID: rec.get("ID") });
      var hasil = COMP.run.getservice(vconfig.service_api + "bug_verification/bug_verification", params, "POST", localStorage.getItem("TDK_JWT"));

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
