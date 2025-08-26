# CSRF Token Troubleshooting Guide

## Overview

This guide helps resolve CSRF (Cross-Site Request Forgery) token validation issues in the Shop Floor Portal application. The application now includes a comprehensive CSRF token management system similar to your Node.js implementation.

## CSRF Token Implementation

### How It Works

1. **Token Fetch**: The application automatically fetches a CSRF token from SAP backend
2. **Token Storage**: Token is stored in the CSRF Token Manager
3. **Request Headers**: All OData requests include the CSRF token in headers
4. **Token Refresh**: Automatic token refresh on validation failures
5. **Fallback**: Graceful fallback to non-CSRF mode if tokens are not supported

### Key Components

- **`utils/CSRFTokenManager.js`**: Manages CSRF token lifecycle
- **`Component.js`**: Initializes CSRF token manager and OData model
- **Controllers**: Use CSRF tokens in all OData requests

## Testing CSRF Token Functionality

### 1. Test CSRF Token Fetch

Click the **"Test CSRF Token"** button on the login page to:
- Verify CSRF token can be fetched from SAP backend
- Check if token is properly stored
- Validate token format

### 2. Test OData Service Connection

Click the **"Test OData Service"** button to:
- Test basic OData service connectivity
- Verify entity set access
- Check for authentication issues

### 3. Test Mock Authentication

Click the **"Test Mock Login"** button to:
- Test application functionality without backend
- Use test credentials: Employee ID: `00000001`, Password: `password123`

## Common CSRF Token Issues

### Issue 1: "CSRF token validation failed"

**Symptoms:**
- Authentication error with CSRF token message
- 403 Forbidden responses
- Token refresh attempts fail

**Solutions:**

1. **Check SAP Backend Configuration:**
   ```abap
   " Ensure CSRF protection is enabled in SAP Gateway
   " Check transaction /IWFND/MAINT_SERVICE
   " Verify service ZSHOP_FLOOR577_SRV has CSRF enabled
   ```

2. **Verify Service URL:**
   - Check `manifest.json` service URL configuration
   - Ensure correct SAP system URL
   - Verify network connectivity

3. **Check Authentication:**
   - Verify SAP user credentials
   - Check user permissions for OData service
   - Ensure proper authentication method

### Issue 2: "No CSRF token found in response headers"

**Symptoms:**
- Application falls back to non-CSRF mode
- Warning messages in console
- Authentication works without CSRF protection

**Solutions:**

1. **SAP Gateway Configuration:**
   ```abap
   " Check CSRF protection settings in SAP Gateway
   " Transaction: /IWFND/MAINT_SERVICE
   " Ensure CSRF protection is enabled for the service
   ```

2. **Service Configuration:**
   - Verify OData service supports CSRF tokens
   - Check service metadata for CSRF support
   - Review SAP Gateway logs

### Issue 3: "Token refresh failed"

**Symptoms:**
- CSRF token expires during session
- Repeated authentication failures
- Application suggests page refresh

**Solutions:**

1. **Automatic Token Refresh:**
   - The application automatically refreshes tokens
   - Check browser console for refresh attempts
   - Verify network connectivity during refresh

2. **Manual Refresh:**
   - Refresh the browser page
   - Clear browser cache and cookies
   - Restart the application

## Debugging Steps

### Step 1: Enable Browser Developer Tools

1. Open browser developer tools (F12)
2. Go to **Console** tab
3. Look for CSRF-related messages

### Step 2: Check Network Requests

1. Go to **Network** tab in developer tools
2. Attempt login or data loading
3. Check request headers for CSRF tokens
4. Verify response headers for token updates

### Step 3: Test Individual Components

1. **Test CSRF Token Fetch:**
   ```javascript
   // In browser console
   var oComponent = sap.ui.getCore().getComponent("SHOP_FLOORSHOP_FLOOR");
   var oCSRFManager = oComponent.getCSRFTokenManager();
   oCSRFManager.fetchCSRFToken(function(sToken) {
       console.log("CSRF Token:", sToken);
   });
   ```

2. **Test OData Service:**
   ```javascript
   // In browser console
   var oModel = sap.ui.getCore().getComponent("SHOP_FLOORSHOP_FLOOR").getModel();
   oModel.read("/ZLOGIN_SHOPSet", {
       urlParameters: { "$top": "1" },
       success: function(oData) {
           console.log("OData test successful:", oData);
       },
       error: function(oError) {
           console.error("OData test failed:", oError);
       }
   });
   ```

## Configuration Checklist

### SAP Backend Configuration

- [ ] CSRF protection enabled in SAP Gateway
- [ ] OData service ZSHOP_FLOOR577_SRV configured
- [ ] User authentication properly set up
- [ ] Network connectivity verified
- [ ] Service URL accessible

### Application Configuration

- [ ] Service URL correctly configured in `manifest.json`
- [ ] CSRF Token Manager properly initialized
- [ ] OData model configured with CSRF headers
- [ ] Error handling implemented
- [ ] Mock authentication available for testing

## Error Messages and Solutions

| Error Message | Cause | Solution |
|---------------|-------|----------|
| "CSRF token validation failed" | Token expired or invalid | Refresh page or check backend configuration |
| "No CSRF token found" | Backend doesn't support CSRF | Check SAP Gateway CSRF settings |
| "403 Forbidden" | Authentication or permission issue | Verify user credentials and permissions |
| "406 Not Acceptable" | Service format issue | Check OData service configuration |
| "501 Not Implemented" | Backend method missing | Contact system administrator |

## Best Practices

### 1. Token Management
- Always include CSRF tokens in OData requests
- Implement automatic token refresh
- Handle token failures gracefully

### 2. Error Handling
- Provide clear error messages to users
- Log detailed error information for debugging
- Implement fallback mechanisms

### 3. Testing
- Test with both CSRF enabled and disabled
- Verify all OData operations work correctly
- Test token refresh scenarios

### 4. Security
- Never expose CSRF tokens in client-side code
- Use HTTPS for all communications
- Implement proper session management

## Support and Troubleshooting

### If Issues Persist

1. **Check SAP Gateway Logs:**
   - Transaction: /IWFND/MAINT_SERVICE
   - Look for CSRF-related errors
   - Verify service configuration

2. **Review Application Logs:**
   - Browser console messages
   - Network request/response details
   - CSRF token manager logs

3. **Contact Support:**
   - Provide error messages and logs
   - Include browser and SAP system details
   - Describe steps to reproduce the issue

### Useful Commands

```javascript
// Get CSRF token manager
var oCSRFManager = sap.ui.getCore().getComponent("SHOP_FLOORSHOP_FLOOR").getCSRFTokenManager();

// Check CSRF status
console.log("CSRF Enabled:", oCSRFManager.isCSRFEnabled());
console.log("Current Token:", oCSRFManager.getCSRFToken());

// Force token refresh
oCSRFManager.refreshCSRFToken(function(sToken) {
    console.log("New Token:", sToken);
});
```

## Conclusion

The CSRF token implementation follows the same pattern as your Node.js code, ensuring secure communication with SAP backend services. The application includes comprehensive error handling and fallback mechanisms to ensure reliability even when CSRF tokens are not available.





