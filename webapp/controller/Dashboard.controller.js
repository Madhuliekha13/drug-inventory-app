sap.ui.define([
    "com/pharma/inventory/druginventoryapp/controller/BaseController",
    "com/pharma/inventory/druginventoryapp/model/formatter",
    "sap/m/MessageBox"
], function (BaseController, formatter, MessageBox) {
    "use strict";

    return BaseController.extend("com.pharma.inventory.druginventoryapp.controller.Dashboard", {

        formatter: formatter,

        onInit: function () {
            this.getRouter().getRoute("dashboard").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function () {
            this._refreshKPIs();
            this._showAlerts();
        },

        _refreshKPIs: function () {
            var aDrugs = this.getDrugModel().getProperty("/drugs") || [];
            var iExp = 0, iExpiring = 0, iLow = 0;
            aDrugs.forEach(function (d) {
                var s = this.getExpiryStatus(d.expiry, d.quantity);
                if (s === "expired")  iExp++;
                if (s === "expiring") iExpiring++;
                if (d.quantity <= 10) iLow++;
            }.bind(this));
            this.getDrugModel().setProperty("/kpi", {
                total: aDrugs.length,
                expired: iExp,
                expiring: iExpiring,
                low: iLow
            });
        },

        _showAlerts: function () {
            var aDrugs = this.getDrugModel().getProperty("/drugs") || [];
            var aMsg = [];
            var iExp      = aDrugs.filter(function(d){ return this.getExpiryStatus(d.expiry, d.quantity) === "expired";  }.bind(this)).length;
            var iExpiring = aDrugs.filter(function(d){ return this.getExpiryStatus(d.expiry, d.quantity) === "expiring"; }.bind(this)).length;
            var iLow      = aDrugs.filter(function(d){ return d.quantity <= 10; }).length;
            if (iExp)      aMsg.push(iExp      + " Expired");
            if (iExpiring) aMsg.push(iExpiring + " Expiring Soon");
            if (iLow)      aMsg.push(iLow      + " Low Stock");
            var oStrip = this.byId("alertStrip");
            if (aMsg.length) {
                oStrip.setText("Alerts: " + aMsg.join(" | "));
                oStrip.setVisible(true);
            } else {
                oStrip.setVisible(false);
            }
        },

        onNavToDrugList: function () {
            this.getDrugModel().setProperty("/activeFilter", "all");
            this.getRouter().navTo("drugList");
        },

        onViewExpiring: function () {
            this.getDrugModel().setProperty("/activeFilter", "expiring");
            this.getRouter().navTo("drugList");
        },

        onViewLowStock: function () {
            this.getDrugModel().setProperty("/activeFilter", "low");
            this.getRouter().navTo("drugList");
        },

        onTileExpiredPress: function () {
            this.getDrugModel().setProperty("/activeFilter", "expired");
            this.getRouter().navTo("drugList");
        },

        onDashRowPress: function (oEvent) {
            var sId = oEvent.getSource().getBindingContext("drugModel").getProperty("id");
            this.getRouter().navTo("drugDetail", { drugId: sId });
        },

        onAddDrug: function () {
            this.getDrugModel().setProperty("/editMode", "add");
            this.getDrugModel().setProperty("/currentDrug", {
                id: "", name: "", batch: "", category: "Tablet",
                plant: "", quantity: 0, expiry: "",
                manufacturer: "", storage: "Room Temperature",
                mfg: "", price: 0, notes: ""
            });
            if (!this._oDialog) {
                this._oDialog = sap.ui.xmlfragment(
                    "com.pharma.inventory.druginventoryapp.fragment.DrugDialog", this
                );
                this.getView().addDependent(this._oDialog);
            }
            this._oDialog.open();
        },

        onSaveDrug: function () {
            var oD = this.getDrugModel().getProperty("/currentDrug");
            if (!oD.name || !oD.batch || !oD.expiry) {
                MessageBox.error("Please fill in Name, Batch ID and Expiry Date.");
                return;
            }
            var aD = this.getDrugModel().getProperty("/drugs");
            oD.id = "D" + Date.now();
            aD.push(oD);
            this.getDrugModel().setProperty("/drugs", aD);
            this._oDialog.close();
            this._refreshKPIs();
            this.showSuccess(oD.name + " added successfully.");
        },

        onCancelDrug: function () {
            this._oDialog.close();
        
        }

    });
});
