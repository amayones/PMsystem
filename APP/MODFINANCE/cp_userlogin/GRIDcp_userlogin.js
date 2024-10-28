Ext.define("TDK.MODFINANCE.cp_userlogin.GRIDcp_userlogin", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDcp_userlogin",
  reference: "GRIDcp_userlogin",
  frame: false,
  border: false,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDcp_userlogin",
      emptyText: "No Matching Records",
      autoScroll: true,
      border: false,
      frame: false,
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
          url: vconfig.service_api + "cp_userlogin/cp_userlogins",
          extraParams: {
            method: "read_data",
          },
          reader: {
            type: "json",
            rootProperty: "Rows",
            totalProperty: "TotalRows",
            successProperty: "success",
          },
        },
      },

      plugins: ["filterfield"],
      viewConfig: {
        enableTextSelection: true,
      },
      columns: [
        { xtype: "rownumberer", width: 50 },
        {
          xtype: "actioncolumn",
          width: 35,
          align: "center",
          menuDisabled: true,
          sortable: false,
          items: [
            {
              icon: vconfig.getstyle + "icon/grid.png",
              handler: "btrow_itemclick",
              tooltip: "Data Details",
            },
          ],
        },
        { sortable: true, width: 50, filter: { xtype: "textfield" }, header: "ID", dataIndex: "USERID", hidden: true },
        { sortable: true, width: 110, filter: { xtype: "textfield" }, header: "GROUP", dataIndex: "USERGROUP" },
        { sortable: true, width: 100, filter: { xtype: "textfield" }, header: "USERLOGIN", dataIndex: "USERLOGIN" },
        { sortable: true, width: 200, filter: { xtype: "textfield" }, header: "NAME", dataIndex: "USERNAME" },
        { sortable: true, width: 80, filter: { xtype: "textfield" }, header: "DEPTCODE", dataIndex: "DEPTCODE" },
        { sortable: true, width: 200, filter: { xtype: "textfield" }, header: "DEPARTMENT", dataIndex: "DEPTNAME" },
        { sortable: true, width: 200, filter: { xtype: "textfield" }, header: "EMAIL", dataIndex: "USEREMAIL" },
        { sortable: true, width: 65, filter: { xtype: "textfield" }, header: "AKTIF", dataIndex: "USERACTIVE" },
      ],
      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Displaying topics {0} - {1} of {2}",
        emptyMsg: "No topics to display",
      },
    },
  ],
  dockedItems: [
    {
      xtype: "toolbar",
      height: 30,
      dock: "top",
      items: [
        "-", //
        { xtype: "tbspacer", width: 5 },
        { xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
        "->",
        {
          xtype: "button_download",
          pid: "btdownload",
          nvdata: {
            modelpath: "cp_userlogin/cp_userlogin",
            method: "download_file",
            title: "Download User Login",
            grid_pid: "GRIDcp_userlogin",
          },
        },
      ],
      // other options....
    },
  ],
});
