sap.ui.define([
    "com/pharma/inventory/druginventoryapp/controller/BaseController",
    "com/pharma/inventory/druginventoryapp/model/formatter",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (BaseController, formatter, MessageBox, MessageToast) {
    "use strict";

    return BaseController.extend("com.pharma.inventory.druginventoryapp.controller.DrugList", {

        formatter: formatter,

        onInit: function () {
            this._sFilter = "all";
            this._sSearch = "";
            this.getRouter().getRoute("drugList").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function () {
            var sF = this.getDrugModel().getProperty("/activeFilter");
            if (sF) {
                this._sFilter = sF;
                this.getDrugModel().setProperty("/activeFilter", null);
            }
            this._applyAll();
        },

        onSearch: function (oEvent) {
            this._sSearch = oEvent.getParameter("newValue") || "";
            this._applyAll();
        },

        onFilter: function (oEvent) {
            var oBtn = oEvent.getSource();
            var mMap = {
                "All": "all",
                "Expired": "expired",
                "Expiring Soon": "expiring",
                "Low Stock": "low",
                "Tablet": "Tablet",
                "Injection": "Injection",
                "Syrup": "Syrup",
                "Capsule": "Capsule"
            };
            this._sFilter = mMap[oBtn.getText()] || "all";
            var aIds = ["fAll","fExpired","fExpiring","fLow","fTablet","fInject","fSyrup","fCapsule"];
            aIds.forEach(function(id) {
                var b = this.byId(id);
                if (b) b.setType("Default");
            }.bind(this));
            oBtn.setType("Emphasized");
            this._applyAll();
        },

        _applyAll: function () {
            var aDrugs = this.getDrugModel().getProperty("/drugs") || [];
            var that = this;

            var aF = aDrugs.filter(function (d) {
                var s = that.getExpiryStatus(d.expiry, d.quantity);
                if (that._sFilter === "expired")  return s === "expired";
                if (that._sFilter === "expiring") return s === "expiring";
                if (that._sFilter === "low")      return d.quantity <= 10;
                if (["Tablet","Injection","Syrup","Capsule"].indexOf(that._sFilter) >= 0)
                    return d.category === that._sFilter;
                return true;
            });

            if (this._sSearch) {
                var q = this._sSearch.toLowerCase();
                aF = aF.filter(function(d) {
                    return d.name.toLowerCase().indexOf(q) >= 0 ||
                           d.batch.toLowerCase().indexOf(q) >= 0 ||
                           (d.manufacturer || "").toLowerCase().indexOf(q) >= 0 ||
                           (d.plant || "").toLowerCase().indexOf(q) >= 0 ||
                           d.category.toLowerCase().indexOf(q) >= 0;
                });
            }

            this.getDrugModel().setProperty("/filteredDrugs", aF);

            var oTable = this.byId("drugTable");
            if (oTable) {
                var oBindingInfo = oTable.getBindingInfo("items");
                oTable.bindItems({
                    path: "drugModel>/filteredDrugs",
                    template: oBindingInfo.template
                });
            }

            var oCount = this.byId("recordCount");
            if (oCount) oCount.setText(aF.length + " record(s)");
        },

        onDrugRowPress: function (oEvent) {
            var sId = oEvent.getSource().getBindingContext("drugModel").getProperty("id");
            this.getRouter().navTo("drugDetail", { drugId: sId });
        },

        onAddDrug: function () {
            this._openDialog("add", {
                id: "", name: "", batch: "", category: "Tablet",
                plant: "", quantity: 0, expiry: "",
                manufacturer: "", storage: "Room Temperature",
                mfg: "", price: 0, notes: ""
            });
        },

        onEditDrug: function (oEvent) {
            oEvent.stopPropagation();
            var oCtx = oEvent.getSource().getParent().getParent().getBindingContext("drugModel");
            var oD = Object.assign({}, oCtx.getObject());
            this._openDialog("edit", oD);
        },

        onDeleteDrug: function (oEvent) {
            oEvent.stopPropagation();
            var oCtx = oEvent.getSource().getParent().getParent().getBindingContext("drugModel");
            var oD = oCtx.getObject();
            var that = this;
            MessageBox.confirm("Delete '" + oD.name + "'? This cannot be undone.", {
                onClose: function (a) {
                    if (a === MessageBox.Action.OK) {
                        var aNew = that.getDrugModel().getProperty("/drugs")
                            .filter(function(x){ return x.id !== oD.id; });
                        that.getDrugModel().setProperty("/drugs", aNew);
                        that._applyAll();
                        MessageToast.show(oD.name + " deleted.");
                    }
                }
            });
        },

        _openDialog: function (sMode, oD) {
            this.getDrugModel().setProperty("/editMode", sMode);
            this.getDrugModel().setProperty("/currentDrug", oD);
            if (!this._oDialog) {
                this._oDialog = sap.ui.xmlfragment(
                    "com.pharma.inventory.druginventoryapp.fragment.DrugDialog", this
                );
                this.getView().addDependent(this._oDialog);
            }
            this._oDialog.setTitle(sMode === "add" ? "Add New Drug" : "Edit Drug");
            this._oDialog.open();
        },

        onSaveDrug: function () {
            var oD = this.getDrugModel().getProperty("/currentDrug");
            if (!oD.name || !oD.batch || !oD.expiry) {
                MessageBox.error("Please fill in Name, Batch ID and Expiry Date.");
                return;
            }
            var aD = this.getDrugModel().getProperty("/drugs");
            if (this.getDrugModel().getProperty("/editMode") === "add") {
                oD.id = "D" + Date.now();
                aD.push(oD);
                MessageToast.show(oD.name + " added successfully.");
            } else {
                var i = aD.findIndex(function(x){ return x.id === oD.id; });
                if (i >= 0) aD[i] = oD;
                MessageToast.show(oD.name + " updated.");
            }
            this.getDrugModel().setProperty("/drugs", aD);
            this._oDialog.close();
            this._applyAll();
        },

        onCancelDrug: function () {
            this._oDialog.close();
        },

        onRefresh: function () {
            this._sSearch = "";
            this._sFilter = "all";
            this.byId("searchField").setValue("");
            this._applyAll();
            MessageToast.show("List refreshed.");
        },

        onExportCSV: function () {
            var aD = this.getDrugModel().getProperty("/filteredDrugs")
                  || this.getDrugModel().getProperty("/drugs") || [];
            var s = "Name,Batch,Category,Plant,Qty,Expiry,Manufacturer,Storage,Price,Notes\n"
                + aD.map(function(d) {
                    return [d.name, d.batch, d.category, d.plant, d.quantity,
                        d.expiry, d.manufacturer, d.storage, d.price, d.notes]
                        .map(function(v){ return '"' + String(v || "").replace(/"/g, '""') + '"'; })
                        .join(",");
                }).join("\n");
            var a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([s], { type: "text/csv" }));
            a.download = "drugs_" + new Date().toISOString().slice(0, 10) + ".csv";
            a.click();
            MessageToast.show("Exported " + aD.length + " records.");
        }

    });
});
