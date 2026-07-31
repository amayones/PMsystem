Ext.define("TDK.MODADMIN.client.GRIDclient", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDclient",
  reference: "GRIDclient",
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
          pid: "GRIDclient_category",
          emptyText: "No Matching Records",
          plugins: ["filterfield"],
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
              url: vconfig.service_api + "client_category/client_category",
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
              { header: "ID", dataIndex: "ID", hidden: true },
              { header: "KODE", dataIndex: "KODE", hidden: true },
              { header: "NAMA CATEGORY", dataIndex: "NAMA_CATEGORY", flex: 1 },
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
                    tooltip: "Delete Client Category",
                    handler: function (grid, rowIndex, colIndex, item, e, record) {
                      try {
                        var GRIDclient = grid.up("GRIDclient");
                        GRIDclient.handler_btdeletecategory_click(grid, record);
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
                "-",
                { xtype: "tbspacer", width: 5 },
                {
                  xtype: "button",
                  text: "Input Category",
                  pid: "btnewcategory",
                  icon: vconfig.getstyle + "icon/new.ico",
                  tooltip: "New Client Category",
                  handler: function (btn) {
                    try {
                      var GRIDclient = btn.up("GRIDclient");
                      GRIDclient.handler_btnewcategory_click(btn);
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                },
                "->",
              ],
            },
          ],
          bbar: {
            xtype: "pagingtoolbar",
            displayInfo: true,
            displayMsg: "Displaying Client Category {0} - {1} of {2}",
            emptyMsg: "No Client Category to display",
          },
          listeners: {
            itemclick: function (grid, record) {
              var panel = grid.up("GRIDclient");
              panel.handler_category_click(grid, record);
            },
          },
        },

        // RIGHT : DATAVIEW CLIENT (CARD LIST)
        {
          xtype: "panel",
          pid: "PANELclient_list",
          border: true,
          frame: false,
          flex: 2,
          layout: "fit",
          items: [
            {
              xtype: "dataview",
              pid: "DVclient",
              itemSelector: "div.client-card",
              autoScroll: true,
              store: {
                fields: ["ID", "KODE", "NAMA_CLIENT", "ALAMAT", "CONTACT", "PHONE", "EMAIL", "KODE_CATEGORY"],
                data: [],
              },
              tpl: new Ext.XTemplate('<tpl for=".">', '<div class="client-card" style="border:1px solid #ddd;padding:10px;margin:6px;border-radius:4px;cursor:pointer;background:#fff;">', "<b>{NAMA_CLIENT}</b> ({KODE})<br/>", "<span>{ALAMAT}</span><br/>", "<span>Contact: {CONTACT} | Phone: {PHONE}</span><br/>", "<span>Email: {EMAIL}</span>", "</div>", "</tpl>"),
              listeners: {
                itemclick: function (dv, record) {
                  var panel = dv.up("GRIDclient");
                  panel.handler_client_click(dv, record);
                },
              },
            },
          ],
          dockedItems: [
            {
              xtype: "toolbar",
              height: 30,
              dock: "top",
              items: [
                "-",
                { xtype: "tbtext", pid: "txtcurrentcategory", text: "Pilih Client Category" },
                "->",
                {
                  xtype: "button",
                  text: "Input Client",
                  pid: "btnewclient",
                  icon: vconfig.getstyle + "icon/new.ico",
                  tooltip: "New Client",
                  handler: function (btn) {
                    try {
                      var panel = btn.up("GRIDclient");
                      panel.handler_btnewclient_click(btn);
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],

  // ====================================================
  // HANDLER AREA

  handler_btnewcategory_click: function (btn) {
    try {
      var GRIDclient = btn.up("GRIDclient");

      var popup = Ext.create("TDK.MODADMIN.client.FRMclient_category", {});
      popup.client = GRIDclient;

      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  load_client_list: function (kodecategory, categoryname) {
    try {
      var me = this;

      var txtcurrentcategory = me.query("[pid=txtcurrentcategory]")[0];
      txtcurrentcategory.setText("Client Category : " + kodecategory + (categoryname ? " - " + categoryname : ""));

      var DVclient = me.query("dataview[pid=DVclient]")[0];

      var params = Ext.encode({
        method: "read_by_category",
        KODE_CATEGORY: kodecategory,
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "client/client", params, "POST", localStorage.getItem("TDK_JWT"));

      hasil.then(function (content) {
        var val = Ext.decode(content, true);

        if (val.success === "true") {
          DVclient.getStore().loadData(val.Rows);
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      });
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_category_click: function (grid, record) {
    var me = this;
    me.currentCategory = record.get("KODE");
    me.load_client_list(record.get("KODE"), record.get("NAMA_CATEGORY"));
  },

  handler_client_click: function (dv, record) {
    try {
      var me = this;

      var popup = Ext.create("TDK.MODADMIN.client.FRMclient", {});
      popup.client = me;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({
        method: "read_detail",
        ID: record.get("ID"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "client/client", params, "POST", localStorage.getItem("TDK_JWT"));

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

  handler_btnewclient_click: function (btn) {
    try {
      var me = btn.up("GRIDclient");

      if (Ext.isEmpty(me.currentCategory)) {
        COMP.TipToast.msgbox("Info", "Pilih Client Category terlebih dahulu", { cls: "warning", delay: 2000 });
        return;
      }

      var popup = Ext.create("TDK.MODADMIN.client.FRMclient", {});
      popup.client = me;
      popup.isEdit = false;

      var FRM = popup.query("form")[0];
      FRM.getForm().setValues({ KODE_CATEGORY: me.currentCategory });

      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btdeletecategory_click: function (grid, record) {
    Ext.MessageBox.confirm("Konfirmasi", "Yakin menghapus Client Category ini ?", function (button) {
      if (button != "yes") return;

      var params = Ext.encode({
        method: "proses_delete",
        ID: record.get("ID"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "client_category/client_category", params, "POST", localStorage.getItem("TDK_JWT"));

      hasil.then(function (content) {
        var val = Ext.decode(content, true)[0];

        if (val.success == "true") {
          COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });

          grid.getStore().reload();

          var me = grid.up("GRIDclient");
          me.currentCategory = null;
          me.query("dataview[pid=DVclient]")[0].getStore().removeAll();
          me.query("[pid=txtcurrentcategory]")[0].setText("Pilih Client Category");
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      });
    });
  },
});
