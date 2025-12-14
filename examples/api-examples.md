# API Usage Examples

## Create a Journey

```bash
curl -X POST http://localhost:5000/api/journeys \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Welcome Journey",
    "description": "Welcome new customers",
    "created_by": "admin"
  }'
```

## Get All Journeys

```bash
curl http://localhost:5000/api/journeys
```

## Get Journey by ID

```bash
curl http://localhost:5000/api/journeys/{journey-id}
```

## Update Journey

```bash
curl -X PUT http://localhost:5000/api/journeys/{journey-id} \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Journey Name",
    "description": "Updated description",
    "status": "active",
    "nodes": [
      {
        "id": "trigger-1",
        "type": "trigger",
        "label": "Entry Point",
        "position": { "x": 250, "y": 100 },
        "config": {}
      },
      {
        "id": "action-1",
        "type": "action",
        "label": "Send Welcome Email",
        "position": { "x": 450, "y": 100 },
        "config": {
          "actionType": "email",
          "subject": "Welcome!",
          "body": "Thank you for joining us!"
        }
      }
    ],
    "edges": [
      {
        "id": "edge-1",
        "source": "trigger-1",
        "target": "action-1"
      }
    ]
  }'
```

## Start Journey Execution

```bash
curl -X POST http://localhost:5000/api/execution/start \
  -H "Content-Type: application/json" \
  -d '{
    "journey_id": "your-journey-id",
    "customer_id": "customer-123",
    "metadata": {
      "age": 25,
      "segment": "premium",
      "purchase_count": 5
    }
  }'
```

## Get Execution Status

```bash
curl http://localhost:5000/api/execution/{execution-id}
```

## Get All Executions for a Journey

```bash
curl http://localhost:5000/api/execution/journey/{journey-id}
```

## Delete a Journey

```bash
curl -X DELETE http://localhost:5000/api/journeys/{journey-id}
```

