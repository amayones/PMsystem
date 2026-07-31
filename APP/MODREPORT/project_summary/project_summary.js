Ext.define("TDK.MODREPORT.project_summary.project_summary", {
  extend: "Ext.form.Panel",
  alias: "widget.project_summary",
  reference: "project_summary",
  config: {},
  requires: ["TDK.MODREPORT.project_summary.GRIDproject_summary", "TDK.MODREPORT.project_summary.Cproject_summary"],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cproject_summary",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_project_summary",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDproject_summary" }],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            // { xtype: "displayfield", value: "Tahun :" },
            // {
            //   xtype: "combobox",
            //   pid: "cbtahun",
            //   width: 100,
            //   fieldCls: "fieldinput",
            //   valueField: "value",
            //   displayField: "text",
            //   store: {
            //     data: [
            //       { value: "2023", text: "2023" },
            //       { value: "2024", text: "2024" },
            //       { value: "2025", text: "2025" },
            //       { value: "2026", text: "2026" },
            //       { value: "2027", text: "2027" },
            //     ],
            //   },
            //   listeners: {
            //     select: "cbtahun_select",
            //   },
            // },
            "->",
            {
              xtype: "button_download",
              pid: "btdownload",
              nvdata: {
                modelpath: "project_summary/project_summary",
                method: "download_file",
                title: "Download Project Summary",
                grid_pid: "GRIDproject_summary",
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
