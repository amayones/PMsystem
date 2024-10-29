var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.mdepartment.FRMdept_userlist", {
  extend: "Ext.window.Window",
  alias: "widget.FRMdept_userlist",
  reference: "FRMdept_userlist",
  title: "Pilih User Approval",
  modal: true,
  closeAction: "destroy",
  centered: true,
  //y: -110,
  //bodyPadding: "5 5 5 5",
  width: mainpanel.getWidth() * 0.5,
  height: mainpanel.getHeight() * 0.5,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  border: false,
  frame: false,
  items: [
    {
      xtype: "grid",
      pid: "GRIDdept_userlist",
      emptyText: "No Matching Records",
      autoScroll: true,
      flex: 1,
      store: {
        autoLoad: true,
        remoteSort: false,
        remoteFilter: false,
        pageSize: 0,
        fields: [
          { name: "USERLOGIN", type: "string" },
          { name: "USERNAME", type: "string" },
          { name: "USERGROUP", type: "string" },
          { name: "USERACTIVE", type: "string" },
        ],
        proxy: {
          type: "ajax",
          disableCaching: false,
          noCache: false,
          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
          actionMethods: { read: "POST" },
          url: vconfig.service_api + "mdepartment/mdepartments",
          extraParams: {
            method: "list_userapproval",
          },
          reader: {
            type: "json",
            rootProperty: "Rows",
            totalProperty: "TotalRows",
            successProperty: "success",
          },
        },
        listeners: {
          beforeload: function (store, operation, eopts) {
            try {
              operation.setParams({
                method: "list_userapproval",
              });
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
      },
      plugins: ["filterfield"],
      viewConfig: {
        enableTextSelection: true,
      },
      columns: {
        default: {
          width: 70,
          sortable: true,
        },
        items: [
          //
          { xtype: "rownumberer" },
          { text: "USER LOGIN", dataIndex: "USERLOGIN", width: 100, filter: { xtype: "textfield" } },
          { text: "USER NAME", dataIndex: "USERNAME", flex: 1, filter: { xtype: "textfield" } },
          { text: "GROUP", dataIndex: "USERGROUP", width: 100, filter: { xtype: "textfield" } },
          { text: "ACTIVE", dataIndex: "USERACTIVE", width: 75, filter: { xtype: "textfield" } },
        ],
      },
    },
  ],
});
