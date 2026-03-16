sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, History, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("com.pharma.inventory.druginventoryapp.controller.BaseController", {

        getRouter: function () {
            return this.getOwnerComponent().getRouter();
        },

        getResourceBundle: function () {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle();
        },

        getDrugModel: function () {
            return this.getOwnerComponent().getModel("drugModel");
        },

        onNavBack: function () {
            var sPreviousHash = History.getInstance().getPreviousHash();
            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                this.getRouter().navTo("dashboard", {}, true);
            }
        },

        showSuccess: function (sMsg) {
            MessageToast.show(sMsg, { duration: 3000 });
        },

        getExpiryStatus: function (sExpiry, iQty) {
            var oToday = new Date(); oToday.setHours(0,0,0,0);
            var oExp   = new Date(sExpiry); oExp.setHours(0,0,0,0);
            var iDiff  = Math.round((oExp - oToday) / 86400000);
            if (iDiff < 0)   return "expired";
            if (iDiff <= 30) return "expiring";
            if (iQty  <= 10) return "low";
            return "safe";
        },

        getDaysRemaining: function (sExpiry) {
            var oToday = new Date(); oToday.setHours(0,0,0,0);
            var oExp   = new Date(sExpiry); oExp.setHours(0,0,0,0);
            return Math.round((oExp - oToday) / 86400000);
        }
    });
});
