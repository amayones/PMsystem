Ext.define("TDK.MODREPORT.bug_report.bug_report", {
  extend: "Ext.form.Panel",
  alias: "widget.bug_report",
  reference: "bug_report",
  config: {},
  requires: ["TDK.MODREPORT.bug_report.GRIDbug_report", "TDK.MODREPORT.bug_report.Cbug_report"],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cbug_report",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_bug_report",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDbug_report" }],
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
                  url: vconfig.service_api + "bug_report/bug_report",
                  extraParams: { method: "read_project" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              listeners: {
                change: function (cb, val) {
                  try {
                    cb.up("bug_report").getController().filter_project(val);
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
                modelpath: "bug_report/bug_report",
                method: "download_file",
                title: "Download Bug Report",
                grid_pid: "GRIDbug_report",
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
