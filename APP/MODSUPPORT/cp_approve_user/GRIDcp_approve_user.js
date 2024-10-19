Ext.define("TDK.MODSUPPORT.cp_approve_user.GRIDcp_approve_user", {
    extend: "Ext.form.Panel",
    alias: "widget.GRIDcp_approve_user",
    reference: "GRIDcp_approve_user",
    frame: false,
    border: false,
    layout: { type: "vbox", pack: "start", align: "stretch" },
    requires: [],
    items: [
      {
        xtype: "grid",
        pid: "GRIDcp_approve_user",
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
            url: vconfig.service_api + "cp_approve_user/cp_approve_users",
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
  
        plugins: ["filterfield","gridexporter"],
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
                handler: "btdetail_rows_click",
                tooltip: "Detail Data",
              },
            ],
          },
          { sortable: true, width: 100, filter: { xtype: "textfield" }, header: "LOGIN", dataIndex: "USERLOGIN" },
          { sortable: true, width: 250, filter: { xtype: "textfield" }, header: "NAME", dataIndex: "USERNAME" },
          { sortable: true, width: 100, filter: { xtype: "textfield" }, header: "GROUP", dataIndex: "USERGROUP" },
          { sortable: true, width: 250, filter: { xtype: "textfield" }, header: "EMAIL", dataIndex: "USEREMAIL" },
          { sortable: true, width: 250, filter: { xtype: "textfield" }, header: "DEPT", dataIndex: "USERDEPT" },
          { sortable: true, width: 65, filter: { xtype: "textfield" }, header: "ACTIVE", dataIndex: "USERACTIVE" },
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
              modelpath: "cp_approve_user/cp_approve_user",
              method: "download_file",
              title: "Download Approve By User",
              grid_pid: "GRIDcp_approve_user",
            },
          },
        ],
        // other options....
      },
    ],
  });
  