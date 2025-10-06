sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/format/DateFormat"
], (Controller, DateFormat) => {
  "use strict";

  return Controller.extend("practice.ui5.project1.controller.first", {
    onInit() {},

    onNewPress: function () {
      this.getOwnerComponent().getRouter().navTo("view1");
    },

    formatDate: function(sDate) {
      if (!sDate) return "";
      var aParts = sDate.split("-");
      if (aParts.length !== 3) return sDate;
      var oDate = new Date(aParts[0], aParts[1] - 1, aParts[2]);
      var oDateFormat = DateFormat.getDateInstance({pattern: "dd-MM-yyyy"});
      return oDateFormat.format(oDate);
    }

  });
});
