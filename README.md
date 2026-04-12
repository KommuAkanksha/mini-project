# Digital Twin Urban Water Distribution System

A comprehensive web application that simulates urban water distribution using Digital Twin technology. The system processes CSV datasets with flexible column structures and provides real-time water allocation simulation with capacity constraints.

## Features

### Dataset Handling
- **Flexible CSV Upload**: Accept any CSV file regardless of column names or order
- **Smart Column Detection**: Automatically detects relevant columns using keywords
- **Manual Column Mapping**: Option to manually map CSV columns to system fields
- **Unlimited Dataset Size**: Process datasets with any number of rows

### Digital Twin Simulation
- **Virtual Water Source**: Simulates a central water source with finite capacity
- **Multi-Area Distribution**: Models water distribution to multiple urban areas
- **Capacity Constraints**: Considers pipeline capacity limitations
- **Real-Time Updates**: Dynamically updates available water as distribution progresses
- **Partial Supply Support**: Handles scenarios where demand exceeds supply

### Simulation Logic
For each area, the system calculates:
- **Supply = MIN(Demand, Pipeline Capacity, Available Water)**
- Deducts supplied water from the total available source
- Updates available water for subsequent areas
- Tracks processing order and water flow

### Output & Search
- **Area-Specific Search**: Query results for specific areas
- **Detailed Metrics**: View demand, capacity, supply, and status
- **Digital Twin Analysis**: See before/after water availability
- **Status Classification**:
  - "Water Supplied Successfully" - Full demand met
  - "Partial Supply (Shortage)" - Partial fulfillment
  - "No Supply" - Unable to supply water

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account (database already configured)

### Installation

1. Install dependencies:
```bash
npm install
```

2. The environment variables are already configured in `.env`

3. Start the development server:
```bash
npm run dev
```

## How to Use

### 1. Upload Dataset

Navigate to the **Upload Dataset** page:
- Click the upload area to select a CSV file
- Use the provided `sample_data.csv` for testing
- The system will automatically parse your CSV

### 2. Map Columns

After upload, map your CSV columns:
- **Area Name Column**: Select the column containing area/zone names
- **Water Demand Column**: Select the column with water demand values
- **Pipeline Capacity Column**: Select the column with capacity constraints
- **Total Available Water**: Enter the total water available at the source

The system auto-detects columns based on keywords like:
- "area", "zone", "district" → Area Name
- "demand", "requirement" → Water Demand
- "capacity", "pipeline" → Pipeline Capacity

### 3. Run Simulation

Click **Run Simulation** to:
- Process the entire dataset
- Calculate water distribution for all areas
- Store results in the database
- Enable area-specific queries

### 4. View Simulations

Navigate to **Simulations** page to:
- View all past simulations
- See total water, areas processed, and timestamps
- Delete old simulations

### 5. Search Area Results

Navigate to **Search Results** page to:
- Select a simulation
- Search for specific areas by name
- View detailed distribution metrics
- Analyze digital twin water flow

## Sample Dataset

A sample CSV file (`sample_data.csv`) is included with 20 urban areas featuring:
- Residential zones
- Commercial districts
- Industrial areas
- Critical infrastructure
- Various demand and capacity scenarios

### Sample CSV Structure:
```csv
Area Name,Water Demand,Pipeline Capacity,Notes
North District,5000,4500,High priority residential area
South Zone,3500,4000,Commercial district
East Area,6000,5000,Industrial zone
...
```

## Technical Architecture

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Vite** for build tooling

### Backend
- **Supabase** for database and real-time capabilities
- **PostgreSQL** for data storage
- **Row Level Security** for data protection

### Database Schema

**datasets**
- Stores uploaded CSV metadata
- Tracks column mappings
- Records upload timestamps

**simulations**
- Links to datasets
- Stores total available water
- Tracks simulation status

**area_results**
- Individual area distribution results
- Demand, capacity, and supply metrics
- Processing order and water flow tracking
- Status classification

## API Integration

The system uses Supabase client for all data operations:
- Real-time data sync
- Secure queries with RLS policies
- Efficient batch insertions for large datasets

## Security

- Row Level Security (RLS) enabled on all tables
- Public access policies (can be restricted with authentication)
- Input validation for CSV parsing
- Secure environment variable handling

## Performance

- Optimized for datasets with thousands of rows
- Database indexing for fast area searches
- Efficient batch processing for simulations
- Client-side CSV parsing to reduce server load

## Use Cases

- Urban water infrastructure planning
- Resource allocation optimization
- Capacity planning and forecasting
- Infrastructure stress testing
- What-if scenario analysis
- Educational demonstrations of Digital Twin concepts

## Future Enhancements

Potential features for future development:
- Real-time simulation visualization
- Multi-source water distribution
- Time-based demand variations
- Predictive analytics
- Export simulation reports
- User authentication and multi-tenancy
- Advanced filtering and sorting

## Support

For issues or questions:
1. Check the sample dataset format
2. Verify column mappings are correct
3. Ensure total water value is numeric
4. Review browser console for errors

## License

This project is built for educational and demonstration purposes.
