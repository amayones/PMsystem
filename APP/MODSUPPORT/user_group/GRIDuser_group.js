Ext.define("TDK.MODSUPPORT.user_group.GRIDuser_group", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDuser_group",
  reference: "GRIDuser_group",
  frame: false,
  border: false,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "container",
      layout: { type: "hbox", pack: "start", align: "stretch" },
      flex: 1,
      items: [
        {
          xtype: "grid",
          pid: "GRIDuser_group",
          emptyText: "No Matching Records",
          autoScroll: true,
          border: true,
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
              url: vconfig.service_api + "user_group/user_groups",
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
            { xtype: "rownumberer", width: 35 },
            { sortable: true, width: 110, filter: { xtype: "textfield" }, header: "GROUP USER", dataIndex: "DEFCODE", flex: 1 },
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
                  icon: vconfig.getstyle + "icon/delete.ico",
                  handler: function (grid, rowIndex, colIndex, item, e, record) {
                    try {
                      var GRIDuser_group = grid.up("GRIDuser_group");
                      GRIDuser_group.handler_btdelete_click(grid, record);
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                  tooltip: "Delete Group User",
                },
              ],
            },
          ],
          bbar: {
            xtype: "pagingtoolbar",
            displayInfo: true,
            displayMsg: "Displaying topics {0} - {1} of {2}",
            emptyMsg: "No topics to display",
          },
          items: [],
          dockedItems: [
            {
              xtype: "toolbar",
              height: 30,
              dock: "top",
              items: [
                "-", //
                { xtype: "tbspacer", width: 5 },
                {
                  xtype: "button",
                  text: "Create New Group",
                  pid: "btaddgroup",
                  icon: vconfig.getstyle + "icon/new.ico",
                  tooltip: "Pembuatan Group Baru",
                  handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                    try {
                      var GRIDuser_group = xgrid.up("GRIDuser_group");
                      GRIDuser_group.GRIDuser_group_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                },
                "->",
              ],
              // other options....
            },
          ],
          listeners: {
            itemclick: function (grid, record) {
              var panel = grid.up("GRIDuser_group");
              panel.handler_group_click(grid, record);
            },
          },
        },

        // treepanel
        {
          xtype: "treepanel",
          pid: "TREEuser_group_access",
          rootVisible: false,
          useArrows: true,
          border: true,
          flex: 2,
          store: {
            type: "tree",
            autoLoad: false,
            fields: [
              //
              "text",
              "checked",
              "expanded",
              "leaf",
              "MODULE",
              "CONTROL",
              "MENUNAME",
              "CODE",
              "PARRENT",
              "GROUPUSER",
            ],
          },
          columns: [
            {
              xtype: "treecolumn",
              text: "MENU AKSES",
              dataIndex: "text",
              flex: 1,
            },
            {
              text: "MODULE",
              dataIndex: "MODULE",
              flex: 1,
            },
            {
              text: "CONTROL",
              dataIndex: "CONTROL",
              flex: 1,
            },
            {
              text: "MENU NAME",
              dataIndex: "MENUNAME",
              flex: 1,
            },
            {
              text: "CODE",
              dataIndex: "CODE",
              flex: 1,
            },
            {
              text: "GROUP USER",
              dataIndex: "GROUPNAME",
              flex: 1,
            },
          ],
          items: [],
          listeners: {
            checkchange: function (node, checked) {
              if (!node.get("leaf")) {
                node.cascade(function (child) {
                  child.set("checked", checked);
                });
              }
            },
          },
          dockedItems: [
            {
              xtype: "toolbar",
              height: 30,
              dock: "top",
              items: [
                "-", //
                { xtype: "tbspacer", width: 5 },
                {
                  xtype: "button",
                  text: "Update Access Menu",
                  pid: "btsaveaccess",
                  icon: vconfig.getstyle + "icon/save.ico",
                  tooltip: "Update Access Menu",
                  handler: function (btn) {
                    try {
                      var treepanel = btn.up("treepanel");
                      var GRIDuser_group = treepanel.up("GRIDuser_group");

                      GRIDuser_group.handler_btsave_click(treepanel);
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                },
                "->",
              ],
              // other options....
            },
          ],
        },
      ],
    },
  ],
  // ======================================================
  // HANDLER AREA
  GRIDuser_group_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var user_group = xgrid.up("user_group");
      var popup = Ext.create("TDK.MODSUPPORT.user_group.FRMuser_group", {});
      popup.user_group = user_group;

      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_group_click: function (grid, record) {
    try {
      var defcode = record.get("DEFCODE");

      var TREEACCESS = this.query("treepanel[pid=TREEuser_group_access]")[0];

      TREEACCESS.currentGroup = defcode;

      var params = Ext.encode({
        method: "list_menuaccess",
        vdata: Ext.encode({
          GROUPNAME: defcode,
        }),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "user_group/user_groups", params, "POST", localStorage.getItem("TDK_JWT"));

      hasil.then(function (content) {
        var val = Ext.decode(content, true);

        TREEACCESS.getStore().setRoot({
          text: "Root",
          expanded: true,
          children: val.Rows,
        });
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btdelete_click: function (grid, record) {
    try {
      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Konfirmasi Hapus Data",
        function (button) {
          if (button === "yes") {
            var params = Ext.encode({
              method: "delete_group",
              vdata: Ext.encode(record.data),
            });

            var hasil = COMP.run.getservice(vconfig.service_api + "user_group/user_group", params, "POST", localStorage.getItem("TDK_JWT"));

            hasil.then(function (content) {
              var val = Ext.decode(content, true)[0];

              if (val.success === "true") {
                COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 2000 });
                grid.getStore().reload();
              } else {
                COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 2000 });
              }
            }, this);
          }
        },
        this,
      );
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  handler_btsave_click: function (tree) {
    var groupname = tree.currentGroup;

    if (!groupname) {
      COMP.TipToast.msgbox("Info", "Pilih Group User terlebih dahulu", { cls: "warning", delay: 2000 });
      return;
    }

    var checkedNodes = tree.getChecked();

    var vdataArr = checkedNodes.map(function (node) {
      return {
        GROUP_USER: groupname,
        MCODE: node.get("CODE"),
      };
    });

    Ext.MessageBox.confirm("Konfirmasi", "Simpan perubahan akses menu untuk group '" + groupname + "' ?", function (button) {
      if (button != "yes") return;

      var params = Ext.encode({
        method: "update_groupaccess",
        vdata: Ext.encode(vdataArr),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "user_group/user_groups", params, "POST", localStorage.getItem("TDK_JWT"));
      hasil.then(function (content) {
        var val = Ext.decode(content, true);
        if (val.success == "true") {
          COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 2000 });
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 2000 });
        }
      }, this);
    });
  },
});
