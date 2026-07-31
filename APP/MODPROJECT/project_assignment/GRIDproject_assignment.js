Ext.define("TDK.MODPROJECT.project_assignment.GRIDproject_assignment", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDproject_assignment",
  reference: "GRIDproject_assignment",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDproject_assignment",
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
          url: vconfig.service_api + "project_assignment/project_assignment",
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
                    var GRIDproject_assignment = xgrid.up("GRIDproject_assignment");
                    GRIDproject_assignment.GRIDproject_assignment_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
          { header: "ID",             dataIndex: "ID",            hidden: true },
          { header: "PROJECT CODE",   dataIndex: "KODE_PROJECT",  width: 130, hidden: true },
          { header: "PROJECT NAME",   dataIndex: "NAMA_PROJECT",  width: 220 },
          { header: "NIK",            dataIndex: "NIK",           width: 110, hidden: true },
          { header: "EMPLOYEE NAME",  dataIndex: "NAMA_EMPLOYEE", width: 200 },
          { header: "ROLE",           dataIndex: "ROLE",          width: 160 },
          { header: "ALLOCATION (%)", dataIndex: "ALLOCATION",    width: 110 },
          { header: "START DATE",     dataIndex: "STARTDATE",     width: 110, renderer: "formatDate" },
          { header: "END DATE",       dataIndex: "ENDDATE",       width: 110, renderer: "formatDate" },
          { header: "STATUS",         dataIndex: "STATUS",        width: 90 },
          { header: "CREATE USER",    dataIndex: "CREATEUSER",    width: 110 },
          { header: "CREATE DATE",    dataIndex: "CREATEDATE",    width: 150, renderer: "formatDate" },
          { header: "UPDATE USER",    dataIndex: "UPDATEUSER",    width: 110 },
          { header: "UPDATE DATE",    dataIndex: "UPDATEDATE",    width: 150, renderer: "formatDate" },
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

  // ======================================================
  // HANDLER AREA
  GRIDproject_assignment_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDproject_assignment = xgrid.up("GRIDproject_assignment");
      var project_assignment     = GRIDproject_assignment.up("project_assignment");

      var popup = Ext.create("TDK.MODPROJECT.project_assignment.FRMproject_assignment", {});
      popup.project_assignment = project_assignment;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({
        method: "read_detail",
        ID: rec.get("ID"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "project_assignment/project_assignment", params, "POST", localStorage.getItem("TDK_JWT"));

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
