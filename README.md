# Shop Floor Portal - SAP UI5 Application

## Overview

The Shop Floor Portal is a comprehensive SAP UI5 application designed for Production Planning (PP) module management. This portal provides Shop Floor Engineers and employees with detailed information about production orders and planned orders in an enterprise shop floor environment.

## Features

### 1. User Authentication
- **Login System**: Secure authentication using Employee ID and Password
- **OData Integration**: Validates credentials against SAP ERP system via OData service
- **Session Management**: Maintains user session across application pages

### 2. Dashboard
- **MTD (Month to Date) Tiles**: 
  - Planned Orders - MTD
  - Production Orders - MTD
- **YTD (Year to Date) Tiles**:
  - Planned Orders - YTD
  - Production Orders - YTD
- **Real-time Data**: Live counts from backend OData services
- **Quick Actions**: Direct navigation to order details

### 3. Order Management
- **Planned Orders**: View and filter planned orders by month/year
- **Production Orders**: View and filter production orders by month/year
- **Advanced Filtering**: 
  - Month/Year selection for MTD/YTD views
  - All orders view option
- **Detailed Information**: Complete order details including materials, quantities, plants, and dates

## Technical Architecture

### Frontend Technology Stack
- **SAP UI5**: Modern UI framework for enterprise applications
- **OData**: Data access protocol for SAP backend integration
- **Responsive Design**: Mobile and desktop compatible interface

### Backend Integration
- **OData Service**: `ZSHOP_FLOOR577_SRV`
- **Entity Sets**:
  - `ZLOGIN_SHOPSet`: User authentication
  - `ZPLANORDER_SHOPSet`: Planned orders data
  - `ZPRODORDER_SHOPSet`: Production orders data
  - `ZPLANT_SHOPSet`: Plant information

### Application Structure
```
webapp/
├── Component.js              # Application component
├── manifest.json             # Application configuration
├── index.html               # Entry point
├── controller/
│   ├── App.controller.js    # Main application controller
│   ├── Login.controller.js  # Login functionality
│   ├── Dashboard.controller.js # Dashboard logic
│   └── Orders.controller.js # Orders management
├── view/
│   ├── App.view.xml         # Main application view
│   ├── Login.view.xml       # Login page
│   ├── Dashboard.view.xml   # Dashboard with tiles
│   └── Orders.view.xml      # Orders details page
├── css/
│   └── style.css           # Custom styling
├── i18n/
│   └── i18n.properties     # Internationalization
└── localService/
    └── ZSHOP_FLOOR577_SRV/ # OData metadata
```

## Installation and Setup

### Prerequisites
- SAP Web IDE or SAP Business Application Studio
- SAP NetWeaver Gateway with OData service configured
- Access to `ZSHOP_FLOOR577_SRV` OData service

### Deployment Steps
1. **Import Project**: Import the project into SAP Web IDE
2. **Configure OData Service**: Update the service URL in `manifest.json`
3. **Deploy**: Deploy to SAP Cloud Platform or on-premise system
4. **Fiori Launchpad**: Add as custom tile in Fiori Launchpad

### Configuration
1. **OData Service URL**: Update in `manifest.json` under `dataSources.ZSHOP_FLOOR577_SRV.uri`
2. **Authentication**: Ensure proper authentication setup for OData service
3. **CORS**: Configure CORS settings if needed for cross-origin requests

## Usage Guide

### Login Process
1. Enter Employee ID and Password
2. System validates against `ZLOGIN_SHOPSet`
3. Upon successful authentication, redirects to Dashboard

### Dashboard Navigation
1. **MTD Tiles**: Click to view Month-to-Date orders
2. **YTD Tiles**: Click to view Year-to-Date orders
3. **Quick Actions**: Use buttons for direct access to order lists

### Order Management
1. **Filter Selection**: Choose order type (Planned/Production)
2. **Period Selection**: Select MTD, YTD, or All
3. **Month/Year Selection**: For MTD/YTD views, select specific month/year
4. **Data Loading**: Click "Go" to load filtered data
5. **Table View**: View detailed order information in tabular format

## Data Model

### Login Entity (ZLOGIN_SHOP)
- `EMPLOYEE_ID`: Employee identifier
- `PASSWORD`: User password
- `MESSAGE`: Authentication message

### Planned Orders Entity (ZPLANORDER_SHOP)
- `OrderNo`: Planned order number
- `MaterialNo`: Material number
- `MaterialDesc`: Material description
- `OrderQuantity`: Order quantity
- `Unit`: Unit of measure
- `PlantCode`: Plant code
- `PlantName`: Plant name
- `StartDate`: Order start date
- `EndDate`: Order end date
- `StartMonth`: Start month
- `StartYear`: Start year

### Production Orders Entity (ZPRODORDER_SHOP)
- `Ordernumber`: Production order number
- `Materialnumber`: Material number
- `Materialdesc`: Material description
- `Orderquantity`: Order quantity
- `Unitofmeasure`: Unit of measure
- `Plantcode`: Plant code
- `Plantname`: Plant name
- `Startdate`: Order start date
- `Enddate`: Order end date
- `Startmonth`: Start month
- `Startyear`: Start year

## Security Features

- **Authentication**: Employee ID and password validation
- **Session Management**: Secure session handling
- **Logout**: Proper session termination
- **Error Handling**: Secure error messages without exposing system details

## Responsive Design

The application is designed to work on:
- **Desktop**: Full-featured interface with all controls
- **Tablet**: Optimized layout for touch interaction
- **Mobile**: Simplified interface for small screens

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Internet Explorer 11+

## Troubleshooting

### Common Issues
1. **OData Service Not Available**: Check service URL and network connectivity
2. **Authentication Failures**: Verify Employee ID and password in backend system
3. **Data Not Loading**: Check OData service filters and entity set configuration
4. **UI Issues**: Clear browser cache and refresh application

### Debug Mode
Enable debug mode by adding `?sap-ui-debug=true` to the application URL.

## Future Enhancements

- **Plant Information Module**: Detailed plant management
- **Real-time Updates**: Live data refresh capabilities
- **Export Functionality**: PDF/Excel export of order data
- **Advanced Analytics**: Charts and graphs for order analysis
- **Mobile App**: Native mobile application

## Support

For technical support and questions:
- Check the application logs for error details
- Verify OData service configuration
- Ensure proper user permissions in SAP backend

## Version History

- **v1.0.0**: Initial release with basic functionality
- Login and authentication
- Dashboard with MTD/YTD tiles
- Order management with filtering
- Responsive design implementation

