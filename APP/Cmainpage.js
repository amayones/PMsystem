Ext.define("TDK.Cmainpage", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cmainpage",
  init: function (view) {
    this.control({
      "mainpage Vloginpage button[pid=btlogin]": { click: this.btlogin_click },
      "mainpage button[btid=btid]": { click: this.btmenu_click },
      "mainpage button >>[pid=btlogout]": { click: this.btlogout_click },
      "mainpage button >>[pid=btchange_password]": { click: this.btchange_password_click },
      "mainpage Vmainpage tabpanel[pid=modmasterTAB]": { add: this.tab_panelmenu_add },
      "Vprofile button[pid=btsave_profile]": { click: this.btsave_profile_click },
      "Vloginpage textfield[name=UserLogin]": { specialkey: this.dokeyUserLogin },
      "Vloginpage textfield[name=UserPassword]": { specialkey: this.dokeyUserPassword },
    });
    this.tdk_aes = "app-tdk-2024";
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer mainpage");
      console.log("Moment Version: " + moment.version);
      console.log("Lodash Version: " + _.VERSION);

      var me = this;
      var mainpage = me.getView();
      mainpage.check_email = true;

      var Vmainpage = mainpage.query("Vmainpage")[0];
      var Vuserlogin = Vmainpage.query("[pid=Vuserlogin]")[0];
      var Vusergroup = Vmainpage.query("[pid=Vusergroup]")[0];

      var taskemail = new Ext.util.TaskRunner();
      if (localStorage.getItem("TDK_JWT") === null) {
        this.SetActivepanel(0);
      } else {
        var TDK_JWT = localStorage.getItem("TDK_JWT");
        // console.log("JWT:", TDK_JWT);
        var hasil = COMP.run.gethide(vconfig.service_main + "reload", "", "POST", TDK_JWT);
        hasil.then(function (content) {
          var val = Ext.decode(content, true);
          var valprofile = Ext.decode(val.profile, true)[0];
          taskemail.start({
            run: function () {
              if (mainpage.check_email === true) {
                return me.check_emailsend();
              }
            },
            interval: 9000, // 9 detik
          });
          if (val.success === "true") {
            me.SetActivepanel(1);
            Vuserlogin.setHtml(valprofile.USERNAME);
            Vusergroup.setHtml(valprofile.USERGROUP);
            var dtmenu = Ext.decode(val.dtmenu, true);

            me.configuration_menu(dtmenu);
          }
        }, this);
      }
    } catch (err) {
      COMP.TipToast.msgbox("Error", err.message, { cls: "danger", delay: 2000 });
    }
  },
  check_emailsend: function () {
    try {
      var me = this;
      var mainpage = me.getView();
      mainpage.check_email = false;
      var params = Ext.encode({
        method: "read_data",
      });
      var hasil = COMP.run.gethide(vconfig.service_main + "send_email", params, "POST", localStorage.getItem("TDK_JWT"));
      hasil.then(function (content) {
        mainpage.check_email = true;
      }, this);
    } catch (err) {
      COMP.TipToast.msgbox("Error", err.message, { cls: "danger", delay: 2000 });
    }
  },
  GetActivepanel: function () {
    try {
      var panel = Ext.ComponentQuery.query("mainpage")[0];
      var actindex = panel.getLayout().activeItem;
      var idx = panel.items.indexOf(actindex);
      return idx;
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  SetActivepanel: function (val) {
    try {
      var panel = Ext.ComponentQuery.query("mainpage")[0];
      panel.setActiveItem(val);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  dokeyUserLogin: function (field, event, options) {
    var form = this.lookupReference("Vloginpage");
    if (event.getKey() === event.ENTER) {
      form.getForm().findField("UserPassword").focus(true);
    }
  },
  dokeyUserPassword: function (field, event, options) {
    if (event.getKey() === event.ENTER) {
      this.btlogin_click(field);
    }
  },
  btchange_password_click: function () {
    try {
      var me = this;
      var popup = Ext.create("TDK.Vprofile");
      var local_profile = localStorage.getItem("TDK_PROFILE");
      var vprofile = Ext.decode(local_profile, true)[0];
      var FRM = popup.query("form")[0];
      FRM.getForm().setValues({
        USERLOGIN: vprofile.USERLOGIN,
        USERNAME: vprofile.USERNAME,
        USERGROUP: vprofile.USERGROUP,
      });
      return popup.show();
    } catch (err) {
      COMP.TipToast.msgbox("Error", err.message, { cls: "danger", delay: 2000 });
    }
  },
  btsave_profile_click: function () {
    try {
      var me = this;
      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
      var FRM = Ext.ComponentQuery.query("Vprofile form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      if (vdt.PASSWORD_LAMA === "") {
        COMP.TipToast.msgbox("Error", "Input Password lama lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (vdt.PASSWORD_BARU === "") {
        COMP.TipToast.msgbox("Error", "Input Password lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (vdt.PASSWORD_CONFIRM === "") {
        COMP.TipToast.msgbox("Error", "Input Password Confirm lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (vdt.PASSWORD_LAMA === vdt.PASSWORD_BARU) {
        COMP.TipToast.msgbox("Error", "Password Baru tidak boleh sama", { cls: "danger", delay: 2000 });
        return false;
      }
      if (vdt.PASSWORD_BARU !== vdt.PASSWORD_CONFIRM) {
        COMP.TipToast.msgbox("Error", "Password Confirm tidak sama", { cls: "danger", delay: 2000 });
        return false;
      }

      var params = Ext.encode({
        method: "change_password",
        data: Ext.encode(vdt),
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "myprofile/myprofile", params, "POST", localStorage.getItem("TDK_JWT"));
      hasil.then(function (content) {
        var val = Ext.decode(content, true)[0];
        if (val.success == "true") {
          COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 2000 });
          //me.btlogout_click();
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 2000 });
        }
      });
    } catch (err) {
      COMP.TipToast.toamsgboxst("Error", err.message, { cls: "danger", delay: 2000 });
    }
  },
  btlogin_click: function (cmp) {
    try {
      var FRM = cmp.up("Vloginpage");
      var me = this;
      Ext.create("Ext.data.Store", {
        id: "TDK_JWT_PROFILE",
        proxy: {
          type: "localstorage",
          id: "TDK_JWT_PROFILE",
        },
      });
      Ext.create("Ext.data.Store", {
        id: "TDK_JWT",
        proxy: {
          type: "localstorage",
          id: "TDK_JWT",
        },
      });

      var dtval = FRM.getForm().getValues(false, false, false, true);
      dtval.UserLogin = CryptoJS.AES.encrypt(dtval.UserLogin, me.tdk_aes).toString();
      dtval.UserPassword = CryptoJS.AES.encrypt(dtval.UserPassword, me.tdk_aes).toString();
      var params = {
        method: "login",
        data: {
          username: dtval.UserLogin,
          password: dtval.UserPassword,
        },
      };

      var hasil = COMP.run.gethide(vconfig.service_url, Ext.encode(params), "POST");
      hasil.then(function (content) {
        var val = Ext.decode(content, true);

        if (val.success === "true") {
          COMP.TipToast.msgbox("success", val.message, { cls: "success", delay: 3000 });

          localStorage.setItem("TDK_JWT", val.token);
          localStorage.setItem("TDK_REFRESH_TOKEN", val.refresh_token || "");
          localStorage.setItem("TDK_PROFILE", val.profile);
          location.reload();
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (err) {
      COMP.TipToast.msgbox("Error", err.message, { cls: "danger", delay: 2000 });
    }
  },
  configuration_menu: function (dtmenu) {
    try {
      var headers = Ext.decode(dtmenu.header) || [];
      var sub1 = Ext.decode(dtmenu.sub1) || [];
      var me = this;
      var mainpage = me.getView();
      var Vmainpage = mainpage.query("Vmainpage")[0];
      var Vaccordion = Vmainpage.query("[pid=MAIN_ACCORDION]")[0];

      const sortedData = _.sortBy(headers, "DEFSHORT");

      const menu_group = _.groupBy(sortedData, "DEFNAME");
      Ext.iterate(menu_group, function (key, val) {
        var vmenu_header = [];
        Ext.iterate(val, function (key2, val2) {
          var vsub2 = [];

          //======================
          sub1.filter(function (nkey) {
            if (nkey.MPARRENT === key2.MCODE && nkey.MCHILDREN == "FALSE") {
              vsub2.push({ leaf: true, text: nkey.MNAME, allowclick: true, mmodule: nkey.MMODULE, mfolder: key2.MCONTROL, mcontrol: nkey.MCONTROL, mtooltip: nkey.MQTIP });
            }
            if (nkey.MPARRENT === key2.MCODE && nkey.MCHILDREN == "TRUE") {
              var vsub3 = [];

              sub1.filter(function (nkey_sub2) {
                if (nkey_sub2.MPARRENT === nkey.MCODE && nkey_sub2.MCHILDREN == "FALSE") {
                  vsub3.push({ leaf: true, text: nkey_sub2.MNAME, allowclick: true, mmodule: nkey_sub2.MMODULE, mfolder: nkey_sub2.MCONTROL, mcontrol: nkey_sub2.MCONTROL, mtooltip: nkey_sub2.MQTIP });
                }
              });

              vsub2.push({
                text: "<b>" + nkey.MNAME + "</b>",
                children: vsub3,
                allowclick: false,
              });
            }
          });

          //======================
          vmenu_header.push({
            text: "<b>" + key2.MNAME + "</b>",
            children: vsub2,
            allowclick: false,
          });
        });
        Vaccordion.add({
          icon: vconfig.basepath + "style/icon/app.png",
          title: key,
          rootVisible: false,
          border: false,
          items: [
            {
              xtype: "treepanel",
              rootVisible: false,
              border: false,
              store: {
                type: "tree",
                data: {
                  text: "Ext JS",
                  expanded: false,
                  children: vmenu_header,
                  allowclick: false,
                },
              },
              listeners: {
                itemclick: "mainmenu_link_click",
              },
            },
          ],
        });
      });
    } catch (err) {
      COMP.TipToast.msgbox("Error", err.message, { cls: "danger", delay: 2000 });
    }
  },
  mainmenu_link_click: function (cmp, rec) {
    try {
      var me = this;
      var recdt = rec.data;
      if (recdt.allowclick === false) {
        return false;
      }
      var MAINPAGE = this.getView();
      var Vmainpage = MAINPAGE.query("Vmainpage")[0];

      var Vmaintab = Vmainpage.query("tabpanel[pid=mainpage_tabpanel]")[0];
      var modulepage = "TDK." + recdt.mmodule + "." + recdt.mcontrol + "." + recdt.mcontrol;

      var tab_id = recdt.mmodule + "_" + recdt.mcontrol;

      var ntab = Vmaintab.child("#" + tab_id);

      if (ntab === null) {
        try {
          ntab = Vmaintab.add(
            Ext.create(modulepage, {
              waitMsgTarget: true,
              id: tab_id,
              itemId: tab_id,
              closable: true,
              frame: false,
              border: false,
              title: recdt.mtooltip,
            }),
          );
        } catch (err) {
          COMP.TipToast.msgbox("Error Create Menu", err.message, { cls: "danger", delay: 2000 });
        }
      }
      Vmaintab.setActiveTab(ntab);
    } catch (err) {
      COMP.TipToast.msgbox("Error", err.message, { cls: "danger", delay: 2000 });
    }
  },
  btlogout_click: function () {
    try {
      localStorage.clear();
      location.reload();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  tab_panelmenu_add: function (cmp) {
    try {
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
