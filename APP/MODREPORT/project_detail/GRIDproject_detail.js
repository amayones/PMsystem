Ext.define("TDK.MODREPORT.project_detail.GRIDproject_detail", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDproject_detail",
  reference: "GRIDproject_detail",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "cartesian",
      pid: "CHARTproject_detail",
      height: 300,
      title: "Schedule Progress",

      store: {
        autoLoad: true,
        fields: ["ACTIVITY", "PROGRESS"],

        proxy: {
          type: "ajax",

          headers: {
            Authorization: "Bearer " + localStorage.getItem("TDK_JWT"),
          },

          actionMethods: {
            read: "POST",
          },

          url: vconfig.service_api + "project_detail/project_detail",

          extraParams: {
            method: "read_chart",
          },

          reader: {
            type: "json",
            rootProperty: "Rows",
          },
        },
      },

      axes: [
        {
          type: "numeric",
          position: "left",
          minimum: 0,
          maximum: 100,
          title: "Progress (%)",
        },
        {
          type: "category",
          position: "bottom",
          fields: ["ACTIVITY"],
          label: {
            rotate: { degrees: -35 },
            fontSize: 10,
          },
        },
      ],

      series: [
        {
          type: "bar",
          xField: "ACTIVITY",
          yField: "PROGRESS",

          tooltip: {
            trackMouse: true,
            renderer: function (toolTip, record) {
              toolTip.setHtml(record.get("ACTIVITY") + "<br><b>" + record.get("PROGRESS") + "%</b>");
            },
          },
        },
      ],
    },
    {
      xtype: "grid",
      pid: "GRIDproject_detail",
      emptyText: "No Matching Records",
      plugins: ["filterfield"],
      autoScroll: true,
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
          url: vconfig.service_api + "project_detail/project_detail",
          extraParams: { method: "read_data" },
          reader: { type: "json", rootProperty: "Rows", totalProperty: "TotalRows", successProperty: "success" },
        },
      },
      viewConfig: { enableTextSelection: true },
      columns: {
        defaults: { sortable: true, filter: { xtype: "textfield" } },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 200 },
          { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 160 },
          { header: "ACTIVITY", dataIndex: "ACTIVITY", width: 200 },
          { header: "PLANNED START", dataIndex: "PLANNEDSTARTDATE", width: 120, renderer: "formatDate" },
          { header: "PLANNED END", dataIndex: "PLANNEDENDDATE", width: 120, renderer: "formatDate" },
          { header: "ACTUAL START", dataIndex: "ACTUALSTARTDATE", width: 120, renderer: "formatDate" },
          { header: "ACTUAL END", dataIndex: "ACTUALENDDATE", width: 120, renderer: "formatDate" },
          { header: "PROGRESS (%)", dataIndex: "SCHEDULE_PROGRESS", width: 110, align: "center" },
          { header: "STATUS", dataIndex: "SCHEDULE_STATUS", width: 120 },
          { header: "TOTAL TASK", dataIndex: "TOTAL_TASK", width: 100, align: "center" },
          { header: "DONE TASK", dataIndex: "DONE_TASK", width: 100, align: "center" },
          { header: "AVG TASK (%)", dataIndex: "AVG_TASK_PROGRESS", width: 110, align: "center", renderer: "formatPct" },
          { header: "TOTAL HOURS", dataIndex: "TOTAL_HOURS", width: 110, align: "right", renderer: "formatNumber" },
        ],
      },
      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Displaying topics {0} - {1} of {2}",
        emptyMsg: "No topics to display",
      },
    },
  ],
});
