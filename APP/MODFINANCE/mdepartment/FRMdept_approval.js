var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.mdepartment.FRMdept_approval", {
  extend: "Ext.window.Window",
  alias: "widget.FRMdept_approval",
  reference: "FRMdept_approval",
  title: "Setting Approval",
  modal: true,
  closeAction: "destroy",
  centered: true,
  //y: -110,
  //bodyPadding: "5 5 5 5",
  width: mainpanel.getWidth() * 0.8,
  height: mainpanel.getHeight() * 0.9,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  border: false,
  frame: false,
  items: [
    {
      xtype: "grid",
      pid: "GRIDsetting_approval",
      emptyText: "No Matching Records",
      autoScroll: true,
      flex: 1,
      store: {
        autoLoad: true,
        remoteSort: false,
        remoteFilter: false,
        pageSize: 0,
        groupField: "APPROVAL",
        fields: [
          { name: "DEPTCODE", type: "string" },
          { name: "MIN_AMOUNT", type: "float" },
          { name: "MAX_AMOUNT", type: "float" },
          { name: "MODULENAME", type: "string" },
          { name: "APPROVAL", type: "string" },
        ],
        proxy: {
          type: "ajax",
          disableCaching: false,
          noCache: false,
          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
          actionMethods: { read: "POST" },
          url: vconfig.service_api + "mdepartment/mdepartments",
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
                method: "read_dept_approval",
                vdata: Ext.encode(store.nvdata),
                //filter: Ext.encode({ property: "PART_GROUP", value: "LOCAL PURCHASE" }]),
              });
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
      },
      plugins: [
        "filterfield",
        {
          ptype: "cellediting",
          clicksToEdit: 2,
        },
      ],
      viewConfig: {
        enableTextSelection: true,
      },
      features: [
        {
          ftype: "grouping",
          startCollapsed: false,
          groupHeaderTpl: "{columnName}: {name} ({rows.length} )",
        },
      ],
      columns: {
        default: {
          width: 70,
          sortable: true,
        },
        items: [
          //
          { xtype: "rownumberer" },
          { text: "USER APPROVE", dataIndex: "USERLOGIN", width: 100, filter: { xtype: "textfield" } },
          { text: "USER NAME", dataIndex: "USERNAME", width: 200, filter: { xtype: "textfield" } },
          { text: "NAMA MODUL", dataIndex: "MODULENAME", width: 150, filter: { xtype: "textfield" } },
          { text: "APPROVE DEPT", dataIndex: "DEPTCODE", width: 100, filter: { xtype: "textfield" } },
          {
            text: "KOLOM APPROVAL",
            dataIndex: "APPROVAL",
            width: 140,
            filter: { xtype: "textfield" },
            editor: {
              xtype: "combobox",
              name: "CBOAPPROVAL",
              width: 250,
              displayField: "DEFCODE",
              valueField: "DEFCODE",
              fieldCls: "fieldinput",
              allowBlank: false,
              queryMode: "local",
              forceSelection: true,
              typeAhead: true,
              minChars: 0,
              anyMatch: true,
              store: new Ext.data.Store({
                data: [
                  //
                  { DEFCODE: "COLUMN_2" },
                  { DEFCODE: "COLUMN_3" },
                  { DEFCODE: "COLUMN_4" },
                  { DEFCODE: "COLUMN_5" },
                  { DEFCODE: "COLUMN_6" },
                  { DEFCODE: "COLUMN_7" },
                  { DEFCODE: "COLUMN_8" },
                  { DEFCODE: "COLUMN_9" },
                  { DEFCODE: "COLUMN_10" },
                ],
                fields: ["DEFCODE"],
              }),
              listeners: {
                select: function (cmp, rec) {
                  try {
                    var FRMmain = cmp.up("window");
                    var GRIDsetting_approval = FRMmain.query("grid[pid=GRIDsetting_approval]")[0];
                    var sm = GRIDsetting_approval.getSelectionModel();
                    var rs = sm.getSelection();
                    rs[0].set("APPROVAL", rec.data.DEFCODE);
                    GRIDsetting_approval.getStore().commitChanges();
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            },
          },
          {
            text: "MIN VALUE",
            dataIndex: "MIN_AMOUNT",
            flex: 1,
            filter: { xtype: "textfield" },
            renderer: function (value) {
              var text = Ext.util.Format.number(value, "0,000/i");
              return text;
            },
            editor: {
              xtype: "numberfield",
              margin: "0 0 0 0",
              name: "INPMIN_AMOUNT",
              hideTrigger: true,
              allowBlank: false,
              allowDecimals: false,
              minValue: 0,
            },
          },
          {
            text: "MAX VALUE",
            dataIndex: "MAX_AMOUNT",
            flex: 1,
            filter: { xtype: "textfield" },
            renderer: function (value) {
              var text = Ext.util.Format.number(value, "0,000/i");
              return text;
            },
            editor: {
              xtype: "numberfield",
              margin: "0 0 0 0",
              name: "INPMIN_AMOUNT",
              hideTrigger: true,
              allowBlank: false,
              allowDecimals: false,
              minValue: 0,
            },
          },
          {
            xtype: "actioncolumn",
            width: 35,
            align: "center",
            menuDisabled: true,
            sortable: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/delete.ico",
                tooltip: "Delete Data",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    xgrid.getStore().removeAt(rowIndex);
                    xgrid.getStore().commitChanges();
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
        ],
      },
      dockedItems: [
        {
          xtype: "toolbar",
          height: 30,
          dock: "top",
          items: [
            "-", //
            {
              xtype: "button",
              text: "Tambah User Approval",
              pid: "btakses",
              icon: vconfig.getstyle + "icon/add.png",
              tooltip: "Akses Baru",
              handler: function (cmp) {
                try {
                  var FRMmain = cmp.up("window");
                  var GRIDsetting_approval = FRMmain.query("grid[pid=GRIDsetting_approval]")[0];
                  var popup = Ext.create("TDK.MODFINANCE.mdepartment.FRMdept_userlist", {});
                  var GRIDdept_userlist = popup.query("grid[pid=GRIDdept_userlist]")[0];
                  GRIDdept_userlist.on(
                    "itemdblclick",
                    function (grid, rec) {
                      try {
                        GRIDsetting_approval.getStore().add({
                          USERLOGIN: rec.data.USERLOGIN,
                          USERNAME: rec.data.USERNAME,
                          DEPTCODE: GRIDsetting_approval.nvdata.DEPTCODE,
                          MODULENAME: GRIDsetting_approval.nvdata.MODULENAME,
                          APPROVAL: "",
                          MIN_AMOUNT: 0,
                          MAX_AMOUNT: 0,
                        });
                        GRIDsetting_approval.getStore().commitChanges();
                        popup.close();
                      } catch (ex) {
                        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                      }
                    },
                    this
                  );

                  return popup.show();
                } catch (ex) {
                  COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                }
              },
            },
            "-",
            {
              xtype: "button",
              text: "Save Data Approval",
              pid: "btsave_approve",
              icon: vconfig.getstyle + "icon/save.ico",
              tooltip: "Save Data Approval",
            },
          ],
        },
      ],
    },
  ],
});
