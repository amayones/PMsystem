Ext.define("TDK.Vloginpage", {
  extend: "Ext.form.Panel",
  alias: "widget.Vloginpage",
  reference: "Vloginpage",
  layout: {
    type: "card",
    pack: "start",
    align: "stretch",
  },
  border: false,
  bodyPadding: 5,
  items: [
    {
      xtype: "container",
      items: false,
      border: false,
      layout: "center",
      items: [
        {
          xtype: "panel",
          title: false,
          frame: false,
          cls: "login-panel",
          width: 620,
          height: 320,
          bodyPadding: 0,
          bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
          style: {
            border: "1px solid #333333",
          },
          layout: { type: "hbox", pack: "start", align: "stretch" },
          items: [
            // === STRIP KIRI: full gambar ===
            {
              xtype: "container",
              width: 290,
              style: {
                background: "#FFFFFF",
                borderRight: "1px solid #333333",
                overflow: "hidden",
              },
              layout: { type: "vbox", pack: "center", align: "center" },
              items: [
                {
                  xtype: "component",
                  html: '<img src="' + vconfig.basepath + 'style/logo/pm-system-v2.png" style="width:100%;height:100%;object-fit:contain;display:block;">',
                  width: 260,
                  height: 230,
                },
              ],
            },
            // === SISI KANAN: form ===
            {
              xtype: "container",
              flex: 1,
              bodyPadding: 25,
              layout: { type: "vbox", pack: "center", align: "stretch" },
              style: { padding: "25px 30px" },
              items: [
                {
                  xtype: "component",
                  html: "<div style='font-size:13px;font-weight:700;letter-spacing:2px;color:#333;border-bottom:2px solid #333;padding-bottom:8px;margin-bottom:20px;'>LOGIN APPLICATION</div>",
                },
                {
                  xtype: "textfield",
                  name: "UserLogin",
                  fieldLabel: "USER LOGIN",
                  labelAlign: "top",
                  labelStyle: "font-size:10px;letter-spacing:1.5px;color:#555;font-weight:600;",
                  allowBlank: false,
                  emptyText: "user login",
                  margin: "0 0 14 0",
                  style: { borderRadius: "0" },
                  fieldStyle: "border:none;border-bottom:1px solid #333;border-radius:0;padding-left:2px;",
                },
                {
                  xtype: "textfield",
                  name: "UserPassword",
                  fieldLabel: "PASSWORD",
                  labelAlign: "top",
                  labelStyle: "font-size:10px;letter-spacing:1.5px;color:#555;font-weight:600;",
                  allowBlank: false,
                  emptyText: "password",
                  inputType: "password",
                  margin: "0 0 20 0",
                  style: { borderRadius: "0" },
                  fieldStyle: "border:none;border-bottom:1px solid #333;border-radius:0;padding-left:2px;",
                },
                {
                  xtype: "button",
                  text: "LOGIN",
                  pid: "btlogin",
                  height: 38,
                  style: {
                    borderRadius: "0",
                    letterSpacing: "2px",
                    fontSize: "12px",
                    fontWeight: "700",
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    { xtype: "tbspacer", width: "2%" },
  ],
});
