sap.ui.define([], function () {
    "use strict";

    return {

        formatDate: function (sDate) {
            if (!sDate) return "-";
            return new Date(sDate).toLocaleDateString("en-IN", {
                year: "numeric", month: "short", day: "2-digit"
            });
        },

        expiryStatusState: function (sExpiry) {
            if (!sExpiry) return "None";
            var iDiff = Math.round((new Date(sExpiry) - new Date()) / 86400000);
            if (iDiff < 0)   return "Error";
            if (iDiff <= 30) return "Warning";
            return "Success";
        },

        expiryStatusText: function (sExpiry) {
            if (!sExpiry) return "Unknown";
            var iDiff = Math.round((new Date(sExpiry) - new Date()) / 86400000);
            if (iDiff < 0)   return "Expired";
            if (iDiff <= 30) return "Expiring Soon (" + iDiff + "d)";
            return "Safe";
        },

        expiryStatusIcon: function (sExpiry) {
            if (!sExpiry) return "";
            var iDiff = Math.round((new Date(sExpiry) - new Date()) / 86400000);
            if (iDiff < 0)   return "sap-icon://decline";
            if (iDiff <= 30) return "sap-icon://warning";
            return "sap-icon://accept";
        },

        daysRemainingText: function (sExpiry) {
            if (!sExpiry) return "-";
            var iDiff = Math.round((new Date(sExpiry) - new Date()) / 86400000);
            if (iDiff < 0) return Math.abs(iDiff) + " days ago (EXPIRED)";
            return iDiff + " days remaining";
        },

        quantityState: function (iQty) {
            if (iQty === 0)  return "Error";
            if (iQty <= 10)  return "Warning";
            return "Success";
        },

        categoryState: function (sCat) {
            var m = {
                "Tablet":    "Success",
                "Injection": "Warning",
                "Syrup":     "None",
                "Capsule":   "Information"
            };
            return m[sCat] || "None";
        },

        categoryIcon: function (sCat) {
            var m = {
                "Tablet":    "sap-icon://pharmacy",
                "Injection": "sap-icon://nurse",
                "Syrup":     "sap-icon://lab",
                "Capsule":   "sap-icon://activities"
            };
            return m[sCat] || "sap-icon://pharmacy";
        },

        totalValue: function (oDrug) {
            if (!oDrug || !oDrug.price || !oDrug.quantity) return "0.00";
            return (oDrug.price * oDrug.quantity).toFixed(2);
        }
    };
});
