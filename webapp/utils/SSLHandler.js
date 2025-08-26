sap.ui.define([
	"sap/ui/base/Object"
], function(BaseObject) {
	"use strict";

	return BaseObject.extend("SHOP_FLOORSHOP_FLOOR.utils.SSLHandler", {
		
		constructor: function() {
			BaseObject.call(this);
		},

		/**
		 * Handle SSL certificate errors by providing fallback options
		 * @param {string} sOriginalUrl - The original HTTPS URL
		 * @param {function} fnCallback - Callback function with fallback URL
		 */
		handleSSLError: function(sOriginalUrl, fnCallback) {
			if (!sOriginalUrl || sOriginalUrl.indexOf("https://") !== 0) {
				fnCallback(sOriginalUrl);
				return;
			}

			// Try HTTP fallback for development
			var sFallbackUrl = sOriginalUrl.replace("https://", "http://");
			
			console.warn("SSL certificate error detected. Trying HTTP fallback for development.");
			console.warn("Original URL:", sOriginalUrl);
			console.warn("Fallback URL:", sFallbackUrl);
			
			fnCallback(sFallbackUrl);
		},

		/**
		 * Check if we're in a development environment
		 * @returns {boolean} True if in development
		 */
		isDevelopmentEnvironment: function() {
			// Check if we're running locally or in development
			var sHostname = window.location.hostname;
			return sHostname === "localhost" || 
				   sHostname === "127.0.0.1" || 
				   sHostname.indexOf("dev") !== -1 ||
				   sHostname.indexOf("test") !== -1;
		},

		/**
		 * Get appropriate service URL based on environment
		 * @param {string} sServiceUrl - The service URL from manifest
		 * @returns {string} The appropriate URL for the environment
		 */
		getServiceUrl: function(sServiceUrl) {
			if (this.isDevelopmentEnvironment() && sServiceUrl.indexOf("https://") === 0) {
				// In development, try HTTP first to avoid SSL issues
				return sServiceUrl.replace("https://", "http://");
			}
			return sServiceUrl;
		}
	});
});
