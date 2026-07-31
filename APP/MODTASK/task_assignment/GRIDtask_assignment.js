Ext.define("TDK.MODTASK.task_assignment.GRIDtask_assignment", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDtask_assignment",
  reference: "GRIDtask_assignment",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDtask_assignment",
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
          url: vconfig.service_api + "task_assignment/task_assignment",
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
                tooltip: "Edit Assignment",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    var GRIDtask_assignment = xgrid.up("GRIDtask_assignment");
                    GRIDtask_assignment.GRIDtask_assignment_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
          { header: "ID", dataIndex: "ID", hidden: true },
          { header: "TASK NO", dataIndex: "TASKNO", width: 130 },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 200 },
          { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 150 },
          { header: "ACTIVITY", dataIndex: "ACTIVITY", width: 180 },
          { header: "TASK NAME", dataIndex: "TASKNAME", width: 200 },
          { header: "STATUS", dataIndex: "NAMA_STATUS", width: 120 },
          { header: "EMPLOYEE", dataIndex: "NAMA_EMPLOYEE", width: 180 },
          { header: "NIK", dataIndex: "NIK", width: 100 },
          { header: "ROLE", dataIndex: "ROLE", width: 150 },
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
            var GRIDtask_assignment = xgrid.up("GRIDtask_assignment");
            GRIDtask_assignment.GRIDtask_assignment_itemclick(xgrid, null, null, null, null, rec);
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
      },
    },
  ],

  GRIDtask_assignment_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDtask_assignment = xgrid.up("GRIDtask_assignment");
      var task_assignment = GRIDtask_assignment.up("task_assignment");

      var popup = Ext.create("TDK.MODTASK.task_assignment.FRMtask_assignment", {});
      popup.task_assignment = task_assignment;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({
        method: "read_detail",
        ID: rec.get("ID"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "task_assignment/task_assignment", params, "POST", localStorage.getItem("TDK_JWT"));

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
