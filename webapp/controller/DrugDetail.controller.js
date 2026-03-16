sap.ui.define([
    "com/pharma/inventory/druginventoryapp/controller/BaseController",
    "com/pharma/inventory/druginventoryapp/model/formatter",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (BaseController, formatter, MessageBox, MessageToast) {
    "use strict";

    return BaseController.extend("com.pharma.inventory.druginventoryapp.controller.DrugDetail", {

        formatter: formatter,

        onInit: function () {
            this.getRouter().getRoute("drugDetail").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function (oEvent) {
            var sId    = oEvent.getParameter("arguments").drugId;
            var aDrugs = this.getDrugModel().getProperty("/drugs") || [];
            var oDrug  = aDrugs.filter(function(d){ return String(d.id) === String(sId); })[0];
            if (oDrug) {
                this.getDrugModel().setProperty("/currentDrug", Object.assign({}, oDrug));
            } else {
                MessageBox.error("Drug not found.", {
                    onClose: function(){ this.getRouter().navTo("drugList"); }.bind(this)
                });
            }
        },

        onEditDrug: function () {
            this.getDrugModel().setProperty("/editMode", "edit");
            if (!this._oDialog) {
                this._oDialog = sap.ui.xmlfragment(
                    "com.pharma.inventory.druginventoryapp.fragment.DrugDialog", this
                );
                this.getView().addDependent(this._oDialog);
            }
            this._oDialog.setTitle("Edit Drug");
            this._oDialog.open();
        },

        onSaveDrug: function () {
            var oD = this.getDrugModel().getProperty("/currentDrug");
            if (!oD.name || !oD.batch || !oD.expiry) {
                MessageBox.error("Please fill in Name, Batch ID and Expiry Date.");
                return;
            }
            var aD = this.getDrugModel().getProperty("/drugs");
            var i  = aD.findIndex(function(x){ return x.id === oD.id; });
            if (i >= 0) aD[i] = oD;
            this.getDrugModel().setProperty("/drugs", aD);
            this.getDrugModel().setProperty("/currentDrug", Object.assign({}, oD));
            this._oDialog.close();
            MessageToast.show(oD.name + " updated.");
        },

        onCancelDrug: function () {
            this._oDialog.close();
        },

        onDeleteDrug: function () {
            var oD   = this.getDrugModel().getProperty("/currentDrug");
            var that = this;
            MessageBox.confirm("Delete '" + oD.name + "'? This cannot be undone.", {
                onClose: function (a) {
                    if (a === MessageBox.Action.OK) {
                        var aNew = that.getDrugModel().getProperty("/drugs")
                            .filter(function(x){ return x.id !== oD.id; });
                        that.getDrugModel().setProperty("/drugs", aNew);
                        MessageToast.show(oD.name + " deleted.");
                        that.getRouter().navTo("drugList");
                    }
                }
            });
        }

    });
});
