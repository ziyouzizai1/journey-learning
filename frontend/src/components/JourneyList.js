import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import { Add, Delete, Edit, PlayArrow } from '@mui/icons-material';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function JourneyList() {
  const [journeys, setJourneys] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [newJourneyName, setNewJourneyName] = useState('');
  const [newJourneyDesc, setNewJourneyDesc] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchJourneys();
  }, []);

  const fetchJourneys = async () => {
    try {
      const response = await axios.get(`${API_URL}/journeys`);
      setJourneys(response.data);
    } catch (error) {
      console.error('Error fetching journeys:', error);
    }
  };

  const createJourney = async () => {
    try {
      const response = await axios.post(`${API_URL}/journeys`, {
        name: newJourneyName,
        description: newJourneyDesc,
        created_by: 'user'
      });
      setOpenDialog(false);
      setNewJourneyName('');
      setNewJourneyDesc('');
      navigate(`/journey/${response.data.id}`);
    } catch (error) {
      console.error('Error creating journey:', error);
      alert('Failed to create journey');
    }
  };

  const deleteJourney = async (id) => {
    if (!window.confirm('Are you sure you want to delete this journey?')) {
      return;
    }
    try {
      await axios.delete(`${API_URL}/journeys/${id}`);
      fetchJourneys();
    } catch (error) {
      console.error('Error deleting journey:', error);
      alert('Failed to delete journey');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'draft':
        return 'default';
      case 'paused':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Journeys</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpenDialog(true)}
        >
          New Journey
        </Button>
      </Box>

      <Grid container spacing={3}>
        {journeys.map((journey) => (
          <Grid item xs={12} sm={6} md={4} key={journey.id}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                  <Typography variant="h6">{journey.name}</Typography>
                  <Chip
                    label={journey.status}
                    color={getStatusColor(journey.status)}
                    size="small"
                  />
                </Box>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  {journey.description || 'No description'}
                </Typography>
                <Box display="flex" gap={1}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Edit />}
                    onClick={() => navigate(`/journey/${journey.id}`)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    startIcon={<Delete />}
                    onClick={() => deleteJourney(journey.id)}
                  >
                    Delete
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {journeys.length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary">
            No journeys yet. Create your first journey to get started!
          </Typography>
        </Box>
      )}

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Journey</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Journey Name"
            fullWidth
            variant="outlined"
            value={newJourneyName}
            onChange={(e) => setNewJourneyName(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={newJourneyDesc}
            onChange={(e) => setNewJourneyDesc(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={createJourney}
            variant="contained"
            disabled={!newJourneyName.trim()}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default JourneyList;

