Ext.define("TDK.MODREPORT.kpi_dashboard.kpi_dashboard", {
  extend: "Ext.form.Panel",
  alias: "widget.kpi_dashboard",
  reference: "kpi_dashboard",
  config: {},
  requires: ["TDK.MODREPORT.kpi_dashboard.GRIDkpi_dashboard", "TDK.MODREPORT.kpi_dashboard.Ckpi_dashboard"],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Ckpi_dashboard",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_kpi_dashboard",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDkpi_dashboard" }],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "displayfield", value: "Tahun :" },
            {
              xtype: "combobox",
              pid: "cbtahun",
              width: 100,
              fieldCls: "fieldinput",
              valueField: "value",
              displayField: "text",
              store: {
                data: [
                  { value: "2023", text: "2023" },
                  { value: "2024", text: "2024" },
                  { value: "2025", text: "2025" },
                  { value: "2026", text: "2026" },
                  { value: "2027", text: "2027" },
                ],
              },
              listeners: {
                select: "cbtahun_select",
              },
            },
            "-",
            { xtype: "displayfield", value: "Project :" },
            {
              xtype: "combobox",
              pid: "cbproject",
              width: 250,
              fieldCls: "fieldinput",
              displayField: "NAMA_PROJECT",
              valueField: "ID",
              editable: false,
              store: {
                autoLoad: true,
                listeners: {
                  load: function (store) {
                    if (!store.findRecord("ID", "")) {
                      store.insert(0, { ID: "", NAMA_PROJECT: "All Project" });
                    }
                  },
                },
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "kpi_dashboard/kpi_dashboard",
                  extraParams: { method: "read_project" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              listeners: {
                change: function (cb, val) {
                  try {
                    cb.up("kpi_dashboard").getController().filter_project(val);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            },
            "-",
            "->",
            {
              xtype: "button_download",
              pid: "btdownload",
              nvdata: {
                modelpath: "kpi_dashboard/kpi_dashboard",
                method: "download_file",
                title: "Download KPI Dashboard",
                grid_pid: "GRIDkpi_dashboard",
                PROJECTID: "",
              },
            },
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
