sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/core/routing/History",
	"sap/m/MessageToast"
], function(Controller, History, MessageToast) {
	"use strict";

	return Controller.extend("SHOP_FLOORSHOP_FLOOR.controller.App", {
		
		onInit: function() {
			// Router is already initialized in Component.js
			// No need to initialize again here
		},

		onAfterRendering: function() {
			// Check if user is already logged in
			var isLoggedIn = this.getView().getModel("localModel") ? 
				this.getView().getModel("localModel").getProperty("/isLoggedIn") : false;
			
			if (!isLoggedIn) {
				this.getRouter().navTo("login");
			}
		},

		onNavBack: function() {
			var oHistory = History.getInstance();
			var sPreviousHash = oHistory.getPreviousHash();

			if (sPreviousHash !== undefined) {
				window.history.go(-1);
			} else {
				this.getRouter().navTo("dashboard", {}, true);
			}
		},

		getRouter: function() {
			return this.getOwnerComponent().getRouter();
		}
	});
});