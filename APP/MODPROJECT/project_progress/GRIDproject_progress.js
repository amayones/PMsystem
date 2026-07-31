Ext.define("TDK.MODPROJECT.project_progress.GRIDproject_progress", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDproject_progress",
  reference: "GRIDproject_progress",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDproject_progress",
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
          url: vconfig.service_api + "project_progress/project_progress",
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
                tooltip: "Update Progress",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    var GRIDproject_progress = xgrid.up("GRIDproject_progress");
                    GRIDproject_progress.GRIDproject_progress_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
          { header: "ID", dataIndex: "ID", hidden: true },
          { header: "PROJECT CODE", dataIndex: "KODE_PROJECT", width: 130, hidden: true },
          { header: "PROJECT NAME", dataIndex: "NAMA_PROJECT", width: 200 },
          { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 160 },
          { header: "ACTIVITY", dataIndex: "ACTIVITY", width: 200 },
          { header: "PLANNED START", dataIndex: "PLANNEDSTARTDATE", width: 120, renderer: "formatDate" },
          { header: "PLANNED END", dataIndex: "PLANNEDENDDATE", width: 120, renderer: "formatDate" },
          { header: "ACTUAL START", dataIndex: "ACTUALSTARTDATE", width: 120, renderer: "formatDate" },
          { header: "ACTUAL END", dataIndex: "ACTUALENDDATE", width: 120, renderer: "formatDate" },
          { header: "PROGRESS DATE", dataIndex: "PROGRESSDATE", width: 120, renderer: "formatDate" },
          {
            header: "PROGRESS (%)",
            dataIndex: "PROGRESS",
            width: 100,
            renderer: function (val) {
              return val !== null && val !== undefined ? val + "%" : "0%";
            },
          },
          { header: "STATUS", dataIndex: "NAMA_STATUS", width: 130 },
          { header: "REMARK", dataIndex: "REMARK", flex: 1 },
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
            var GRIDproject_progress = xgrid.up("GRIDproject_progress");
            GRIDproject_progress.GRIDproject_progress_itemclick(xgrid, null, null, null, null, rec);
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
      },
    },
  ],

  GRIDproject_progress_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDproject_progress = xgrid.up("GRIDproject_progress");
      var project_progress = GRIDproject_progress.up("project_progress");

      var popup = Ext.create("TDK.MODPROJECT.project_progress.FRMproject_progress", {});
      popup.project_progress = project_progress;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({
        method: "read_detail",
        ID: rec.get("ID"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "project_progress/project_progress", params, "POST", localStorage.getItem("TDK_JWT"));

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
