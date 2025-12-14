import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  MarkerType
} from 'react-flow-renderer';
import {
  Box,
  Button,
  Paper,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Chip
} from '@mui/material';
import { Save, PlayArrow, ArrowBack } from '@mui/icons-material';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Node Components
function TriggerNode({ data }) {
  return (
    <div style={{ padding: '10px', background: '#4CAF50', color: 'white', borderRadius: '8px', minWidth: '150px' }}>
      <div style={{ fontWeight: 'bold' }}>🎯 {data.label}</div>
    </div>
  );
}

function ActionNode({ data }) {
  return (
    <div style={{ padding: '10px', background: '#2196F3', color: 'white', borderRadius: '8px', minWidth: '150px' }}>
      <div style={{ fontWeight: 'bold' }}>⚡ {data.label}</div>
      {data.config.actionType && (
        <div style={{ fontSize: '12px', marginTop: '5px' }}>{data.config.actionType}</div>
      )}
    </div>
  );
}

function ConditionNode({ data }) {
  return (
    <div style={{ padding: '10px', background: '#FF9800', color: 'white', borderRadius: '8px', minWidth: '150px' }}>
      <div style={{ fontWeight: 'bold' }}>❓ {data.label}</div>
    </div>
  );
}

function WaitNode({ data }) {
  return (
    <div style={{ padding: '10px', background: '#9C27B0', color: 'white', borderRadius: '8px', minWidth: '150px' }}>
      <div style={{ fontWeight: 'bold' }}>⏱️ {data.label}</div>
      {data.config.duration && (
        <div style={{ fontSize: '12px', marginTop: '5px' }}>{data.config.duration}s</div>
      )}
    </div>
  );
}

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
  wait: WaitNode
};

const initialNodeTypes = [
  { value: 'trigger', label: 'Trigger', color: '#4CAF50' },
  { value: 'action', label: 'Action', color: '#2196F3' },
  { value: 'condition', label: 'Condition', color: '#FF9800' },
  { value: 'wait', label: 'Wait', color: '#9C27B0' }
];

function JourneyBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [journey, setJourney] = useState(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [nodeConfig, setNodeConfig] = useState({});

  useEffect(() => {
    if (id && id !== 'new') {
      fetchJourney();
    } else {
      // New journey - initialize with a trigger node
      const triggerNode = {
        id: 'trigger-1',
        type: 'trigger',
        position: { x: 250, y: 100 },
        data: { label: 'Entry Point', config: {} }
      };
      setNodes([triggerNode]);
    }
  }, [id]);

  const fetchJourney = async () => {
    try {
      const response = await axios.get(`${API_URL}/journeys/${id}`);
      setJourney(response.data);
      
      // Convert database nodes to React Flow format
      const flowNodes = response.data.nodes.map(node => ({
        id: node.id,
        type: node.node_type,
        position: { x: node.position_x || 0, y: node.position_y || 0 },
        data: {
          label: node.label,
          config: node.config || {}
        }
      }));
      
      const flowEdges = response.data.edges.map(edge => ({
        id: edge.id,
        source: edge.source_node_id,
        target: edge.target_node_id,
        type: 'smoothstep',
        animated: true,
        markerEnd: { type: MarkerType.ArrowClosed }
      }));

      setNodes(flowNodes);
      setEdges(flowEdges);
    } catch (error) {
      console.error('Error fetching journey:', error);
    }
  };

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, id: `edge-${Date.now()}` }, eds)),
    [setEdges]
  );

  const onNodeClick = (event, node) => {
    setSelectedNode(node);
    setNodeConfig(node.data.config || {});
    setConfigDialogOpen(true);
  };

  const addNode = (nodeType) => {
    const newNode = {
      id: `${nodeType}-${Date.now()}`,
      type: nodeType,
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 400 + 100
      },
      data: {
        label: nodeType.charAt(0).toUpperCase() + nodeType.slice(1),
        config: {}
      }
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const saveJourney = async () => {
    try {
      const journeyData = {
        name: journey?.name || 'Untitled Journey',
        description: journey?.description || '',
        status: journey?.status || 'draft',
        nodes: nodes.map(node => ({
          id: node.id,
          type: node.type,
          label: node.data.label,
          position: node.position,
          config: node.data.config
        })),
        edges: edges.map(edge => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          condition: edge.condition
        }))
      };

      if (id && id !== 'new') {
        await axios.put(`${API_URL}/journeys/${id}`, journeyData);
      } else {
        // Create new journey first
        const createResponse = await axios.post(`${API_URL}/journeys`, {
          name: journeyData.name,
          description: journeyData.description
        });
        await axios.put(`${API_URL}/journeys/${createResponse.data.id}`, journeyData);
        navigate(`/journey/${createResponse.data.id}`);
      }
      alert('Journey saved successfully!');
    } catch (error) {
      console.error('Error saving journey:', error);
      alert('Failed to save journey');
    }
  };

  const updateNodeConfig = () => {
    if (!selectedNode) return;

    setNodes((nds) =>
      nds.map((node) =>
        node.id === selectedNode.id
          ? { ...node, data: { ...node.data, config: nodeConfig, label: nodeConfig.label || node.data.label } }
          : node
      )
    );
    setConfigDialogOpen(false);
    setSelectedNode(null);
  };

  const activateJourney = async () => {
    if (!id || id === 'new') {
      alert('Please save the journey first');
      return;
    }

    try {
      await axios.put(`${API_URL}/journeys/${id}`, {
        ...journey,
        status: 'active'
      });
      setJourney({ ...journey, status: 'active' });
      alert('Journey activated successfully!');
    } catch (error) {
      console.error('Error activating journey:', error);
      alert('Failed to activate journey');
    }
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Box display="flex" gap={2} alignItems="center">
          <Button startIcon={<ArrowBack />} onClick={() => navigate('/')}>
            Back
          </Button>
          <Typography variant="h5">
            {journey?.name || 'New Journey'}
          </Typography>
          {journey?.status && (
            <Chip label={journey.status} size="small" color={journey.status === 'active' ? 'success' : 'default'} />
          )}
        </Box>
        <Box display="flex" gap={2}>
          <Button variant="outlined" startIcon={<Save />} onClick={saveJourney}>
            Save
          </Button>
          <Button variant="contained" startIcon={<PlayArrow />} onClick={activateJourney} disabled={journey?.status === 'active'}>
            Activate
          </Button>
        </Box>
      </Box>

      <Box sx={{ flex: 1, display: 'flex', gap: 2 }}>
        <Paper sx={{ width: 250, p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Add Node
          </Typography>
          {initialNodeTypes.map((nodeType) => (
            <Button
              key={nodeType.value}
              fullWidth
              variant="outlined"
              sx={{
                mb: 1,
                justifyContent: 'flex-start',
                borderColor: nodeType.color,
                color: nodeType.color,
                '&:hover': {
                  borderColor: nodeType.color,
                  backgroundColor: `${nodeType.color}10`
                }
              }}
              onClick={() => addNode(nodeType.value)}
            >
              {nodeType.label}
            </Button>
          ))}
        </Paper>

        <Box sx={{ flex: 1, border: '1px solid #ddd', borderRadius: 1 }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background />
            <Controls />
            <MiniMap />
          </ReactFlow>
        </Box>
      </Box>

      <Dialog open={configDialogOpen} onClose={() => setConfigDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Configure Node</DialogTitle>
        <DialogContent>
          <NodeConfigForm
            nodeType={selectedNode?.type}
            config={nodeConfig}
            onChange={setNodeConfig}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfigDialogOpen(false)}>Cancel</Button>
          <Button onClick={updateNodeConfig} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// Configuration Form
function NodeConfigForm({ nodeType, config, onChange }) {
  const updateConfig = (key, value) => {
    onChange({ ...config, [key]: value });
  };

  switch (nodeType) {
    case 'trigger':
      return (
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Label"
              value={config.label || ''}
              onChange={(e) => updateConfig('label', e.target.value)}
            />
          </Grid>
        </Grid>
      );

    case 'action':
      return (
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Label"
              value={config.label || ''}
              onChange={(e) => updateConfig('label', e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Action Type</InputLabel>
              <Select
                value={config.actionType || 'email'}
                onChange={(e) => updateConfig('actionType', e.target.value)}
              >
                <MenuItem value="email">Email</MenuItem>
                <MenuItem value="sms">SMS</MenuItem>
                <MenuItem value="push">Push Notification</MenuItem>
                <MenuItem value="webhook">Webhook</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          {config.actionType === 'email' && (
            <>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Subject"
                  value={config.subject || ''}
                  onChange={(e) => updateConfig('subject', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Body"
                  value={config.body || ''}
                  onChange={(e) => updateConfig('body', e.target.value)}
                />
              </Grid>
            </>
          )}
          {config.actionType === 'webhook' && (
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Webhook URL"
                value={config.url || ''}
                onChange={(e) => updateConfig('url', e.target.value)}
              />
            </Grid>
          )}
        </Grid>
      );

    case 'condition':
      return (
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Label"
              value={config.label || ''}
              onChange={(e) => updateConfig('label', e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Field</InputLabel>
              <Select
                value={config.condition?.field || ''}
                onChange={(e) => updateConfig('condition', { ...config.condition, field: e.target.value })}
              >
                <MenuItem value="age">Age</MenuItem>
                <MenuItem value="segment">Segment</MenuItem>
                <MenuItem value="purchase_count">Purchase Count</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Operator</InputLabel>
              <Select
                value={config.condition?.operator || ''}
                onChange={(e) => updateConfig('condition', { ...config.condition, operator: e.target.value })}
              >
                <MenuItem value="equals">Equals</MenuItem>
                <MenuItem value="greater_than">Greater Than</MenuItem>
                <MenuItem value="less_than">Less Than</MenuItem>
                <MenuItem value="contains">Contains</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Value"
              value={config.condition?.value || ''}
              onChange={(e) => updateConfig('condition', { ...config.condition, value: e.target.value })}
            />
          </Grid>
        </Grid>
      );

    case 'wait':
      return (
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Label"
              value={config.label || ''}
              onChange={(e) => updateConfig('label', e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              type="number"
              label="Duration (seconds)"
              value={config.duration || 0}
              onChange={(e) => updateConfig('duration', parseInt(e.target.value) || 0)}
            />
          </Grid>
        </Grid>
      );

    default:
      return <Typography>No configuration available</Typography>;
  }
}

export default JourneyBuilder;

