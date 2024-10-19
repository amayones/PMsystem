var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.dok_sama.FRMdok_sama", {
  extend: "Ext.window.Window",
  alias: "widget.FRMdok_sama",
  reference: "FRMdok_sama",
  modal: true,
  title: "Advance Settlement",
  closeAction: "destroyss",
  centered: true,
  autoScroll: true,
  controller: "Cdok_sama",
  //y: -110,
  width: mainpanel.getWidth() * 0.98,
  height: mainpanel.getHeight() * 0.98,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      border: false,
      frame: false,
      fieldDefaults: {
        labelAlign: "right",
        labelWidth: 100,
        margin: "5 10 0 0",
      },
      items: [
        {
          xtype: "container",
          layout: "hbox",
          flex: 1,
          items: [
            {
              xtype: "container",
              layout: "vbox",
              items: [
                {
                  xtype: "container",
                  layout: "box",
                  items: [
                    { xtype: "textfield", fieldLabel: "SETTLEMENT NO", name: "SETTLEMENT_NO", width: 300, fieldCls: "fieldlock", readOnly: true },
                    { xtype: "textfield", name: "SETTLEMENT_STATUS", width: 100, fieldCls: "fieldlock", readOnly: true, value: "OPEN" },
                  ],
                },
                {
                  xtype: "container",
                  layout: "box",
                  items: [
                    { xtype: "textfield", fieldLabel: "REQUEST NO", name: "REQUEST_NO", width: 380, fieldCls: "fieldlock", readOnly: true },
                    { xtype: "button", margin: "5 0 0 0", pid: "btsearch_pr", icon: vconfig.getstyle + "icon/search.ico", tooltip: "Search PR Number" },
                  ],
                },
                {
                  xtype: "container",
                  layout: "box",
                  items: [
                    { xtype: "datefield", fieldLabel: "SETTLEMENT DATE", name: "SETTLEMENTDATE", width: 200, fieldCls: "fieldinput", readOnly: false, value: new Date(), format: "Y-m-d" },
                    { xtype: "datefield", fieldLabel: "PR DATE", name: "PRDATE", width: 200, fieldCls: "fieldinput", readOnly: false, value: new Date(), format: "Y-m-d" },
                  ],
                },
                {
                  xtype: "container",
                  layout: "box",
                  items: [
                    { xtype: "textfield", fieldLabel: "VENDOR/SUPPLIER", name: "CC_NO", width: 150, fieldCls: "fieldlock", readOnly: true },
                    { xtype: "textfield", name: "CC_DESCRIPTION", width: 250, fieldCls: "fieldlock", readOnly: true, value: "" },
                  ],
                },
                {
                  xtype: "container",
                  layout: "hbox",
                  items: [
                    { xtype: "textfield", fieldLabel: "TOTAL (RP)", name: "TOTALPARTPRICERP", width: 150, fieldCls: "fieldlock", readOnly: true },
                    { xtype: "currencyfield", name: "TOTALPARTPRICEUSD", width: 250, fieldCls: "fieldlock", readOnly: true, value: 0 },
                  ],
                },
              ],
            },
            {
              xtype: "container",
              layout: "vbox",
              items: [
                {
                  xtype: "container",
                  layout: "box",
                  items: [
                    { xtype: "textfield", fieldLabel: "DEPARTMENT", name: "DEPTCODE", width: 150, fieldCls: "fieldlock", readOnly: true },
                    { xtype: "textfield", name: "DEPTNAME", width: 250, fieldCls: "fieldlock", readOnly: true, value: "" },
                  ],
                },
                {
                  xtype: "container",
                  layout: "hbox",
                  items: [{ xtype: "textarea", fieldLabel: "REMARK", name: "PRDESCFUNCTION", height: 100, width: 410, fieldCls: "fieldinput", enforceMaxLength: true, maxLength: 190, emptyText: "minimal 20 karakter" }],
                },
              ],
            },
          ],
        },
      ],
    },
    { xtype: "tbspacer", height: 5 },
    {
      xtype: "grid",
      pid: "GRdok_sama_item",
      emptyText: "No Matching Records",
      autoScroll: true,
      flex: 1,
      store: {},
      viewConfig: {},
      features: [
        {
          ftype: "groupingsummary",
          startCollapsed: false,
          groupHeaderTpl: 'PARTNUMBER: {name} ({rows.length} Item{[values.rows.length > 1 ? "s" : ""]})',
        },
      ],
      plugins: [
        "filterfield",
        {
          ptype: "cellediting",
          clicksToEdit: 1,
        },
      ],
      columns: [
        { xtype: "rownumberer", width: 40 },

        { header: "PRMID", dataIndex: "PRMID", hidden: true },
        { header: "GL ACCOUNT", dataIndex: "PARTCODE", sortable: true, width: 80, filter: { xtype: "textfield" } },
        { header: "DESCRIPTION", dataIndex: "PARTNUMBER", sortable: true, width: 250, filter: { xtype: "textfield" } },
        { header: "COST CENTER", dataIndex: "PARTNUMBER", sortable: true, width: 120, filter: { xtype: "textfield" } },
        { header: "DESCRIPTION", dataIndex: "PARTNUMBER", sortable: true, flex: 1, filter: { xtype: "textfield" } },
        { header: "PO/INVOICE", dataIndex: "PARTNUMBER", sortable: true, width: 150, filter: { xtype: "textfield" } },
        { header: "CURR", dataIndex: "PARTUNIT", align: "right", sortable: true, width: 100 },
        {
          header: "AMOUNT",
          dataIndex: "PARTFOBPRICE",
          renderer: "formatcolumn",
          align: "right",
          sortable: true,
          width: 150,
          summaryType: "sum",
          summaryRenderer: function (value, summaryData, dataIndex) {
            var val = Ext.util.Format.number(value, "0,000.00/i");
            return "<span style='font-weight:bold;font-size:11px;'>USD " + val + "</span>";
          },
        },
      ],
      bbar: [
        "->",
        //
        { xtype: "tbspacer", width: 10 },
      ],
      tbar: [
        { xtype: "button", text: "Add Part", pid: "btadditem", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Part Item/Material" },
        { xtype: "button", text: "Delete Part", pid: "btdeleteitem", icon: vconfig.getstyle + "icon/delete.png", tooltip: "Delete Part Item/Material" },
      ],
    },
  ],
  dockedItems: [
    {
      xtype: "toolbar",
      height: 30,
      dock: "top",
      items: [
        //
        { xtype: "tbspacer", width: 10 },
        "-",
        { xtype: "button", text: "New Input", icon: vconfig.getstyle + "icon/add.png", pid: "btnew_input", tooltip: "Input New Advance Settlement" },
        { xtype: "button", pid: "btsave", text: "Save", icon: vconfig.getstyle + "icon/save.ico", tooltip: "Save Advance Settlement" },
        { xtype: "button", text: "Posting", pid: "btposting", icon: vconfig.getstyle + "icon/lock.png", tooltip: "Posting Advance Settlement" },
        { xtype: "button", text: "Cancel", icon: vconfig.getstyle + "icon/cancel.png", pid: "btdelete", tooltip: "Delete Advance Settlement" },
        "-",
        "->",
        { xtype: "button", text: "Preview", pid: "btviewpdf", icon: vconfig.getstyle + "icon/pdf.png", tooltip: "Show by PDF" },
      ],
      // other options....
    },
  ],
});
