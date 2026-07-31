Ext.define("TDK.MODREPORT.budget_report.GRIDbudget_report", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDbudget_report",
  reference: "GRIDbudget_report",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: ["Ext.chart.PolarChart", "Ext.chart.CartesianChart"],
      items: [
        {
          xtype: "container",
          height: 300,
          layout: {
            type: "hbox",
            align: "stretch",
          },
          items: [
            {
              xtype: "panel",
              title: "Budget by Type",
              flex: 1,
              layout: {
                type: "vbox",
                align: "stretch",
              },
              items: [
                {
                  xtype: "cartesian",
                  pid: "CHARTbudget_report",
                  flex: 1,
                  store: {
                    autoLoad: true,
                    fields: ["BUDGET_TYPE", "BUDGET_AMOUNT", "TOTAL_INVOICE", "TOTAL_PAYMENT"],
                    proxy: {
                      type: "ajax",
                      headers: {
                        Authorization: "Bearer " + localStorage.getItem("TDK_JWT"),
                      },
                      actionMethods: {
                        read: "POST",
                      },
                      url: vconfig.service_api + "budget_report/budget_report",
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
                      title: "Amount",
                    },
                    {
                      type: "category",
                      position: "bottom",
                      fields: ["BUDGET_TYPE"],
                      title: "Budget Type",
                      label: {
                        rotate: { degrees: -35 },
                        fontSize: 10,
                      },
                    },
                  ],
              series: [
                {
                  type: "bar",
                  xField: "BUDGET_TYPE",
                  yField: ["BUDGET_AMOUNT", "TOTAL_INVOICE", "TOTAL_PAYMENT"],
                  tooltip: {
                    trackMouse: true,
                    renderer: function (toolTip, record) {
                      toolTip.setHtml(
                        record.get("BUDGET_TYPE") +
                          "<br>Budget: " +
                          Ext.util.Format.number(record.get("BUDGET_AMOUNT"), "0,000") +
                          "<br>Invoice: " +
                          Ext.util.Format.number(record.get("TOTAL_INVOICE"), "0,000") +
                          "<br>Payment: " +
                          Ext.util.Format.number(record.get("TOTAL_PAYMENT"), "0,000")
                      );
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      xtype: "grid",
      pid: "GRIDbudget_report",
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
          url: vconfig.service_api + "budget_report/budget_report",
          extraParams: { method: "read_data" },
          reader: { type: "json", rootProperty: "Rows", totalProperty: "TotalRows", successProperty: "success" },
        },
      },
      viewConfig: { enableTextSelection: true },
      columns: {
        defaults: { sortable: true, filter: { xtype: "textfield" } },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          { header: "PROJECT",         dataIndex: "NAMA_PROJECT",   width: 220 },
          { header: "BUDGET TYPE",     dataIndex: "BUDGET_TYPE",    width: 160 },
          { header: "START DATE",      dataIndex: "START_DATE",     width: 110 },
          { header: "END DATE",        dataIndex: "END_DATE",       width: 110 },
          { header: "BUDGET AMOUNT",   dataIndex: "BUDGET_AMOUNT",  width: 150, align: "right", renderer: "formatNumber" },
          { header: "TOTAL INVOICE",   dataIndex: "TOTAL_INVOICE",  width: 150, align: "right", renderer: "formatNumber" },
          { header: "TOTAL PAYMENT",   dataIndex: "TOTAL_PAYMENT",  width: 150, align: "right", renderer: "formatNumber" },
          { header: "REMAINING",       dataIndex: "REMAINING",      width: 150, align: "right", renderer: "formatNumber" },
          { header: "REALIZATION (%)", dataIndex: "REALIZATION_PCT", width: 130, align: "center", renderer: "formatPct" },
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
