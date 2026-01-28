# Tax Registry System - API Documentation

## Base URL

\`\`\`
http://localhost:3001
\`\`\`

## Authentication

Currently, the API uses the contract owner's private key for blockchain transactions. In production, implement proper authentication and authorization.

## Endpoints

### Health Check

**GET** `/health`

Check if the API server is running and connected to the blockchain.

**Response:**
\`\`\`json
{
  "status": "OK",
  "message": "Tax Registry API is running",
  "contractAddress": "0x...",
  "network": "http://127.0.0.1:8545"
}
\`\`\`

### Contract Information

**GET** `/contractInfo`

Get information about the deployed smart contract.

**Response:**
\`\`\`json
{
  "success": true,
  "contractAddress": "0x...",
  "owner": "0x...",
  "taxpayerCount": "5",
  "network": "http://127.0.0.1:8545"
}
\`\`\`

### Register Taxpayer

**POST** `/registerTaxpayer`

Register a new taxpayer in the system.

**Request Body:**
\`\`\`json
{
  "name": "John Doe",
  "taxpayerID": "TAX001",
  "income": 50.5,
  "taxPaid": 5.05
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Taxpayer registered successfully",
  "taxpayerID": "TAX001",
  "transactionHash": "0x...",
  "blockNumber": 123
}
\`\`\`

**Error Response:**
\`\`\`json
{
  "error": "Taxpayer with this ID already exists"
}
\`\`\`

### Get Taxpayer

**GET** `/getTaxpayer/:id`

Retrieve taxpayer information by ID.

**Parameters:**
- `id` (string): The taxpayer ID

**Response:**
\`\`\`json
{
  "success": true,
  "taxpayer": {
    "name": "John Doe",
    "taxpayerID": "TAX001",
    "income": "50.5",
    "taxPaid": "5.05"
  }
}
\`\`\`

**Error Response:**
\`\`\`json
{
  "error": "Taxpayer not found"
}
\`\`\`

### Update Tax Payment

**POST** `/updateTaxPayment`

Update the tax payment amount for an existing taxpayer.

**Request Body:**
\`\`\`json
{
  "taxpayerID": "TAX001",
  "amount": 7.5
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Tax payment updated successfully",
  "taxpayerID": "TAX001",
  "newAmount": 7.5,
  "transactionHash": "0x...",
  "blockNumber": 124
}
\`\`\`

### Get All Taxpayers

**GET** `/getAllTaxpayers`

Get a list of all registered taxpayer IDs.

**Response:**
\`\`\`json
{
  "success": true,
  "taxpayerIDs": ["TAX001", "TAX002", "TAX003"],
  "count": "3"
}
\`\`\`

## Error Handling

All endpoints return appropriate HTTP status codes:

- `200` - Success
- `400` - Bad Request (validation errors)
- `404` - Not Found (taxpayer doesn't exist)
- `500` - Internal Server Error

Error responses include a descriptive error message:

\`\`\`json
{
  "error": "Description of what went wrong"
}
\`\`\`

## Data Validation

### Register Taxpayer
- `name`: Required, non-empty string
- `taxpayerID`: Required, non-empty string, must be unique
- `income`: Required, non-negative number
- `taxPaid`: Required, non-negative number

### Update Tax Payment
- `taxpayerID`: Required, non-empty string, must exist
- `amount`: Required, non-negative number

## Rate Limiting

Currently, no rate limiting is implemented. In production, consider adding rate limiting to prevent abuse.

## Blockchain Integration

- All monetary values are converted to Wei (1 ETH = 10^18 Wei) for blockchain storage
- Transaction hashes and block numbers are returned for verification
- Only the contract owner can register taxpayers and update payments
- All operations are recorded on the blockchain for transparency and immutability

## Example Usage

### JavaScript/Node.js

\`\`\`javascript
const axios = require('axios');

// Register a taxpayer
const registerTaxpayer = async () => {
  try {
    const response = await axios.post('http://localhost:3001/registerTaxpayer', {
      name: 'Alice Johnson',
      taxpayerID: 'TAX001',
      income: 75.5,
      taxPaid: 7.55
    });
    console.log('Registration successful:', response.data);
  } catch (error) {
    console.error('Registration failed:', error.response.data);
  }
};

// Get taxpayer information
const getTaxpayer = async (id) => {
  try {
    const response = await axios.get(`http://localhost:3001/getTaxpayer/${id}`);
    console.log('Taxpayer info:', response.data.taxpayer);
  } catch (error) {
    console.error('Failed to get taxpayer:', error.response.data);
  }
};
\`\`\`

### cURL

\`\`\`bash
# Register taxpayer
curl -X POST http://localhost:3001/registerTaxpayer \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bob Smith",
    "taxpayerID": "TAX002", 
    "income": 60.0,
    "taxPaid": 6.0
  }'

# Get taxpayer
curl http://localhost:3001/getTaxpayer/TAX002

# Update tax payment
curl -X POST http://localhost:3001/updateTaxPayment \
  -H "Content-Type: application/json" \
  -d '{
    "taxpayerID": "TAX002",
    "amount": 8.5
  }'
