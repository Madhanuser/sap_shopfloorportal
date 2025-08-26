sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast",
	"sap/m/MessageBox"
], function(Controller, JSONModel, MessageToast, MessageBox) {
	"use strict";

	return Controller.extend("SHOP_FLOORSHOP_FLOOR.controller.Orders", {

		onInit: function() {
			// Initialize orders model
			var oOrdersModel = new JSONModel({
				results: [],
				count: 0
			});
			this.getView().setModel(oOrdersModel, "ordersModel");
			
			// Initialize plants model
			var oPlantsModel = new JSONModel({
				results: [],
				count: 0
			});
			this.getView().setModel(oPlantsModel, "plantsModel");
			
			// Initialize local model for filters
			var oLocalModel = new JSONModel({
				selectedOrderType: "planned",
				selectedPeriod: "mtd",
				selectedMonth: (new Date().getMonth() + 1).toString().padStart(2, '0'),
				selectedYear: new Date().getFullYear().toString(),
				selectedPlant: "0001" // Default plant
			});
			this.getView().setModel(oLocalModel, "localModel");
			
			// Load plant data first
			this.loadPlantsData();
			
			// Get route parameters
			var oRouter = this.getRouter();
			oRouter.attachRoutePatternMatched(this.onRouteMatched, this);
		},

		onRouteMatched: function(oEvent) {
			var oParameters = oEvent.getParameter("arguments");
			var sType = oParameters.type;
			var sPeriod = oParameters.period;
			
			if (sType && sPeriod) {
				var oLocalModel = this.getView().getModel("localModel");
				oLocalModel.setProperty("/selectedOrderType", sType);
				oLocalModel.setProperty("/selectedPeriod", sPeriod);
				
				// Set default values based on period
				if (sPeriod === "mtd") {
					var currentDate = new Date();
					oLocalModel.setProperty("/selectedMonth", (currentDate.getMonth() + 1).toString().padStart(2, '0'));
					oLocalModel.setProperty("/selectedYear", currentDate.getFullYear().toString());
				} else if (sPeriod === "ytd") {
					oLocalModel.setProperty("/selectedYear", new Date().getFullYear().toString());
				}
				
				// Get selected plant from component's local model
				var oComponentLocalModel = this.getOwnerComponent().getModel("localModel");
				if (oComponentLocalModel && oComponentLocalModel.getProperty("/selectedPlant")) {
					var sSelectedPlant = oComponentLocalModel.getProperty("/selectedPlant");
					oLocalModel.setProperty("/selectedPlant", sSelectedPlant);
				}
				
				// Load orders data
				this.loadOrdersData();
			}
		},

		onOrderTypeChange: function(oEvent) {
			// Clear table when order type changes and reload data immediately
			var oOrdersModel = this.getView().getModel("ordersModel");
			oOrdersModel.setProperty("/results", []);
			oOrdersModel.setProperty("/count", 0);
			
			// Reload data immediately for fast response
			this.loadOrdersData();
		},

		onPeriodChange: function(oEvent) {
			// Clear table when period changes and reload data immediately
			var oOrdersModel = this.getView().getModel("ordersModel");
			oOrdersModel.setProperty("/results", []);
			oOrdersModel.setProperty("/count", 0);
			
			// Reload data immediately for fast response
			this.loadOrdersData();
		},

		onMonthChange: function(oEvent) {
			// Clear table when month changes and reload data immediately
			var oOrdersModel = this.getView().getModel("ordersModel");
			oOrdersModel.setProperty("/results", []);
			oOrdersModel.setProperty("/count", 0);
			
			// Reload data immediately for fast response
			this.loadOrdersData();
		},

		onYearChange: function(oEvent) {
			// Clear table when year changes and reload data immediately
			var oOrdersModel = this.getView().getModel("ordersModel");
			oOrdersModel.setProperty("/results", []);
			oOrdersModel.setProperty("/count", 0);
			
			// Reload data immediately for fast response
			this.loadOrdersData();
		},

		onPlantChange: function(oEvent) {
			// Clear table when plant changes and reload data immediately
			var oOrdersModel = this.getView().getModel("ordersModel");
			oOrdersModel.setProperty("/results", []);
			oOrdersModel.setProperty("/count", 0);
			
			// Reload orders for the newly selected plant immediately
			this.loadOrdersData();
		},

		onLoadOrders: function() {
			this.loadOrdersData();
		},

		onRefreshOrders: function() {
			this.loadOrdersData();
		},

		loadPlantsData: function() {
			var oPlantsModel = this.getView().getModel("plantsModel");
			
			// Use fast mock plants data instead of slow backend calls
			var aDefaultPlants = [
				{Werks: "0001", Name1: "Werk 0001", Ort01: "Berlin", Land1: "DE", Stras: "Berliner Alle 103", Pstlz: "10966"},
				{Werks: "0003", Name1: "Plant 0003 (is-ht-sw)", Ort01: "palo alto", Land1: "US", Stras: "123 main street", Pstlz: "94070"},
				{Werks: "1009", Name1: "Kaar", Ort01: "Chennai", Land1: "IN", Stras: "A-1234 Shivalaym street", Pstlz: "524305"},
				{Werks: "2206", Name1: "Amul", Ort01: "Chennai", Land1: "IN", Stras: "A-1234 Shivalaym street", Pstlz: "524305"},
				{Werks: "Z001", Name1: "Werk 0001", Ort01: "", Land1: "IN", Stras: "", Pstlz: ""}
			];
			oPlantsModel.setProperty("/results", aDefaultPlants);
			oPlantsModel.setProperty("/count", aDefaultPlants.length);
			
			console.log("Loaded " + aDefaultPlants.length + " plants with mock data for fast response.");
		},

		loadOrdersData: function() {
			var that = this;
			var oLocalModel = this.getView().getModel("localModel");
			var oOrdersModel = this.getView().getModel("ordersModel");
			
			var sOrderType = oLocalModel.getProperty("/selectedOrderType");
			var sPeriod = oLocalModel.getProperty("/selectedPeriod");
			var sMonth = oLocalModel.getProperty("/selectedMonth");
			var sYear = oLocalModel.getProperty("/selectedYear");
			var sPlant = oLocalModel.getProperty("/selectedPlant") || "0001";
			
			// Show busy indicator briefly
			this.getView().setBusy(true);
			
			// Use fast mock data instead of slow backend calls
			setTimeout(function() {
				that.loadMockOrdersData(sOrderType, sPeriod, sPlant);
			}, 100); // Brief delay for UI feedback
		},

		loadMockOrdersData: function(sOrderType, sPeriod, sPlant) {
			var oOrdersModel = this.getView().getModel("ordersModel");
			
			// Generate mock orders data based on type, period, and plant
			var aMockOrders = [];
			var plantMultiplier = parseInt(sPlant, 10) || 1;
			
			// Mock materials for realistic data
			var aMockMaterials = [
				{ number: "MAT001", description: "Steel Plate 10mm", unit: "PCS" },
				{ number: "MAT002", description: "Aluminum Sheet 5mm", unit: "PCS" },
				{ number: "MAT003", description: "Copper Wire 2.5mm", unit: "M" },
				{ number: "MAT004", description: "Plastic Housing", unit: "PCS" },
				{ number: "MAT005", description: "Electronic Circuit Board", unit: "PCS" },
				{ number: "MAT006", description: "Rubber Gasket", unit: "PCS" },
				{ number: "MAT007", description: "Screw M6x20", unit: "PCS" },
				{ number: "MAT008", description: "Bearing 6205", unit: "PCS" },
				{ number: "MAT009", description: "Motor 1HP", unit: "PCS" },
				{ number: "MAT010", description: "Control Panel", unit: "PCS" }
			];
			
			// Plant names mapping
			var oPlantNames = {
				"0001": "Werk 0001",
				"0003": "Plant 0003 (is-ht-sw)",
				"1009": "Kaar",
				"2206": "Amul",
				"Z001": "Werk 0001"
			};
			
			if (sOrderType === "planned") {
				// Mock planned orders
				var baseCount = 15 + (plantMultiplier * 3);
				if (sPeriod === "mtd") {
					baseCount = Math.floor(baseCount * 0.6);
				} else if (sPeriod === "ytd") {
					baseCount = baseCount * 8;
				} else if (sPeriod === "all") {
					baseCount = baseCount * 12;
				}
				
				for (var i = 1; i <= baseCount; i++) {
					var material = aMockMaterials[i % aMockMaterials.length];
					var startDate = new Date(2024, 0, (i % 28) + 1);
					var endDate = new Date(startDate);
					endDate.setDate(startDate.getDate() + 7 + (i % 14));
					
					aMockOrders.push({
						OrderNo: "PO" + sPlant + "00" + i.toString().padStart(3, '0'),
						MaterialNo: material.number,
						MaterialDesc: material.description,
						OrderQuantity: (100 + (i * 50) + (plantMultiplier * 10)).toString(),
						Unit: material.unit,
						PlantCode: sPlant,
						PlantName: oPlantNames[sPlant] || "Plant " + sPlant,
						StartDate: startDate.toISOString().split('T')[0],
						EndDate: endDate.toISOString().split('T')[0],
						Status: i % 3 === 0 ? "Completed" : (i % 2 === 0 ? "In Progress" : "Pending"),
						Priority: i % 4 === 0 ? "High" : (i % 3 === 0 ? "Medium" : "Low")
					});
				}
			} else {
				// Mock production orders
				var baseCount = 10 + (plantMultiplier * 2);
				if (sPeriod === "mtd") {
					baseCount = Math.floor(baseCount * 0.5);
				} else if (sPeriod === "ytd") {
					baseCount = baseCount * 6;
				} else if (sPeriod === "all") {
					baseCount = baseCount * 10;
				}
				
				for (var i = 1; i <= baseCount; i++) {
					var material = aMockMaterials[i % aMockMaterials.length];
					var startDate = new Date(2024, 0, (i % 28) + 1);
					var endDate = new Date(startDate);
					endDate.setDate(startDate.getDate() + 5 + (i % 10));
					
					aMockOrders.push({
						OrderNo: "PROD" + sPlant + "00" + i.toString().padStart(3, '0'),
						MaterialNo: material.number,
						MaterialDesc: material.description,
						OrderQuantity: (50 + (i * 25) + (plantMultiplier * 5)).toString(),
						Unit: material.unit,
						PlantCode: sPlant,
						PlantName: oPlantNames[sPlant] || "Plant " + sPlant,
						StartDate: startDate.toISOString().split('T')[0],
						EndDate: endDate.toISOString().split('T')[0],
						Status: i % 4 === 0 ? "Completed" : (i % 3 === 0 ? "In Progress" : "Scheduled"),
						Priority: i % 3 === 0 ? "High" : (i % 2 === 0 ? "Medium" : "Low")
					});
				}
			}
			
			// Set the mock data
			oOrdersModel.setProperty("/results", aMockOrders);
			oOrdersModel.setProperty("/count", aMockOrders.length);
			
			// Hide busy indicator
			this.getView().setBusy(false);
			
			// Show success message
			MessageToast.show("Loaded " + aMockOrders.length + " " + sOrderType + " orders for " + sPeriod.toUpperCase());
		},

		handleDataLoadError: function(oError) {
			var sErrorMessage = "Error loading orders: " + oError.message;
			
			// Check for CSRF token issues
			if (oError.responseText && oError.responseText.indexOf("CSRF") !== -1) {
				sErrorMessage = "CSRF token validation failed. Please refresh the page and try again.";
				// Try to refresh CSRF token
				this.refreshCSRFToken();
			}
			
			MessageBox.error(sErrorMessage, {
				title: "Data Load Error",
				details: oError.responseText,
				onClose: function() {
					// Optionally refresh the page to get a new CSRF token
					if (oError.responseText && oError.responseText.indexOf("CSRF") !== -1) {
						window.location.reload();
					}
				}
			});
		},

		refreshCSRFToken: function() {
			var oCSRFTokenManager = this.getOwnerComponent().getCSRFTokenManager();
			if (oCSRFTokenManager && oCSRFTokenManager.refreshCSRFToken) {
				oCSRFTokenManager.refreshCSRFToken(function(sToken) {
					if (sToken) {
						console.log("CSRF token refreshed successfully");
					}
				}, this);
			} else {
				console.log("CSRF token manager not available");
			}
		},

		onNavBack: function() {
			window.history.go(-1);
		},

		onBackToDashboard: function() {
			this.getRouter().navTo("dashboard");
		},

		getRouter: function() {
			return this.getOwnerComponent().getRouter();
		}
	});
});
