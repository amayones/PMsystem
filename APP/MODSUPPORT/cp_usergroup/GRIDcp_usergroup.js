Ext.define("TDK.MODSUPPORT.cp_usergroup.GRIDcp_usergroup", {
    extend: "Ext.form.Panel",
    alias: "widget.GRIDcp_usergroup",
    reference: "GRIDcp_usergroup",
    frame: false,
    border: false,
    layout: { type: "vbox", pack: "start", align: "stretch" },
    requires: [],
    items: [
      {
        xtype: "grid",
        pid: "GRIDcp_usergroup",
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
            url: vconfig.service_api + "cp_usergroup/cp_usergroups",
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
          
          { sortable: true, width: 110, filter: { xtype: "textfield" }, header: "GROUP NAME", dataIndex: "GROUPNAME" },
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
          "->",
          {
            xtype: "button_download",
            pid: "btdownload",
            nvdata: {
              modelpath: "cp_usergroup/cp_usergroup",
              method: "download_file",
              title: "Download Group User",
              grid_pid: "GRIDcp_usergroup",
            },
          },
        ],
        // other options....
      },
    ],
  });
  