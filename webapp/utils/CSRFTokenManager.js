sap.ui.define([
    "sap/ui/base/Object",
    "sap/m/MessageBox"
], function (BaseObject, MessageBox) {
    "use strict";

    return BaseObject.extend("SHOP_FLOORSHOP_FLOOR.utils.CSRFTokenManager", {

        constructor: function () {
            BaseObject.call(this);
            this._sCSRFToken = null;
            this._bCSRFEnabled = true;
            this._sServiceUrl = "http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/SAP/ZVENDOR_PORTAL577_SRV/";
            this._sCookies = null;
            this._sapUser = "K901577"; // Your SAP username
            this._sapPass = "Harish@0713"; // Your SAP password
        },

        /**
         * Fetch CSRF token and cookies from SAP backend (Node.js-like)
         * @param {function} fnCallback - Callback when done
         * @param {object} oContext - Context for the callback
         */
        fetchCSRFToken: function (fnCallback, oContext) {
            if (!this._bCSRFEnabled) {
                fnCallback?.call(oContext, null);
                return;
            }

            var that = this;
            var xhr = new XMLHttpRequest();
            xhr.open("GET", this._sServiceUrl, true);

            // Basic Auth
            xhr.setRequestHeader("Authorization", "Basic " + btoa(this._sapUser + ":" + this._sapPass));
            xhr.setRequestHeader("X-CSRF-Token", "Fetch");
            xhr.setRequestHeader("Accept", "application/xml");

            xhr.onreadystatechange = function () {
                if (xhr.readyState === 4) {
                    if (xhr.status === 200) {
                        var sCSRFToken = xhr.getResponseHeader("x-csrf-token");
                        var sCookies = xhr.getResponseHeader("set-cookie");

                        if (sCSRFToken) {
                            that._sCSRFToken = sCSRFToken;
                            that._sCookies = sCookies;
                            console.log("CSRF token fetched:", sCSRFToken);
                            console.log("Cookies:", sCookies);
                            fnCallback?.call(oContext, sCSRFToken);
                        } else {
                            console.warn("No CSRF token in response");
                            that._bCSRFEnabled = false;
                            fnCallback?.call(oContext, null);
                        }
                    } else {
                        console.error("Failed to fetch CSRF token:", xhr.status, xhr.responseText);
                        that._bCSRFEnabled = false;
                        fnCallback?.call(oContext, null);
                    }
                }
            };

            xhr.onerror = function () {
                console.error("Error fetching CSRF token");
                that._bCSRFEnabled = false;
                fnCallback?.call(oContext, null);
            };

            xhr.send();
        },

        /**
         * Get headers for OData requests
         * @returns {object} Headers object with CSRF token if available
         */
        getHeaders: function() {
            var oHeaders = {};
            if (this._sCSRFToken && this._bCSRFEnabled) {
                oHeaders["X-CSRF-Token"] = this._sCSRFToken;
            }
            return oHeaders;
        },

        /**
         * Refresh CSRF token
         * @param {function} fnCallback - Callback when done
         * @param {object} oContext - Context for the callback
         */
        refreshCSRFToken: function(fnCallback, oContext) {
            this._sCSRFToken = null;
            this.fetchCSRFToken(fnCallback, oContext);
        },

        /**
         * Perform POST with CSRF token (mirrors Node.js axios POST)
         */
        postWithCSRF: function (sPath, oPayload, fnSuccess, fnError) {
            var that = this;

            if (!this._sCSRFToken) {
                this.fetchCSRFToken(function () {
                    that.postWithCSRF(sPath, oPayload, fnSuccess, fnError);
                }, this);
                return;
            }

            var xhr = new XMLHttpRequest();
            xhr.open("POST", this._sServiceUrl + sPath, true);
            xhr.setRequestHeader("Authorization", "Basic " + btoa(this._sapUser + ":" + this._sapPass));
            xhr.setRequestHeader("X-CSRF-Token", this._sCSRFToken);
            xhr.setRequestHeader("Accept", "application/xml");
            xhr.setRequestHeader("Content-Type", "application/json");

            if (this._sCookies) {
                xhr.setRequestHeader("Cookie", this._sCookies);
            }

            xhr.onreadystatechange = function () {
                if (xhr.readyState === 4) {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        fnSuccess?.(xhr.responseText);
                    } else {
                        fnError?.(xhr.responseText);
                    }
                }
            };

            xhr.send(JSON.stringify(oPayload));
        }
    });
});
