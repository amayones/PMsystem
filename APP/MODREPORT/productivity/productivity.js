Ext.define("TDK.MODREPORT.productivity.productivity", {
  extend: "Ext.form.Panel",
  alias: "widget.productivity",
  reference: "productivity",
  config: {},
  requires: ["TDK.MODREPORT.productivity.GRIDproductivity", "TDK.MODREPORT.productivity.Cproductivity"],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cproductivity",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_productivity",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDproductivity" }],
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
            "->",
            {
              xtype: "button_download",
              pid: "btdownload",
              nvdata: {
                modelpath: "productivity/productivity",
                method: "download_file",
                title: "Download Productivity Report",
                grid_pid: "GRIDproductivity",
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
