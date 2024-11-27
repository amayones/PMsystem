var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.settlement.FRMview_approval", {
  extend: "Ext.window.Window",
  alias: "widget.FRMview_approval",
  reference: "FRMview_approval",
  modal: true,
  title: "View Approval",
  closeAction: "destroy",
  centered: true,
  //y: -110,
  width: mainpanel.getWidth() * 0.85,
  height: mainpanel.getHeight() * 0.65,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  bodyBorder: false,
  items: [
    {
      xtype: "grid",
      pid: "GRIDview_approval",
      emptyText: "No Matching Records",
      plugins: ["filterfield"],
      flex: 1,
      store: {
        autoLoad: true,
        remoteSort: false,
        remoteFilter: false,
        pageSize: 0,
        fields: [
          { name: "SETLE_NUMBER", type: "string" },
          { name: "PRDEPTCODE", type: "string" },
          { name: "PRDATE", type: "string" },
          { name: "APPROVAL_USER", type: "string" },
          { name: "APBY_USER", type: "string" },
          { name: "PR_INFO", type: "string" },
          { name: "KOLOM", type: "string" },
          { name: "APBY_DATE", type: "string" },
          { name: "APPROVAL_DATE", type: "string" },
          { name: "REF_USER", type: "string" },
          { name: "REF_NAME", type: "string" },
        ],
        proxy: {
          type: "ajax",
          disableCaching: false,
          noCache: false,
          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
          actionMethods: { read: "POST" },
          url: vconfig.service_api + "settlement/settlements",
          dataType: "json",
          reader: {
            type: "json",
            rootProperty: "Rows",
            totalProperty: "TotalRows",
            successProperty: "success",
          },
        },
        listeners: {
          beforeload: function (store, operation, eOpts) {
            try {
              operation.setParams({
                method: "read_view_approval",
                vdata: Ext.encode(store.nvdata),
              });
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
      },
      viewConfig: {
        enableTextSelection: true,
      },
      columns: {
        defaults: {
          sortable: true,
          menuDisabled: true,
          filter: { xtype: "textfield" },
        },
        items: [
          { header: "MODUL APPROVAL", dataIndex: "KATEGORI", width: 140 },
          { header: "SETTLE NUMBER", dataIndex: "SETLE_NUMBER", width: 100 },
          { header: "PRDATE", dataIndex: "PRDATE", width: 90 },
          { header: "DEPTCODE", dataIndex: "PRDEPTCODE", width: 80 },
          { header: "KOLOM", dataIndex: "KOLOM", width: 60 },
          { header: "APPROVAL USER", dataIndex: "APPROVAL_USER", width: 140 },
          {
            header: "APPROVAL DATE",
            dataIndex: "APPROVAL_DATE",
            width: 140,
            renderer: function (value) {
              return value ? moment(value).format("YYYY-MM-DD HH:mm:ss") : "";
            },
          },
          { header: "REF USER", dataIndex: "REF_USER", width: 80 },
          { header: "REF NAME", dataIndex: "REF_NAME", flex: 1 },
        ],
      },
    },
  ],
});
