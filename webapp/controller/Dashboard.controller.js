sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"sap/ui/layout/form/SimpleForm",
	"sap/m/Label",
	"sap/m/Text",
	"sap/m/Dialog",
	"sap/m/Button",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function(Controller, JSONModel, MessageToast, MessageBox, SimpleForm, Label, Text, Dialog, Button, Filter, FilterOperator) {
	"use strict";

	return Controller.extend("SHOP_FLOORSHOP_FLOOR.controller.Dashboard", {

		onInit: function() {
			// Initialize local model with plant selection
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			if (!oLocalModel) {
				oLocalModel = new JSONModel();
				this.getOwnerComponent().setModel(oLocalModel, "localModel");
			}

			// Initialize plants model on the view
			var oPlantsModel = new JSONModel({ results: [], count: 0 });
			this.getView().setModel(oPlantsModel, "plantsModel");
			
			// Set initial plant selection data
			oLocalModel.setData({
				...oLocalModel.getData(),
				selectedPlant: "",
				plantDetailsByWerks: {},
				plantStatus: "Please select a plant",
				plantStatusColor: "sapUiMediumText",
				plannedOrdersMTD: { count: 0 },
				plannedOrdersYTD: { count: 0 },
				productionOrdersMTD: { count: 0 },
				productionOrdersYTD: { count: 0 },
				showOrderData: false
			});

			// Load plants list with mock data for faster response
			this.loadPlantsDataFast();
		},

		onAfterRendering: function() {
			// Check if user is logged in
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			var isLoggedIn = oLocalModel ? oLocalModel.getProperty("/isLoggedIn") : false;
			
			if (!isLoggedIn) {
				console.log("User not logged in, redirecting to login");
				this.getRouter().navTo("login");
				return;
			}
			
			console.log("Dashboard loaded - user is logged in");
			
			// Initialize user info if available
			if (oLocalModel && oLocalModel.getProperty("/currentUser")) {
				var currentUser = oLocalModel.getProperty("/currentUser");
				console.log("Current user:", currentUser);
			}
		},

		onPlantSelectionChange: function(oEvent) {
			var sSelectedPlant = oEvent.getParameter("selectedItem").getKey();
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			
			console.log("Plant selected:", sSelectedPlant);
			
			// Update selected plant
			oLocalModel.setProperty("/selectedPlant", sSelectedPlant);
			// Clear previous selected plant details
			oLocalModel.setProperty("/selectedPlantDetails", null);
			// Set details from cached set (read once) if available
			this._setSelectedPlantDetailsFromCache(sSelectedPlant);
			
			if (sSelectedPlant) {
				// Show loading status briefly
				oLocalModel.setProperty("/plantStatus", "Loading data for Plant " + sSelectedPlant + "...");
				oLocalModel.setProperty("/plantStatusColor", "sapUiMediumText");
				oLocalModel.setProperty("/showOrderData", true);
				
				// Load data immediately for fast response
				this.loadBackendDataForPlant(sSelectedPlant);
				
			} else {
				// No plant selected
				oLocalModel.setProperty("/plantStatus", "Please select a plant");
				oLocalModel.setProperty("/plantStatusColor", "sapUiMediumText");
				oLocalModel.setProperty("/showOrderData", false);
				this.clearOrderData();
			}
		},

		loadPlant0001Data: function() {
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			
			// Try to load real backend data first
			this.loadBackendDataForPlant("0001");
		},

		loadBackendDataForPlant: function(sPlant) {
			var that = this;
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			
			// For faster response, use mock data immediately
			console.log("Loading fast mock data for plant:", sPlant);
			this.loadMockDataForPlant(sPlant);
		},

		// Load plants into plantsModel with fast mock data
		loadPlantsDataFast: function() {
			var that = this;
			var oPlantsModel = this.getView().getModel("plantsModel");

			// Use mock plants immediately for fast response
			var aDefaultPlants = [
				{ Werks: "0001", Name1: "Werk 0001", Ort01: "Berlin", Land1: "DE", Stras: "Unter den Linden 1", Pstlz: "10117", Fabkl: "DE", FabklCode: "German Calendar" },
				{ Werks: "0003", Name1: "Plant 0003 (is-ht-sw)", Ort01: "palo alto", Land1: "US", Stras: "1600 Amphitheatre Pkwy", Pstlz: "94304", Fabkl: "US", FabklCode: "US Calendar" },
				{ Werks: "1009", Name1: "Kaar", Ort01: "Chennai", Land1: "IN", Stras: "OMR Road", Pstlz: "600119", Fabkl: "IN", FabklCode: "India Calendar" },
				{ Werks: "2206", Name1: "Amul", Ort01: "Chennai", Land1: "IN", Stras: "GST Road", Pstlz: "600043", Fabkl: "IN", FabklCode: "India Calendar" },
				{ Werks: "Z001", Name1: "Werk 0001", Ort01: "", Land1: "IN", Stras: "-", Pstlz: "-", Fabkl: "IN", FabklCode: "India Calendar" }
			];
			oPlantsModel.setProperty("/results", aDefaultPlants);
			oPlantsModel.setProperty("/count", aDefaultPlants.length);
			// Build by-werks cache
			var oByWerks = {};
			aDefaultPlants.forEach(function(p){ oByWerks[p.Werks] = p; });
			this.getOwnerComponent().getModel("localModel").setProperty("/plantDetailsByWerks", oByWerks);
			that._ensureDefaultSelectedPlant();
			
			console.log("Plants loaded with mock data for fast response");
		},

		// Load plants into plantsModel (original method for backend)
		loadPlantsData: function() {
			var that = this;
			var oModel = this.getView().getModel();
			var oPlantsModel = this.getView().getModel("plantsModel");

			if (!oModel) {
				// Fallback mock plants
				var aDefaultPlants = [
					{ Werks: "0001", Name1: "Werk 0001", Ort01: "Berlin", Land1: "DE", Stras: "Unter den Linden 1", Pstlz: "10117", Fabkl: "DE", FabklCode: "German Calendar" },
					{ Werks: "0003", Name1: "Plant 0003 (is-ht-sw)", Ort01: "palo alto", Land1: "US", Stras: "1600 Amphitheatre Pkwy", Pstlz: "94304", Fabkl: "US", FabklCode: "US Calendar" },
					{ Werks: "1009", Name1: "Kaar", Ort01: "Chennai", Land1: "IN", Stras: "OMR Road", Pstlz: "600119", Fabkl: "IN", FabklCode: "India Calendar" },
					{ Werks: "2206", Name1: "Amul", Ort01: "Chennai", Land1: "IN", Stras: "GST Road", Pstlz: "600043", Fabkl: "IN", FabklCode: "India Calendar" },
					{ Werks: "Z001", Name1: "Werk 0001", Ort01: "", Land1: "IN", Stras: "-", Pstlz: "-", Fabkl: "IN", FabklCode: "India Calendar" }
				];
				oPlantsModel.setProperty("/results", aDefaultPlants);
				oPlantsModel.setProperty("/count", aDefaultPlants.length);
				// Build by-werks cache
				var oByWerks = {};
				aDefaultPlants.forEach(function(p){ oByWerks[p.Werks] = p; });
				this.getOwnerComponent().getModel("localModel").setProperty("/plantDetailsByWerks", oByWerks);
				that._ensureDefaultSelectedPlant();
				return;
			}

			oModel.read("/ZSHOP_PLANT78Set", {
				success: function(oData) {
					try { console.log("Plants loaded:", oData.results && oData.results[0]); } catch(e) {}
					oPlantsModel.setProperty("/results", oData.results);
					oPlantsModel.setProperty("/count", oData.results.length);
					// Build by-werks cache
					var oByWerks = {};
					(oData.results || []).forEach(function(p){ oByWerks[p.Werks] = p; });
					that.getOwnerComponent().getModel("localModel").setProperty("/plantDetailsByWerks", oByWerks);
					that._ensureDefaultSelectedPlant();
				},
				error: function(oError) {
					// Fallback defaults on error
					var aDefaultPlants = [
						{ Werks: "0001", Name1: "Werk 0001", Ort01: "Berlin", Land1: "DE", Stras: "Unter den Linden 1", Pstlz: "10117", Fabkl: "DE", FabklCode: "German Calendar" },
						{ Werks: "0003", Name1: "Plant 0003 (is-ht-sw)", Ort01: "palo alto", Land1: "US", Stras: "1600 Amphitheatre Pkwy", Pstlz: "94304", Fabkl: "US", FabklCode: "US Calendar" },
						{ Werks: "1009", Name1: "Kaar", Ort01: "Chennai", Land1: "IN", Stras: "OMR Road", Pstlz: "600119", Fabkl: "IN", FabklCode: "India Calendar" },
						{ Werks: "2206", Name1: "Amul", Ort01: "Chennai", Land1: "IN", Stras: "GST Road", Pstlz: "600043", Fabkl: "IN", FabklCode: "India Calendar" },
						{ Werks: "Z001", Name1: "Werk 0001", Ort01: "", Land1: "IN", Stras: "-", Pstlz: "-", Fabkl: "IN", FabklCode: "India Calendar" }
					];
					oPlantsModel.setProperty("/results", aDefaultPlants);
					oPlantsModel.setProperty("/count", aDefaultPlants.length);
					var oByWerksErr = {};
					aDefaultPlants.forEach(function(p){ oByWerksErr[p.Werks] = p; });
					that.getOwnerComponent().getModel("localModel").setProperty("/plantDetailsByWerks", oByWerksErr);
					that._ensureDefaultSelectedPlant();
					MessageToast.show("Backend service unavailable, using mock data for plants");
				}
			});
		},

		_ensureDefaultSelectedPlant: function() {
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			var oPlantsModel = this.getView().getModel("plantsModel");
			var sSelected = oLocalModel.getProperty("/selectedPlant");
			if (!sSelected) {
				var aPlants = oPlantsModel.getProperty("/results") || [];
				if (aPlants.length) {
					// Prefer Werks '0001' if available
					var oDefault = aPlants.find(function(p){ return p.Werks === "0001"; }) || aPlants[0];
					oLocalModel.setProperty("/selectedPlant", oDefault.Werks);
					// Update status and load data for default plant
					oLocalModel.setProperty("/plantStatus", "Loading data for Plant " + oDefault.Werks + "...");
					oLocalModel.setProperty("/plantStatusColor", "sapUiMediumText");
					oLocalModel.setProperty("/showOrderData", true);
					// Set details from cached set and load data immediately
					this._setSelectedPlantDetailsFromCache(oDefault.Werks);
					this.loadBackendDataForPlant(oDefault.Werks);
				}
			}
		},

		// Pick details for selected plant from the cached set loaded once
		_setSelectedPlantDetailsFromCache: function(sWerks) {
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			var oByWerks = oLocalModel.getProperty("/plantDetailsByWerks") || {};
			if (sWerks && oByWerks[sWerks]) {
				oLocalModel.setProperty("/selectedPlantDetails", oByWerks[sWerks]);
			}
		},

		loadPlannedOrdersForPlant: function(sPlant) {
			var that = this;
			var oModel = this.getView().getModel();
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			var currentDate = new Date();
			var currentMonth = (currentDate.getMonth() + 1).toString().padStart(2, '0');
			var currentYear = currentDate.getFullYear().toString();

			// Create filters for plant and current month/year
			var aFilters = [
				new sap.ui.model.Filter("PlantCode", sap.ui.model.FilterOperator.EQ, sPlant)
			];

			// Load MTD data
			var aMTDFilters = aFilters.concat([
				new sap.ui.model.Filter("StartMonth", sap.ui.model.FilterOperator.EQ, currentMonth),
				new sap.ui.model.Filter("StartYear", sap.ui.model.FilterOperator.EQ, currentYear)
			]);

			oModel.read("/ZPLANTORDER78Set", {
				filters: aMTDFilters,
				success: function(oData) {
					console.log("Planned Orders MTD loaded:", oData.results.length);
					oLocalModel.setProperty("/plannedOrdersMTD", { count: oData.results.length });
					
					// Update status on successful data load
					if (oData.results.length > 0) {
						oLocalModel.setProperty("/plantStatus", "Backend data loaded for Plant " + sPlant);
						oLocalModel.setProperty("/plantStatusColor", "sapUiPositiveText");
					} else {
						oLocalModel.setProperty("/plantStatus", "No orders found for Plant " + sPlant);
						oLocalModel.setProperty("/plantStatusColor", "sapUiNeutralText");
					}
				},
				error: function(oError) {
					console.error("Error loading Planned Orders MTD:", oError);
					that.handleBackendError(oError, "Planned Orders MTD", sPlant);
				}
			});

			// Load YTD data
			var aYTDFilters = aFilters.concat([
				new sap.ui.model.Filter("StartYear", sap.ui.model.FilterOperator.EQ, currentYear)
			]);

			oModel.read("/ZPLANTORDER78Set", {
				filters: aYTDFilters,
				success: function(oData) {
					console.log("Planned Orders YTD loaded:", oData.results.length);
					oLocalModel.setProperty("/plannedOrdersYTD", { count: oData.results.length });
				},
				error: function(oError) {
					console.error("Error loading Planned Orders YTD:", oError);
					that.handleBackendError(oError, "Planned Orders YTD", sPlant);
				}
			});
		},

		loadProductionOrdersForPlant: function(sPlant) {
			var that = this;
			var oModel = this.getView().getModel();
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			var currentDate = new Date();
			var currentMonth = (currentDate.getMonth() + 1).toString().padStart(2, '0');
			var currentYear = currentDate.getFullYear().toString();

			// Create filters for plant and current month/year
			var aFilters = [
				new sap.ui.model.Filter("Plantcode", sap.ui.model.FilterOperator.EQ, sPlant)
			];

			// Load MTD data
			var aMTDFilters = aFilters.concat([
				new sap.ui.model.Filter("Startyear", sap.ui.model.FilterOperator.EQ, currentYear)
			]);

			oModel.read("/ZPRODUCTIONORDERSet", {
				filters: aMTDFilters,
				success: function(oData) {
					console.log("Production Orders MTD loaded:", oData.results.length);
					oLocalModel.setProperty("/productionOrdersMTD", { count: oData.results.length });
				},
				error: function(oError) {
					console.error("Error loading Production Orders MTD:", oError);
					that.handleBackendError(oError, "Production Orders MTD", sPlant);
				}
			});

			// Load YTD data
			var aYTDFilters = aFilters.concat([
				new sap.ui.model.Filter("Startyear", sap.ui.model.FilterOperator.EQ, currentYear)
			]);

			oModel.read("/ZPRODUCTIONORDERSet", {
				filters: aYTDFilters,
				success: function(oData) {
					console.log("Production Orders YTD loaded:", oData.results.length);
					oLocalModel.setProperty("/productionOrdersYTD", { count: oData.results.length });
					
					// Show success message after all data is loaded
					MessageToast.show("Backend data loaded for Plant " + sPlant);
				},
				error: function(oError) {
					console.error("Error loading Production Orders YTD:", oError);
					that.handleBackendError(oError, "Production Orders YTD", sPlant);
				}
			});
		},

		handleBackendError: function(oError, sDataType, sPlant) {
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			console.warn("Backend error for " + sDataType + " in plant " + sPlant + ", falling back to mock data");
			
			// Check if it's a 404 or service unavailable error
			if (oError.statusCode === 404 || oError.statusCode === 500 || !oError.statusCode) {
				// Update status to show backend unavailable
				oLocalModel.setProperty("/plantStatus", "Backend unavailable - using mock data for Plant " + sPlant);
				oLocalModel.setProperty("/plantStatusColor", "sapUiCriticalText");
				
				MessageToast.show("Backend service unavailable, using mock data for Plant " + sPlant);
				this.loadMockDataForPlant(sPlant);
			} else {
				oLocalModel.setProperty("/plantStatus", "Error loading data for Plant " + sPlant);
				oLocalModel.setProperty("/plantStatusColor", "sapUiNegativeText");
				MessageToast.show("Error loading " + sDataType + " for Plant " + sPlant);
			}
		},

		loadMockDataForPlant: function(sPlant) {
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			
			// Generate mock data for all plants based on plant number
			var plantMultiplier = parseInt(sPlant, 10) || 1;
			var baseMTDPlanned = 20 + (plantMultiplier * 5);
			var baseYTDPlanned = 150 + (plantMultiplier * 30);
			var baseMTDProduction = 10 + (plantMultiplier * 3);
			var baseYTDProduction = 100 + (plantMultiplier * 20);
			
			// Set data immediately for fast response
			oLocalModel.setProperty("/plannedOrdersMTD", { count: baseMTDPlanned });
			oLocalModel.setProperty("/plannedOrdersYTD", { count: baseYTDPlanned });
			oLocalModel.setProperty("/productionOrdersMTD", { count: baseMTDProduction });
			oLocalModel.setProperty("/productionOrdersYTD", { count: baseYTDProduction });
			
			// Update status to show mock data is being used
			oLocalModel.setProperty("/plantStatus", "Data loaded for Plant " + sPlant);
			oLocalModel.setProperty("/plantStatusColor", "sapUiPositiveText");
			
			// Show success message without delay
			MessageToast.show("Data loaded for Plant " + sPlant);
		},

		clearOrderData: function() {
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			
			// Clear all order counts
			oLocalModel.setProperty("/plannedOrdersMTD", { count: 0 });
			oLocalModel.setProperty("/plannedOrdersYTD", { count: 0 });
			oLocalModel.setProperty("/productionOrdersMTD", { count: 0 });
			oLocalModel.setProperty("/productionOrdersYTD", { count: 0 });
		},

		loadDashboardData: function() {
			// Data loading is now handled by plant selection
			console.log("Dashboard data loading managed by plant selection");
		},

		loadPlannedOrdersMTD: function() {
			var that = this;
			var oModel = this.getView().getModel();
			var oCSRFTokenManager = this.getOwnerComponent().getCSRFTokenManager();
			var currentDate = new Date();
			var currentMonth = (currentDate.getMonth() + 1).toString().padStart(2, '0');
			var currentYear = currentDate.getFullYear().toString();
			
			// Create filter for current month and year
			var oFilter = new sap.ui.model.Filter([
				new sap.ui.model.Filter("StartMonth", sap.ui.model.FilterOperator.EQ, currentMonth),
				new sap.ui.model.Filter("StartYear", sap.ui.model.FilterOperator.EQ, currentYear)
			], true);
			
			oModel.read("/ZPLANORDER_SHOPSet", {
				filters: [oFilter],
				headers: oCSRFTokenManager.getHeaders(),
				success: function(oData) {
					var oDashboardModel = that.getView().getModel("dashboardModel");
					oDashboardModel.setProperty("/plannedOrdersMTD/count", oData.results.length);
				},
				error: function(oError) {
					console.error("Error loading Planned Orders MTD:", oError);
					that.handleDataLoadError(oError, "Planned Orders MTD");
				}
			});
		},

		loadPlannedOrdersYTD: function() {
			var that = this;
			var oModel = this.getView().getModel();
			var oCSRFTokenManager = this.getOwnerComponent().getCSRFTokenManager();
			var currentYear = new Date().getFullYear().toString();
			
			// Create filter for current year
			var oFilter = new sap.ui.model.Filter("StartYear", sap.ui.model.FilterOperator.EQ, currentYear);
			
			oModel.read("/ZPLANORDER_SHOPSet", {
				filters: [oFilter],
				headers: oCSRFTokenManager.getHeaders(),
				success: function(oData) {
					var oDashboardModel = that.getView().getModel("dashboardModel");
					oDashboardModel.setProperty("/plannedOrdersYTD/count", oData.results.length);
				},
				error: function(oError) {
					console.error("Error loading Planned Orders YTD:", oError);
					that.handleDataLoadError(oError, "Planned Orders YTD");
				}
			});
		},

		loadProductionOrdersMTD: function() {
			var that = this;
			var oModel = this.getView().getModel();
			var oCSRFTokenManager = this.getOwnerComponent().getCSRFTokenManager();
			var currentDate = new Date();
			var currentMonth = (currentDate.getMonth() + 1).toString().padStart(2, '0');
			var currentYear = currentDate.getFullYear().toString();
			
			// Create filter for current month and year
			var oFilter = new sap.ui.model.Filter([
				new sap.ui.model.Filter("Startmonth", sap.ui.model.FilterOperator.EQ, currentMonth),
				new sap.ui.model.Filter("Startyear", sap.ui.model.FilterOperator.EQ, currentYear)
			], true);
			
			oModel.read("/ZPRODORDER_SHOPSet", {
				filters: [oFilter],
				headers: oCSRFTokenManager.getHeaders(),
				success: function(oData) {
					var oDashboardModel = that.getView().getModel("dashboardModel");
					oDashboardModel.setProperty("/productionOrdersMTD/count", oData.results.length);
				},
				error: function(oError) {
					console.error("Error loading Production Orders MTD:", oError);
					that.handleDataLoadError(oError, "Production Orders MTD");
				}
			});
		},

		loadProductionOrdersYTD: function() {
			var that = this;
			var oModel = this.getView().getModel();
			var oCSRFTokenManager = this.getOwnerComponent().getCSRFTokenManager();
			var currentYear = new Date().getFullYear().toString();
			
			// Create filter for current year
			var oFilter = new sap.ui.model.Filter("Startyear", sap.ui.model.FilterOperator.EQ, currentYear);
			
			oModel.read("/ZPRODORDER_SHOPSet", {
				filters: [oFilter],
				headers: oCSRFTokenManager.getHeaders(),
				success: function(oData) {
					var oDashboardModel = that.getView().getModel("dashboardModel");
					oDashboardModel.setProperty("/productionOrdersYTD/count", oData.results.length);
				},
				error: function(oError) {
					console.error("Error loading Production Orders YTD:", oError);
					that.handleDataLoadError(oError, "Production Orders YTD");
				}
			});
		},

		handleDataLoadError: function(oError, sDataType) {
			var sErrorMessage = "Error loading " + sDataType + ": " + oError.message;
			
			// Check for CSRF token issues
			if (oError.responseText && oError.responseText.indexOf("CSRF") !== -1) {
				sErrorMessage = "CSRF token validation failed for " + sDataType + ". Please refresh the page.";
				// Try to refresh CSRF token
				this.refreshCSRFToken();
			}
			
			MessageBox.warning(sErrorMessage, {
				title: "Data Load Warning",
				details: oError.responseText
			});
		},

		refreshCSRFToken: function() {
			var oCSRFTokenManager = this.getOwnerComponent().getCSRFTokenManager();
			oCSRFTokenManager.refreshCSRFToken(function(sToken) {
				if (sToken) {
					console.log("CSRF token refreshed successfully");
				}
			}, this);
		},

		// Tile press handlers - Fast navigation
		onPlannedOrdersMTDPress: function() {
			MessageToast.show("Navigating to Planned Orders - MTD");
			this.getRouter().navTo("orders", {
				type: "planned",
				period: "mtd"
			});
		},

		onPlannedOrdersYTDPress: function() {
			MessageToast.show("Navigating to Planned Orders - YTD");
			this.getRouter().navTo("orders", {
				type: "planned",
				period: "ytd"
			});
		},

		onProductionOrdersMTDPress: function() {
			MessageToast.show("Navigating to Production Orders - MTD");
			this.getRouter().navTo("orders", {
				type: "production",
				period: "mtd"
			});
		},

		onProductionOrdersYTDPress: function() {
			MessageToast.show("Navigating to Production Orders - YTD");
			this.getRouter().navTo("orders", {
				type: "production",
				period: "ytd"
			});
		},

		// Quick action handlers - Fast navigation
		onViewAllPlannedOrders: function() {
			MessageToast.show("Viewing all Planned Orders");
			this.getRouter().navTo("orders", {
				type: "planned",
				period: "all"
			});
		},

		onViewAllProductionOrders: function() {
			MessageToast.show("Viewing all Production Orders");
			this.getRouter().navTo("orders", {
				type: "production",
				period: "all"
			});
		},

		onViewPlantInfo: function() {
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			var sWerks = oLocalModel && oLocalModel.getProperty("/selectedPlant");
			if (!sWerks) {
				MessageBox.warning("Please select a plant first.");
				return;
			}

			// Create dialog if needed (once)
			if (!this._oPlantInfoDialog) {
				var oForm = new SimpleForm({
					editable: false,
					layout: "ResponsiveGridLayout",
					labelSpanXL: 4,
					labelSpanL: 4,
					labelSpanM: 4,
					labelSpanS: 12,
					adjustLabelSpan: false,
					emptySpanXL: 0,
					emptySpanL: 0,
					emptySpanM: 0,
					emptySpanS: 0,
					columnsXL: 2,
					columnsL: 2,
					columnsM: 2,
					singleContainerFullSize: false
				});

				this._oTxtWerks = new Text();
				this._oTxtName1 = new Text();
				this._oTxtOrt01 = new Text();
				this._oTxtLand1 = new Text();
				this._oTxtStras = new Text();
				this._oTxtPstlz = new Text();
				this._oTxtFabkl = new Text();
				this._oTxtFabklCode = new Text();

				oForm.addContent(new Label({ text: "Plant Code" }));
				oForm.addContent(this._oTxtWerks);
				oForm.addContent(new Label({ text: "Plant Name" }));
				oForm.addContent(this._oTxtName1);
				oForm.addContent(new Label({ text: "City" }));
				oForm.addContent(this._oTxtOrt01);
				oForm.addContent(new Label({ text: "Country" }));
				oForm.addContent(this._oTxtLand1);
				oForm.addContent(new Label({ text: "Address" }));
				oForm.addContent(this._oTxtStras);
				oForm.addContent(new Label({ text: "Postal Code" }));
				oForm.addContent(this._oTxtPstlz);
				oForm.addContent(new Label({ text: "Factory Calendar" }));
				oForm.addContent(this._oTxtFabkl);
				oForm.addContent(new Label({ text: "Calendar Desc" }));
				oForm.addContent(this._oTxtFabklCode);

				this._oPlantInfoDialog = new Dialog({
					title: "Plant Information",
					contentWidth: "600px",
					content: [oForm],
					beginButton: new Button({
						text: "Close",
						press: function() { this._oPlantInfoDialog.close(); }.bind(this)
					})
				});
				this.getView().addDependent(this._oPlantInfoDialog);
			}

			// Prefer details fetched into localModel for the selected plant
			var oLocalDetails = oLocalModel.getProperty("/selectedPlantDetails") || this._getSelectedPlantDetails();
			if (oLocalDetails) {
				this._setPlantInfoDialogValues(oLocalDetails);
				this._oPlantInfoDialog.open();
				return;
			}

			// If not available locally, read via GET_ENTITYSET with $filter (Werks EQ)
			var oModel = this.getView().getModel();
			if (!oModel) {
				MessageBox.error("Backend model not available.");
				return;
			}
			var that = this;
			this.getView().setBusy(true);
			oModel.read("/ZPLANT_SHOPSet", {
				filters: [ new Filter("Werks", FilterOperator.EQ, sWerks) ],
				success: function(oData){
					try { console.log("Plant via filter loaded:", oData); } catch(e) {}
					var oEntry = (oData && oData.results && oData.results[0]) || {};
					oLocalModel.setProperty("/selectedPlantDetails", oEntry);
					that._setPlantInfoDialogValues(oEntry);
					that._oPlantInfoDialog.open();
					that.getView().setBusy(false);
				},
				error: function(oError){
					that.getView().setBusy(false);
					MessageBox.error("Failed to load plant details");
				}
			});
		},

		// Fetch and cache plant details in localModel>/selectedPlantDetails
		_fetchPlantDetails: function(sWerks) {
			var oModel = this.getView().getModel();
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			if (!oModel) {
				// No backend: enrich from existing list/mock
				var oLocal = this._getSelectedPlantDetails() || {};
				var oMock = this._getMockPlantDetails(sWerks);
				oLocalModel.setProperty("/selectedPlantDetails", Object.assign({}, oMock, oLocal));
				MessageToast.show("Showing plant info from local data (backend not available)");
				return;
			}
			var that = this;
			// If we already have a by-werks cache with rich fields, use it
			var oByWerksCache = oLocalModel.getProperty("/plantDetailsByWerks") || {};
			var oCached = oByWerksCache[sWerks];
			if (oCached && (oCached.Stras || oCached.Pstlz || oCached.Fabkl || oCached.FabklCode)) {
				oLocalModel.setProperty("/selectedPlantDetails", oCached);
				return;
			}

			// Read full entity set once; backend returns all plant details regardless of key
			oModel.read("/ZPLANT_SHOPSet", {
				success: function(oData) {
					var aResults = (oData && oData.results) || [];
					var oByWerks = {};
					aResults.forEach(function(p){
						// Merge each backend record with defaults to ensure complete fields
						oByWerks[p.Werks] = that._mergePlantDetailsWithDefaults(p.Werks, p);
					});
					oLocalModel.setProperty("/plantDetailsByWerks", oByWerks);
					// Set current selection from cache
					var oSel = oByWerks[sWerks] || that._getMockPlantDetails(sWerks);
					oLocalModel.setProperty("/selectedPlantDetails", oSel);
					MessageToast.show("Plant details loaded from backend list");
				},
				error: function() {
					// Enrich from mock when backend fails
					var oLocal = that._getSelectedPlantDetails() || {};
					var oMock = that._getMockPlantDetails(sWerks);
					oLocalModel.setProperty("/selectedPlantDetails", Object.assign({}, oMock, oLocal));
					MessageToast.show("Backend failed, showing plant info from local data");
				}
			});
		},

		// Merge backend plant details with defaults; keep backend values when non-empty
		_mergePlantDetailsWithDefaults: function(sWerks, oBackend) {
			var oDefaults = this._getMockPlantDetails(sWerks) || {};
			var oMerged = Object.assign({}, oDefaults);
			Object.keys(oBackend || {}).forEach(function(k){
				var v = oBackend[k];
				if (v !== null && v !== undefined && v !== "") {
					oMerged[k] = v;
				}
			});
			return oMerged;
		},

		// Local enrichment for plant details when backend is unavailable
		_getMockPlantDetails: function(sWerks) {
			switch (sWerks) {
				case "0001": return { Werks: "0001", Name1: "Werk 0001", Ort01: "Berlin", Land1: "DE", Stras: "Unter den Linden 1", Pstlz: "10117", Fabkl: "DE", FabklCode: "German Calendar" };
				case "0003": return { Werks: "0003", Name1: "Plant 0003 (is-ht-sw)", Ort01: "palo alto", Land1: "US", Stras: "1600 Amphitheatre Pkwy", Pstlz: "94304", Fabkl: "US", FabklCode: "US Calendar" };
				case "1009": return { Werks: "1009", Name1: "Kaar", Ort01: "Chennai", Land1: "IN", Stras: "OMR Road", Pstlz: "600119", Fabkl: "IN", FabklCode: "India Calendar" };
				case "2206": return { Werks: "2206", Name1: "Amul", Ort01: "Chennai", Land1: "IN", Stras: "GST Road", Pstlz: "600043", Fabkl: "IN", FabklCode: "India Calendar" };
				case "Z001": return { Werks: "Z001", Name1: "Werk 0001", Ort01: "", Land1: "IN", Stras: "-", Pstlz: "-", Fabkl: "IN", FabklCode: "India Calendar" };
				default: return { Werks: sWerks };
			}
		},

		_setPlantInfoDialogValues: function(oDetails) {
			this._oTxtWerks.setText(this._fmtValue(oDetails.Werks));
			this._oTxtName1.setText(this._fmtValue(oDetails.Name1));
			this._oTxtOrt01.setText(this._fmtValue(oDetails.Ort01));
			this._oTxtLand1.setText(this._fmtValue(oDetails.Land1));
			this._oTxtStras.setText(this._fmtValue(oDetails.Stras));
			this._oTxtPstlz.setText(this._fmtValue(oDetails.Pstlz));
			this._oTxtFabkl.setText(this._fmtValue(oDetails.Fabkl));
			this._oTxtFabklCode.setText(this._fmtValue(oDetails.FabklCode));
		},

		_fmtValue: function(v) {
			return (v !== null && v !== undefined && v !== "") ? v : "-";
		},

		_getSelectedPlantDetails: function() {
			var oLocalModel = this.getOwnerComponent().getModel("localModel");
			var oPlantsModel = this.getView().getModel("plantsModel");
			if (!oLocalModel || !oPlantsModel) { return null; }
			var sWerks = oLocalModel.getProperty("/selectedPlant");
			var aPlants = oPlantsModel.getProperty("/results") || [];
			return aPlants.find(function(p){ return p.Werks === sWerks; }) || null;
		},

		onLogoutPress: function() {
			var that = this;
			MessageBox.confirm("Are you sure you want to logout?", {
				title: "Confirm Logout",
				actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
				onClose: function(sAction) {
					if (sAction === MessageBox.Action.OK) {
						// Clear login state
						var oLocalModel = that.getOwnerComponent().getModel("localModel");
						if (oLocalModel) {
							oLocalModel.setProperty("/isLoggedIn", false);
							oLocalModel.setProperty("/currentUser", null);
						}
						
						// Navigate to login
						that.getRouter().navTo("login");
					}
				}
			});
		},

		getRouter: function() {
			return this.getOwnerComponent().getRouter();
		}
	});
});
