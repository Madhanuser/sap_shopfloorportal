sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel",
	"SHOP_FLOORSHOP_FLOOR/utils/CSRFTokenManager",
	"SHOP_FLOORSHOP_FLOOR/utils/SSLHandler"
], function(UIComponent, Device, JSONModel, ODataModel, CSRFTokenManager, SSLHandler) {
	"use strict";

	return UIComponent.extend("SHOP_FLOORSHOP_FLOOR.Component", {

		metadata: {
			manifest: "json"
		},

		/**
		 * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
		 * @public
		 * @override
		 */
		init: function() {
			// call the base component's init function
			UIComponent.prototype.init.apply(this, arguments);

			// create the device model
			var oDeviceModel = new JSONModel(Device);
			oDeviceModel.setDefaultBindingMode("OneWay");
			this.setModel(oDeviceModel, "device");

			// create the local model for session management
			var oLocalModel = new JSONModel({
				isLoggedIn: false,
				currentUser: null
			});
			this.setModel(oLocalModel, "localModel");

			// Initialize CSRF Token Manager
			this._oCSRFTokenManager = new CSRFTokenManager();
			this.setModel(this._oCSRFTokenManager, "csrfTokenManager");

			// Initialize SSL Handler
			this._oSSLHandler = new SSLHandler();

			// Initialize router immediately - don't wait for CSRF
			this.getRouter().initialize();

			// Initialize OData model asynchronously (non-blocking)
			this.initializeODataModelAsync();
		},

		/**
		 * Initialize OData model asynchronously without blocking router
		 * @private
		 */
		initializeODataModelAsync: function() {
			var that = this;
			
			// For faster startup, create mock model immediately
			// This avoids slow backend connections during initialization
			console.log("Creating mock model for fast startup...");
			this.createMockODataModel();
			
			// Optionally try to create real model in background (non-blocking)
			setTimeout(function() {
				that.createODataModelLazy();
			}, 2000); // Delay backend connection attempt
		},

		/**
		 * Initialize OData model with proper CSRF token handling (legacy method)
		 * @private
		 */
		initializeODataModel: function() {
			var that = this;
			
			// First fetch CSRF token (matching Node.js pattern)
			this._oCSRFTokenManager.fetchCSRFToken(function(sToken) {
				if (sToken) {
					console.log("CSRF token fetched during initialization:", sToken.substring(0, 10) + "...");
				} else {
					console.warn("CSRF token not available during initialization, continuing without CSRF protection");
				}
				
				// Now create OData model with proper configuration
				that.createODataModel();
			}, this);
		},

		/**
		 * Create OData model with lazy loading to avoid SSL issues during startup
		 * @private
		 */
		createODataModelLazy: function() {
			var that = this;
			
			try {
				// Get the manifest configuration for the OData service
				var oManifest = this.getManifest();
				var oDataSource = oManifest["sap.app"].dataSources.ZSHOPFLOORPORTAL78_SRV;
				
				// Use SSL handler to get appropriate service URL
				var sServiceUrl = this._oSSLHandler.getServiceUrl(oDataSource.uri);
				
				// Create OData model with lazy loading configuration
				var oODataModel = new ODataModel({
					serviceUrl: sServiceUrl,
					defaultBindingMode: "TwoWay",
					defaultCountMode: "Request",
					useBatch: false,
					refreshAfterChange: true,
					loadMetadataAsync: true, // Load metadata only when needed
					headers: {
						"Accept": "application/json",
						"Content-Type": "application/json",
						"sap-client": "100"
					}
				});

				// Set up error handling for SSL and other issues
				oODataModel.attachRequestFailed(function(oEvent) {
					var oResponse = oEvent.getParameter("response");
					if (oResponse) {
						console.warn("Backend request failed:", oResponse.statusCode, oResponse.statusText);
						
						// Handle SSL certificate errors
						if (oResponse.statusCode === 0 || oResponse.statusText.indexOf("certificate") !== -1) {
							console.warn("SSL certificate error detected. Trying HTTP fallback...");
							that._oSSLHandler.handleSSLError(oDataSource.uri, function(sFallbackUrl) {
								// Create new model with fallback URL
								var oFallbackModel = new ODataModel({
									serviceUrl: sFallbackUrl,
									defaultBindingMode: "TwoWay",
									defaultCountMode: "Request",
									useBatch: false,
									refreshAfterChange: true,
									loadMetadataAsync: true,
									headers: {
										"Accept": "application/json",
										"Content-Type": "application/json",
										"sap-client": "100"
									}
								});
								
								that.setModel(oFallbackModel);
								console.log("OData model recreated with HTTP fallback URL");
							});
						}
					}
				});

				// Set the model
				this.setModel(oODataModel);
				console.log("OData model created with lazy loading to avoid SSL issues during startup");
				
			} catch (e) {
				console.error("Failed to create OData model:", e);
				
				// Create a mock model for development to avoid SSL issues
				this.createMockODataModel();
			}
		},

		/**
		 * Create a mock OData model for development when backend is not available
		 * @private
		 */
		createMockODataModel: function() {
			console.log("Creating mock OData model for development...");
			
			// Create a simple mock model that doesn't try to connect to backend
			var oMockModel = new JSONModel({
				"__metadata": {
					"uri": "mock://service",
					"type": "mock"
				},
				"mock": true,
				"development": true
			});
			
			this.setModel(oMockModel);
			console.log("Mock OData model created for development");
		},

		/**
		 * Refresh CSRF token
		 * @private
		 * @param {sap.ui.model.odata.v2.ODataModel} oModel - The OData model
		 */
		refreshCSRFToken: function(oModel) {
			var that = this;
			this._oCSRFTokenManager.refreshCSRFToken(function(sToken) {
				if (sToken && oModel) {
					oModel.setHeaders(that._oCSRFTokenManager.getHeaders());
				} else {
					// If refresh fails, disable CSRF and continue
					that._oCSRFTokenManager.disableCSRF();
					if (oModel) {
						oModel.setHeaders(that._oCSRFTokenManager.getHeaders());
					}
				}
			}, this);
		},

		/**
		 * Get CSRF Token Manager instance
		 * @public
		 * @returns {SHOP_FLOORSHOP_FLOOR.utils.CSRFTokenManager} The CSRF token manager
		 */
		getCSRFTokenManager: function() {
			return this._oCSRFTokenManager;
		},

		/**
		 * Get SSL Handler instance
		 * @public
		 * @returns {SHOP_FLOORSHOP_FLOOR.utils.SSLHandler} The SSL handler
		 */
		getSSLHandler: function() {
			return this._oSSLHandler;
		},

		/**
		 * Create OData model on demand (for when backend connection is needed)
		 * @public
		 * @param {function} fnCallback - Callback function when model is ready
		 */
		createODataModelOnDemand: function(fnCallback) {
			var that = this;
			
			try {
				console.log("Creating OData model using manifest configuration...");
				
				// Use the manifest configuration directly with SSL handling
				var oODataModel = new ODataModel({
					serviceUrl: "https://AZKTLDS5CP.kcloud.com:44300/sap/opu/odata/SAP/ZSHOPFLOORPORTAL78_SRV/",
					defaultBindingMode: "TwoWay",
					defaultCountMode: "Request",
					useBatch: false,
					refreshAfterChange: true,
					headers: {
						"Accept": "application/json",
						"Content-Type": "application/json",
						"sap-client": "100"
					}
				});

				// Set up error handling for SSL and other issues
				oODataModel.attachRequestFailed(function(oEvent) {
					var oResponse = oEvent.getParameter("response");
					if (oResponse) {
						console.warn("Backend request failed:", oResponse.statusCode, oResponse.statusText);
						
						// Handle SSL certificate errors gracefully
						if (oResponse.statusCode === 0 || oResponse.statusText.indexOf("certificate") !== -1) {
							console.warn("SSL certificate error detected - continuing with mock mode");
							that.createMockODataModel();
							if (fnCallback) {
								fnCallback(null);
							}
						}
					}
				});

				// Set up success handling
				oODataModel.attachRequestCompleted(function(oEvent) {
					console.log("Backend request completed successfully");
				});

				// Set the model
				this.setModel(oODataModel);
				console.log("OData model created successfully");
				
				if (fnCallback) {
					fnCallback(oODataModel);
				}
				
			} catch (e) {
				console.error("Failed to create OData model on demand:", e);
				
				// Create a mock model as fallback
				this.createMockODataModel();
				
				if (fnCallback) {
					fnCallback(null);
				}
			}
		},

		/**
		 * This method can be called to determine whether the sapUiSizeCompact or sapUiSizeCozy
		 * design mode class should be set, which influences the size appearance of some controls.
		 * @public
		 * @return {string} css class, either 'sapUiSizeCompact' or 'sapUiSizeCozy' - or null, if no compact mode is set
		 */
		getContentDensityClass: function() {
			if (this._sContentDensityClass === undefined) {
				// check whether FLP has already set the content density class; do nothing in this case
				if (document.body.classList.contains("sapUiSizeCozy") || document.body.classList.contains("sapUiSizeCompact")) {
					this._sContentDensityClass = "";
				} else if (!Device.support.touch) { // apply "compact" mode for touch devices; "cozy" mode for desktop
					this._sContentDensityClass = "sapUiSizeCompact";
				} else {
					this._sContentDensityClass = "sapUiSizeCozy";
				}
			}
			return this._sContentDensityClass;
		}
	});
});