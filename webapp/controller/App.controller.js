sap.ui.define([
    "com/pharma/inventory/druginventoryapp/controller/BaseController"
], function (BaseController) {
    "use strict";

    return BaseController.extend("com.pharma.inventory.druginventoryapp.controller.App", {
        onInit: function () {
            this.getView().addStyleClass(
                this.getOwnerComponent().getContentDensityClass()
            );
        }
    });
});
