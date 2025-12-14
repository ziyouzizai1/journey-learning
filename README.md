# Journey Flow Builder

A customer journey orchestration platform similar to Microsoft Dynamics 365 Customer Insights - Journey. This application allows you to create, manage, and execute multi-step customer engagement flows with visual journey building capabilities.

## Features

- 🎨 **Visual Journey Builder**: Drag-and-drop interface for creating customer journeys
- 🔄 **Multiple Node Types**: 
  - **Trigger**: Entry points for journeys
  - **Action**: Execute actions (Email, SMS, Push, Webhook)
  - **Condition**: Branch logic based on customer data
  - **Wait**: Delay execution for specified duration
- 💾 **Journey Management**: Create, edit, save, and delete journeys
- 🚀 **Execution Engine**: Run journeys for customers and track progress
- 📊 **Execution Tracking**: Monitor customer progress through journeys

## Tech Stack

- **Frontend**: React 18, React Flow, Material-UI
- **Backend**: Node.js, Express.js
- **Database**: SQLite

## Installation

1. **Install dependencies for all projects:**
   ```bash
   npm run install-all
   ```

2. **Or install manually:**
   ```bash
   # Root dependencies
   npm install
   
   # Backend dependencies
   cd backend
   npm install
   
   # Frontend dependencies
   cd ../frontend
   npm install
   ```

## Running the Application

### Development Mode (Runs both frontend and backend)

From the root directory:
```bash
npm run dev
```

### Run Separately

**Backend:**
```bash
cd backend
npm run dev
```
Backend runs on `http://localhost:5000`

**Frontend:**
```bash
cd frontend
npm start
```
Frontend runs on `http://localhost:3000`

## API Endpoints

### Journeys
- `GET /api/journeys` - Get all journeys
- `GET /api/journeys/:id` - Get journey by ID with full structure
- `POST /api/journeys` - Create new journey
- `PUT /api/journeys/:id` - Update journey
- `DELETE /api/journeys/:id` - Delete journey

### Execution
- `POST /api/execution/start` - Start journey execution for a customer
- `GET /api/execution/:execution_id` - Get execution status
- `GET /api/execution/journey/:journey_id` - Get all executions for a journey

## Usage

1. **Create a Journey:**
   - Click "New Journey" on the home page
   - Enter journey name and description
   - You'll be taken to the journey builder

2. **Build Your Journey:**
   - Use the "Add Node" panel to add different node types
   - Click on nodes to configure them
   - Connect nodes by dragging from one node's handle to another
   - Save your journey when done

3. **Configure Nodes:**
   - **Trigger**: Entry point (no configuration needed)
   - **Action**: Choose action type (Email, SMS, Push, Webhook) and configure details
   - **Condition**: Set up branching logic based on customer attributes
   - **Wait**: Set delay duration in seconds

4. **Execute a Journey:**
   - Use the API to start a journey execution:
   ```bash
   curl -X POST http://localhost:5000/api/execution/start \
     -H "Content-Type: application/json" \
     -d '{
       "journey_id": "your-journey-id",
       "customer_id": "customer-123",
       "metadata": {
         "age": 25,
         "segment": "premium"
       }
     }'
   ```

## Project Structure

```
journey/
├── backend/
│   ├── database.js          # Database initialization and schema
│   ├── server.js            # Express server setup
│   ├── routes/
│   │   ├── journeys.js      # Journey CRUD operations
│   │   └── execution.js     # Journey execution endpoints
│   └── engine/
│       └── journeyEngine.js # Journey execution engine
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── JourneyList.js    # Journey list view
│   │   │   └── JourneyBuilder.js # Visual journey builder
│   │   ├── App.js
│   │   └── index.js
│   └── public/
└── package.json
```

## Database Schema

- **journeys**: Stores journey metadata
- **journey_nodes**: Stores journey steps/nodes
- **journey_edges**: Stores connections between nodes
- **journey_executions**: Tracks customer progress through journeys
- **execution_history**: Audit trail of executed steps

## Future Enhancements

- [ ] Real-time journey execution monitoring dashboard
- [ ] Advanced condition builder with multiple criteria
- [ ] Integration with email/SMS providers
- [ ] Journey analytics and reporting
- [ ] A/B testing capabilities
- [ ] Customer segmentation integration
- [ ] Scheduled journey triggers
- [ ] Journey templates

## License

MIT

