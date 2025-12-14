import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Container, Box } from '@mui/material';
import JourneyList from './components/JourneyList';
import JourneyBuilder from './components/JourneyBuilder';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Journey Flow Builder
            </Typography>
            <Button color="inherit" component={Link} to="/">
              Journeys
            </Button>
          </Toolbar>
        </AppBar>
        <Container maxWidth={false} sx={{ mt: 2, height: 'calc(100vh - 80px)' }}>
          <Routes>
            <Route path="/" element={<JourneyList />} />
            <Route path="/journey/:id" element={<JourneyBuilder />} />
            <Route path="/journey/new" element={<JourneyBuilder />} />
          </Routes>
        </Container>
      </div>
    </Router>
  );
}

export default App;

