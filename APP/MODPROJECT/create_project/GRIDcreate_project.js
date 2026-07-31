Ext.define("TDK.MODPROJECT.create_project.GRIDcreate_project", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDcreate_project",
  reference: "GRIDcreate_project",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDcreate_project",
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
          url: vconfig.service_api + "create_project/create_project",
          extraParams: { method: "read_data" },
          reader: {
            type: "json",
            rootProperty: "Rows",
            totalProperty: "TotalRows",
            successProperty: "success",
          },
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
                tooltip: "Project Detail",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    var GRIDcreate_project = xgrid.up("GRIDcreate_project");
                    GRIDcreate_project.GRIDcreate_project_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
          { header: "ID", dataIndex: "ID", hidden: true },
          { header: "PROJECT CODE", dataIndex: "KODE", width: 120, hidden: true },
          { header: "PROJECT NAME", dataIndex: "NAMA_PROJECT", width: 250 },
          { header: "CLIENT", dataIndex: "NAMA_CLIENT", width: 200 },
          { header: "COMPANY", dataIndex: "NAMA_COMPANY", width: 200 },
          { header: "PROJECT TYPE", dataIndex: "NAMA_PROJECTTYPE", width: 160 },
          { header: "PRIORITY", dataIndex: "NAMA_PRIORITY", width: 120 },
          { header: "STATUS", dataIndex: "NAMA_STATUS", width: 140 },
          { header: "PROJECT MANAGER", dataIndex: "NAMA_PM", width: 200 },
          { header: "START DATE", dataIndex: "START_DATE", width: 110, renderer: "formatDate" },
          { header: "END DATE", dataIndex: "END_DATE", width: 110, renderer: "formatDate" },
          { header: "ACTIVE", dataIndex: "ISACTIVE", width: 80 },
          { header: "CREATE USER", dataIndex: "CREATEUSER", width: 120 },
          { header: "CREATE DATE", dataIndex: "CREATEDATE", width: 150, renderer: "formatDate" },
          { header: "UPDATE USER", dataIndex: "UPDATEUSER", width: 120 },
          { header: "UPDATE DATE", dataIndex: "UPDATEDATE", width: 150, renderer: "formatDate" },
        ],
      },
      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Displaying topics {0} - {1} of {2}",
        emptyMsg: "No topics to display",
      },
    },
  ],

  // ====================================================
  // HANDLER AREA
  GRIDcreate_project_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDcreate_project = xgrid.up("GRIDcreate_project");

      var popup = Ext.create("TDK.MODPROJECT.create_project.FRMcreate_project", {});
      popup.create_project = GRIDcreate_project;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({
        method: "read_detail",
        ID: rec.get("ID"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "create_project/create_project", params, "POST", localStorage.getItem("TDK_JWT"));

      hasil.then(function (content) {
        var val = Ext.decode(content, true);

        if (val.success === "true") {
          FRM.getForm().setValues(val.vheader);
          popup.show();
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      });
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
