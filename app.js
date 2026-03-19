import express from 'express';
import iamRoutes from './routes/iam.js';
import regionsRoutes from './routes/regions.js';
import allRoutes from './routes/all.js';
import ec2Routes from "./routes/ec2.js";

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(express.json());

// Simple ping route
app.get('/ping', (req, res) => {
    res.json({ message: 'pong', timestamp: new Date().toISOString() });
});

app.get('/test/scans', (req, res) => {
    res.json({
  "scans": [
    {
      "id": 101,
      "uuid": "f7a4f5c1-b2f1-4f1b-99a9-11aa22bb33cc",
      "name": "Weekly Network Scan",
      "status": "completed",
      "owner": "admin",
      "policy": "Full Network Scan",
      "last_modification_date": 1731001200
    },
    {
      "id": 102,
      "uuid": "a99ff321-c5bb-4bcf-b442-66b02b118b20",
      "name": "Daily Web Scan",
      "status": "running",
      "owner": "security_team",
      "policy": "Web App Scan",
      "last_modification_date": 1731012200
    },
    {
      "id": 103,
      "uuid": "7c3b2a44-123d-11ee-bf19-0242ac120002",
      "name": "Server Compliance Check",
      "status": "paused",
      "owner": "it_admin",
      "policy": "Compliance Audit"
    }
  ]
}
);
});

app.get('/scans/101', (req, res) => {
    res.json({
  "info": {
    "name": "Weekly Network Scan",
    "status": "completed",
    "policy": "Advanced Scan",
    "owner": "admin",
    "start_time": "2025-11-12T07:00:00Z",
    "end_time": "2025-11-12T08:30:00Z",
    "targets": "192.168.1.0/24",
    "scanner_name": "Internal Scanner"
  },
  "vulnerabilities": [
    {
      "plugin_id": 10107,
      "plugin_name": "Apache HTTP Server Multiple Vulnerabilities",
      "severity": 4,
      "severity_index": 4,
      "count": 5,
      "plugin_family": "Web Servers"
    },
    {
      "plugin_id": 26920,
      "plugin_name": "SSL Self-Signed Certificate",
      "severity": 3,
      "severity_index": 3,
      "count": 2,
      "plugin_family": "SSL/TLS"
    },
    {
      "plugin_id": 19506,
      "plugin_name": "Nessus Scan Information",
      "severity": 0,
      "severity_index": 0,
      "count": 1,
      "plugin_family": "General"
    }
  ]
});
});



// Mount IAM routes
app.use('/api/v1/iam', iamRoutes);
// Regions
app.use('/api/v1', regionsRoutes);
// All-region aggregations
app.use('/api/v1/all', allRoutes);

app.use('/api/v1', ec2Routes);



// Start server
app.listen(port, () => {
    console.log(`AWS Inventory API listening at http://localhost:${port}`);
});