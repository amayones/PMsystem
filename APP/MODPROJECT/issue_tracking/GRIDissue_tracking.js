Ext.define("TDK.MODPROJECT.issue_tracking.GRIDissue_tracking", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDissue_tracking",
  reference: "GRIDissue_tracking",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDissue_tracking",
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
          url: vconfig.service_api + "issue_tracking/issue_tracking",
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
                tooltip: "Edit Issue",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    var GRIDissue_tracking = xgrid.up("GRIDissue_tracking");
                    GRIDissue_tracking.GRIDissue_tracking_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
          { header: "ID", dataIndex: "ID", hidden: true },
          { header: "ISSUE NO", dataIndex: "ISSUENO", width: 140 },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 200 },
          { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 160 },
          { header: "ACTIVITY", dataIndex: "ACTIVITY", width: 200 },
          { header: "ISSUE DATE", dataIndex: "ISSUEDATE", width: 110, renderer: "formatDate" },
          { header: "TITLE", dataIndex: "TITLE", width: 110 },
          { header: "PRIORITY", dataIndex: "NAMA_PRIORITY", width: 110 },
          { header: "SEVERITY", dataIndex: "SEVERITY", width: 100 },
          { header: "STATUS", dataIndex: "NAMA_STATUS", width: 120 },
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
            var GRIDissue_tracking = xgrid.up("GRIDissue_tracking");
            GRIDissue_tracking.GRIDissue_tracking_itemclick(xgrid, null, null, null, null, rec);
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
      },
    },
  ],

  GRIDissue_tracking_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDissue_tracking = xgrid.up("GRIDissue_tracking");
      var issue_tracking = GRIDissue_tracking.up("issue_tracking");

      var popup = Ext.create("TDK.MODPROJECT.issue_tracking.FRMissue_tracking", {});
      popup.issue_tracking = issue_tracking;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({
        method: "read_detail",
        ID: rec.get("ID"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "issue_tracking/issue_tracking", params, "POST", localStorage.getItem("TDK_JWT"));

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
